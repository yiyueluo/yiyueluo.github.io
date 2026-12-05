import { env } from 'cloudflare:workers';
import { handleContributions } from '../../../lib/contributions.mjs';
import { handleApi } from '../../../lib/metrics.mjs';
export const dynamic = 'force-dynamic';
export function GET(request: Request) { return (/^\/api\/contributions(?:\/|$)/.test(new URL(request.url).pathname)) ? handleContributions(request, env) : handleApi(request, env.DB); }
export function POST(request: Request) { return (/^\/api\/contributions(?:\/|$)/.test(new URL(request.url).pathname)) ? handleContributions(request, env) : handleApi(request, env.DB); }
