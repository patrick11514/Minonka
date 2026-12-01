import { Region, regions } from '$/lib/Riot/types';

export const LIVE_MODES = ['rank', 'profile'] as const;
export type LiveMode = (typeof LIVE_MODES)[number];

export const LIVE_QUEUES = ['solo', 'flex', 'both'] as const;
export type LiveQueue = (typeof LIVE_QUEUES)[number];

export const LIVE_STYLES = [
    'clean',
    'modern',
    'stylish',
    'compact',
    'minimal',
    'glass',
    'neon',
    'retro',
    'vibrant',
    'bubble'
] as const;
export type LiveStyle = (typeof LIVE_STYLES)[number];

export const LIVE_LANGS = ['en', 'cs'] as const;
export type LiveLang = (typeof LIVE_LANGS)[number];

export interface LiveThemeMetadata {
    id: LiveStyle;
    label: string;
    description: string;
}

export const LIVE_THEME_LIST: LiveThemeMetadata[] = [
    {
        id: 'clean',
        label: 'Clean (Transparent)',
        description: 'Borderless transparent overlay with crisp text shadows'
    },
    {
        id: 'modern',
        label: 'Modern Dark',
        description: 'Dark zinc card matching StreamManager Modern Dark'
    },
    {
        id: 'stylish',
        label: 'Stylish Accent',
        description: 'Floating dark card with rank-colored accent border'
    },
    {
        id: 'compact',
        label: 'Compact Bar',
        description: 'Dense esports terminal bar for minimal screen footprint'
    },
    {
        id: 'minimal',
        label: 'Minimal Light',
        description: 'High-contrast light card for bright scenes'
    },
    {
        id: 'glass',
        label: 'Glassmorphism',
        description: 'Translucent frosted glass card with luminous border'
    },
    {
        id: 'neon',
        label: 'Neon Purple',
        description: 'Cyberpunk glowing purple border and electric accents'
    },
    {
        id: 'retro',
        label: 'Retro Orange',
        description: 'Warm CRT amber border and monospace typography'
    },
    {
        id: 'vibrant',
        label: 'Vibrant Gradient',
        description: 'Deep navy-to-indigo gradient with cyan accents'
    },
    {
        id: 'bubble',
        label: 'Bubble Pill',
        description: 'Soft rounded pill card with circular highlights'
    }
];

export interface LiveOverlayOptions {
    mode: LiveMode;
    queue: LiveQueue;
    style: LiveStyle;
    showRank: boolean;
    showWr: boolean;
    showStreaks: boolean;
    showBorder: boolean;
    games: number;
    lang: LiveLang;
    refresh: number;
    scale: number;
}

export const DEFAULT_LIVE_OPTIONS: LiveOverlayOptions = {
    mode: 'rank',
    queue: 'solo',
    style: 'modern',
    showRank: true,
    showWr: true,
    showStreaks: true,
    showBorder: true,
    games: 0,
    lang: 'en',
    refresh: 60,
    scale: 1
};

const firstString = (value: unknown): string | undefined => {
    if (typeof value === 'string') return value;
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
    return undefined;
};

const parseBoolean = (value: unknown, fallback: boolean): boolean => {
    const raw = firstString(value)?.trim().toLowerCase();
    if (raw === undefined || raw === '') return fallback;
    if (raw === 'true' || raw === '1' || raw === 'yes' || raw === 'on') return true;
    if (raw === 'false' || raw === '0' || raw === 'no' || raw === 'off') return false;
    return fallback;
};

const parseClampedInt = (
    value: unknown,
    fallback: number,
    min: number,
    max: number
): number => {
    const raw = firstString(value);
    if (raw === undefined || raw === '') return fallback;
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
};

const parseClampedFloat = (
    value: unknown,
    fallback: number,
    min: number,
    max: number
): number => {
    const raw = firstString(value);
    if (raw === undefined || raw === '') return fallback;
    const parsed = Number.parseFloat(raw);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.round(Math.min(max, Math.max(min, parsed)) * 100) / 100;
};

export const parseRegionParam = (value: unknown): Region | null => {
    const raw = firstString(value)?.trim().toUpperCase();
    if (!raw) return null;
    return (regions as readonly string[]).includes(raw) ? (raw as Region) : null;
};

export const parseLiveOptions = (query: Record<string, unknown>): LiveOverlayOptions => {
    const rawMode = firstString(query.mode)?.trim().toLowerCase();
    const mode: LiveMode = (LIVE_MODES as readonly string[]).includes(rawMode ?? '')
        ? (rawMode as LiveMode)
        : DEFAULT_LIVE_OPTIONS.mode;

    const rawQueue = firstString(query.queue)?.trim().toLowerCase();
    const queue: LiveQueue = (LIVE_QUEUES as readonly string[]).includes(rawQueue ?? '')
        ? (rawQueue as LiveQueue)
        : DEFAULT_LIVE_OPTIONS.queue;

    const rawStyle = firstString(query.style)?.trim().toLowerCase();
    const style: LiveStyle = (LIVE_STYLES as readonly string[]).includes(rawStyle ?? '')
        ? (rawStyle as LiveStyle)
        : DEFAULT_LIVE_OPTIONS.style;

    const rawLang = firstString(query.lang)?.trim().toLowerCase();
    const lang: LiveLang = (LIVE_LANGS as readonly string[]).includes(rawLang ?? '')
        ? (rawLang as LiveLang)
        : DEFAULT_LIVE_OPTIONS.lang;

    const defaultGames = mode === 'profile' ? 5 : 0;

    return {
        mode,
        queue,
        style,
        showRank: parseBoolean(query.show_rank, DEFAULT_LIVE_OPTIONS.showRank),
        showWr: parseBoolean(query.show_wr, DEFAULT_LIVE_OPTIONS.showWr),
        showStreaks: parseBoolean(query.show_streaks, DEFAULT_LIVE_OPTIONS.showStreaks),
        showBorder: parseBoolean(query.show_border, DEFAULT_LIVE_OPTIONS.showBorder),
        games: parseClampedInt(query.games, defaultGames, 0, 10),
        lang,
        refresh: parseClampedInt(query.refresh, DEFAULT_LIVE_OPTIONS.refresh, 30, 300),
        scale: parseClampedFloat(query.scale, DEFAULT_LIVE_OPTIONS.scale, 0.5, 2)
    };
};

export const buildLiveQueryString = (options: Partial<LiveOverlayOptions>): string => {
    const resolved = parseLiveOptions({
        mode: options.mode,
        queue: options.queue,
        style: options.style,
        show_rank: options.showRank !== undefined ? String(options.showRank) : undefined,
        show_wr: options.showWr !== undefined ? String(options.showWr) : undefined,
        show_streaks:
            options.showStreaks !== undefined ? String(options.showStreaks) : undefined,
        show_border:
            options.showBorder !== undefined ? String(options.showBorder) : undefined,
        games: options.games !== undefined ? String(options.games) : undefined,
        lang: options.lang,
        refresh: options.refresh !== undefined ? String(options.refresh) : undefined,
        scale: options.scale !== undefined ? String(options.scale) : undefined
    });

    const params = new URLSearchParams();
    params.set('mode', resolved.mode);
    params.set('queue', resolved.queue);
    params.set('style', resolved.style);
    params.set('show_rank', String(resolved.showRank));
    params.set('show_wr', String(resolved.showWr));
    params.set('show_streaks', String(resolved.showStreaks));
    if (!resolved.showBorder) {
        params.set('show_border', 'false');
    }
    if (resolved.games > 0 || resolved.mode === 'profile') {
        params.set('games', String(resolved.games));
    }
    if (resolved.lang !== DEFAULT_LIVE_OPTIONS.lang) {
        params.set('lang', resolved.lang);
    }
    if (resolved.refresh !== DEFAULT_LIVE_OPTIONS.refresh) {
        params.set('refresh', String(resolved.refresh));
    }
    if (resolved.scale !== DEFAULT_LIVE_OPTIONS.scale) {
        params.set('scale', String(resolved.scale));
    }

    return params.toString();
};

export const buildLiveOverlayUrl = (
    baseUrl: string,
    account: { gameName: string; tagLine: string; region?: Region },
    options: Partial<LiveOverlayOptions> = {}
): string => {
    const trimmedBase = baseUrl.replace(/\/+$/, '');
    const encodedName = encodeURIComponent(account.gameName);
    const encodedTag = encodeURIComponent(account.tagLine);
    const path = account.region
        ? `/live/${encodeURIComponent(account.region.toLowerCase())}/${encodedName}/${encodedTag}`
        : `/live/${encodedName}/${encodedTag}`;
    const qs = buildLiveQueryString(options);
    return qs ? `${trimmedBase}${path}?${qs}` : `${trimmedBase}${path}`;
};

export const buildLiveConfiguratorUrl = (
    baseUrl: string,
    account: { gameName: string; tagLine: string; region?: Region },
    options: Partial<LiveOverlayOptions> = {}
): string => {
    const trimmedBase = baseUrl.replace(/\/+$/, '');
    const params = new URLSearchParams(buildLiveQueryString(options));
    params.set('name', account.gameName);
    params.set('tag', account.tagLine);
    if (account.region) {
        params.set('region', account.region);
    }
    return `${trimmedBase}/live?${params.toString()}`;
};
