// The panel resolves an empty support URL against its global support link.
// The upstream raw config schema still requires a URL, so keep the config usable
// while the resolved link supplied by the panel remains authoritative in the UI.
export function normalizeOptionalSupportUrl(config: unknown): unknown {
    if (!config || typeof config !== 'object' || Array.isArray(config)) return config;
    const branding = (config as { brandingSettings?: unknown }).brandingSettings;
    if (!branding || typeof branding !== 'object' || Array.isArray(branding)) return config;

    const supportUrl = (branding as { supportUrl?: unknown }).supportUrl;
    if (supportUrl !== null && supportUrl !== undefined &&
        (typeof supportUrl !== 'string' || supportUrl.trim() !== '')) return config;

    return {
        ...config,
        brandingSettings: { ...branding, supportUrl: 'https://dummy.docs.rw' },
    };
}
