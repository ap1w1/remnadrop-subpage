import {
    REQUEST_TEMPLATE_TYPE_VALUES,
    TRequestTemplateTypeKeys,
} from '@remnawave/backend-contract';

// Duplicate tokens were produced by older versions of the subpage frontend.
// Serve the base subscription for those links so saved client subscriptions recover.
export function resolveSubscriptionClientType(
    shortUuid: string,
    clientType?: string,
    duplicate?: string,
): TRequestTemplateTypeKeys | undefined | null {
    if (duplicate !== undefined) {
        if (duplicate !== shortUuid ||
            !REQUEST_TEMPLATE_TYPE_VALUES.includes(clientType as TRequestTemplateTypeKeys)) {
            return null;
        }
        return undefined;
    }

    if (clientType === undefined || clientType === shortUuid) return undefined;
    return REQUEST_TEMPLATE_TYPE_VALUES.includes(clientType as TRequestTemplateTypeKeys)
        ? clientType as TRequestTemplateTypeKeys
        : null;
}
