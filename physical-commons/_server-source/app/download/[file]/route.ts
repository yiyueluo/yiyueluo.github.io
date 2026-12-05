import { env } from 'cloudflare:workers';
import { handleDownload } from '../../../lib/metrics.mjs';
export const dynamic = 'force-dynamic';
export function GET(request: Request) { return handleDownload(request, env.DB); }
export function HEAD(request: Request) { return handleDownload(request, env.DB); }
