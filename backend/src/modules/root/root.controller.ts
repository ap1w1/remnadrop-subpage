import { Request, Response } from 'express';

import { Get, Controller, Res, Req, Param, Logger, Header } from '@nestjs/common';

import { APP_CONFIG_ROUTE_WO_LEADING_PATH } from '@remnawave/subscription-page-types';

import { GetJWTPayload } from '@common/decorators/get-jwt-payload';
import { ClientIp } from '@common/decorators/get-ip';
import { IJwtPayload } from '@common/constants';

import { SubpageConfigService } from './subpage-config.service';
import { BrandLogoService } from './brand-logo.service';
import { RootService } from './root.service';
import { resolveSubscriptionClientType } from './subscription-route';

@Controller()
export class RootController {
    private readonly logger = new Logger(RootController.name);

    constructor(
        private readonly rootService: RootService,
        private readonly subpageConfigService: SubpageConfigService,
        private readonly brandLogoService: BrandLogoService,
    ) {}

    @Get(APP_CONFIG_ROUTE_WO_LEADING_PATH)
    @Header('Cache-Control', 'private, no-store')
    async getSubscriptionPageConfig(@GetJWTPayload() user: IJwtPayload, @Req() request: Request) {
        return await this.subpageConfigService.getSubscriptionPageConfig(user.su, request);
    }

    @Get('assets/brand-logo')
    async getBrandLogo(@GetJWTPayload() user: IJwtPayload, @Res() response: Response) {
        if (!user?.su) return response.sendStatus(404);
        const logoUrl = await this.subpageConfigService.getBrandLogoUrl(user.su);
        if (!logoUrl) return response.sendStatus(404);
        const image = await this.brandLogoService.getImage(logoUrl);
        if (!image) return response.sendStatus(404);
        response.setHeader('Cache-Control', 'private, no-store');
        response.type(image.contentType).send(image.bytes);
    }

    @Get([':shortUuid', ':shortUuid/:clientType', ':shortUuid/:duplicate/:clientType'])
    async root(
        @ClientIp() clientIp: string,
        @Req() request: Request,
        @Res() response: Response,
        @Param('shortUuid') shortUuid: string,
        @Param('clientType') clientType: string,
        @Param('duplicate') duplicate: string,
    ) {
        if (request.path.startsWith('/assets') || request.path.startsWith('/locales')) {
            response.socket?.destroy();
            return;
        }

        const resolvedClientType = resolveSubscriptionClientType(shortUuid, clientType, duplicate);
        if (resolvedClientType === null) {
            this.logger.error('Invalid client type or duplicated subscription token');
            response.socket?.destroy();
            return;
        }

        if (resolvedClientType === undefined) {
            return await this.rootService.serveSubscriptionPage(
                clientIp,
                request,
                response,
                shortUuid,
            );
        }

        return await this.rootService.serveSubscriptionPage(
            clientIp,
            request,
            response,
            shortUuid,
            resolvedClientType,
        );
    }
}
