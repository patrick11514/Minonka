import { env } from '$/types/env';
import express, { Express, NextFunction, Request, Response } from 'express';
import type { Server } from 'node:http';
import Logger from './logger';
import { registerLiveAssetRoutes } from './web/liveAssets';
import { renderLiveConfigurator } from './web/liveConfigurator';
import { parseLiveOptions, parseRegionParam } from './web/liveOptions';
import { renderLiveOverlay } from './web/liveOverlay';
import { getLiveStats, LiveStatsError } from './web/liveStats';
import { parseLang, renderIndex, renderPrivacy, renderTerms } from './web/pages';

const l = new Logger('WebServer', 'blue');

const API_RATE_LIMIT_WINDOW_MS = 60_000;
const API_RATE_LIMIT_MAX_REQUESTS = 60;

export class WebServer {
    public app: Express;
    private server: Server | null = null;
    private apiRateLimits = new Map<string, { count: number; resetAt: number }>();

    constructor() {
        this.app = express();
        this.setupMiddleware();
        this.setupRoutes();
    }

    private setupMiddleware() {
        this.app.disable('x-powered-by');

        // Basic security headers (allow SAMEORIGIN framing on /live for the configurator preview)
        this.app.use((req: Request, res: Response, next: NextFunction) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader(
                'X-Frame-Options',
                req.path.startsWith('/live') ? 'SAMEORIGIN' : 'DENY'
            );
            res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
            next();
        });
    }

    private rateLimitApi(req: Request, res: Response, next: NextFunction) {
        const ip = req.ip || req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const record = this.apiRateLimits.get(ip);

        if (!record || record.resetAt <= now) {
            if (this.apiRateLimits.size > 1000) {
                for (const [key, value] of this.apiRateLimits.entries()) {
                    if (value.resetAt <= now) {
                        this.apiRateLimits.delete(key);
                    }
                }
            }
            this.apiRateLimits.set(ip, {
                count: 1,
                resetAt: now + API_RATE_LIMIT_WINDOW_MS
            });
            next();
            return;
        }

        if (record.count >= API_RATE_LIMIT_MAX_REQUESTS) {
            res.status(429).json({ error: 'Too many requests. Please slow down.' });
            return;
        }

        record.count += 1;
        next();
    }

    private setupRoutes() {
        // Landing page
        this.app.get('/', (_req: Request, res: Response) => {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(renderIndex());
        });

        // Terms of Service
        const handleTerms = (req: Request, res: Response) => {
            const lang = parseLang(req.query.lang);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(renderTerms(lang));
        };
        this.app.get('/terms', handleTerms);
        this.app.get('/tos', handleTerms);
        this.app.get('/podminky', handleTerms);

        // Privacy Policy
        const handlePrivacy = (req: Request, res: Response) => {
            const lang = parseLang(req.query.lang);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(renderPrivacy(lang));
        };
        this.app.get('/privacy', handlePrivacy);
        this.app.get('/zasady', handlePrivacy);

        // Health check
        this.app.get('/health', (_req: Request, res: Response) => {
            res.json({ status: 'ok' });
        });

        // Allowlisted local LoL assets for live overlays
        registerLiveAssetRoutes(this.app);

        // Live stats JSON API
        const handleLiveApi = async (req: Request, res: Response) => {
            const rawRegion = req.params.region;
            const region = rawRegion ? parseRegionParam(rawRegion) : null;
            if (rawRegion && !region) {
                res.status(400).json({ error: `Invalid region: ${rawRegion}` });
                return;
            }

            const gameName = String(req.params.gameName ?? '');
            const tagLine = String(req.params.tagLine ?? '');
            const options = parseLiveOptions(req.query as Record<string, unknown>);

            try {
                const stats = await getLiveStats({
                    gameName,
                    tagLine,
                    region,
                    queue: options.queue,
                    games: options.games,
                    showStreaks: options.showStreaks
                });
                res.setHeader('Cache-Control', 'public, max-age=30');
                res.json(stats);
            } catch (err) {
                if (err instanceof LiveStatsError) {
                    res.status(err.statusCode).json({ error: err.message });
                    return;
                }
                l.error(`Live stats API error: ${err}`);
                res.status(500).json({ error: 'Internal server error' });
            }
        };

        const apiLimiter = this.rateLimitApi.bind(this);
        this.app.get('/api/live/:region/:gameName/:tagLine', apiLimiter, handleLiveApi);
        this.app.get('/api/live/:gameName/:tagLine', apiLimiter, handleLiveApi);

        // Live overlay configurator
        this.app.get('/live', (req: Request, res: Response) => {
            const query = req.query as Record<string, unknown>;
            const options = parseLiveOptions(query);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(
                renderLiveConfigurator({
                    name: typeof query.name === 'string' ? query.name : undefined,
                    tag: typeof query.tag === 'string' ? query.tag : undefined,
                    region: typeof query.region === 'string' ? query.region : undefined,
                    options
                })
            );
        });

        // Live overlay pages (explicit region, DB-resolved, and #tagLine fragment fallback)
        this.app.get(
            '/live/:region/:gameName/:tagLine',
            (req: Request, res: Response) => {
                const region = parseRegionParam(req.params.region);
                if (!region) {
                    res.status(400).send('Invalid region');
                    return;
                }

                const options = parseLiveOptions(req.query as Record<string, unknown>);
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.send(
                    renderLiveOverlay({
                        gameName: String(req.params.gameName),
                        tagLine: String(req.params.tagLine),
                        region,
                        options
                    })
                );
            }
        );

        this.app.get('/live/:gameName/:tagLine', (req: Request, res: Response) => {
            const options = parseLiveOptions(req.query as Record<string, unknown>);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(
                renderLiveOverlay({
                    gameName: String(req.params.gameName),
                    tagLine: String(req.params.tagLine),
                    region: null,
                    options
                })
            );
        });

        this.app.get('/live/:gameName', (req: Request, res: Response) => {
            const options = parseLiveOptions(req.query as Record<string, unknown>);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.send(
                renderLiveOverlay({
                    gameName: String(req.params.gameName),
                    tagLine: null,
                    region: null,
                    options
                })
            );
        });
    }

    public async start(): Promise<Server> {
        if (this.server) {
            return this.server;
        }

        const host = env.WEBSERVER_HOST;
        const port = env.WEBSERVER_PORT;
        l.start(`Starting WebServer on ${host}:${port}...`);

        return new Promise((resolve) => {
            this.server = this.app.listen(port, host, () => {
                l.stop(`WebServer listening on ${host}:${port}`);
                resolve(this.server!);
            });
        });
    }

    public async stop(): Promise<void> {
        if (!this.server) return;

        return new Promise((resolve, reject) => {
            this.server!.close((err) => {
                if (err) {
                    reject(err);
                } else {
                    this.server = null;
                    resolve();
                }
            });
        });
    }
}
