import { joinURL, parseURL, stringifyParsedURL } from 'ufo'

const CLIENT_FORMATS = new Set(['stash', 'singbox', 'mihomo', 'json', 'v2ray-json', 'clash'])

export const constructSubscriptionUrl = (currentUrl: string, shortUuid: string): string => {
    const url = parseURL(currentUrl)

    url.search = ''
    url.hash = ''
    url.auth = ''

    const segments = url.pathname.split('/').filter(Boolean)
    while (CLIENT_FORMATS.has(segments.at(-1) ?? '')) {
        segments.pop()
    }

    // Older links may contain the subscription token more than once.
    while (segments.length > 1 && segments.at(-1) === segments.at(-2)) {
        segments.pop()
    }

    const tokenIndex = segments.indexOf(shortUuid)
    const prefix = tokenIndex >= 0 ? segments.slice(0, tokenIndex) : segments.slice(0, -1)
    url.pathname = joinURL('/', ...prefix, shortUuid)

    return stringifyParsedURL(url)
}
