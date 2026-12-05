# Free visitor counter for Physical Commons

The website stays on GitHub Pages. This small Cloudflare Worker and D1 database supply a shared visit count and country map. Use the Workers Free plan; no paid plan or domain transfer is needed. Free-tier limits apply; exhausted quotas make metrics unavailable without blocking the website or materials.

## Activate once

1. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up (accept account terms yourself).
2. In this directory, run `npm install` then `npx wrangler login` and approve the Cloudflare login in your browser.
3. Run `npx wrangler d1 create physical-commons-visitors`. Copy its returned `database_id` into `wrangler.jsonc`, replacing the all-zero placeholder. This ID is not a secret.
4. Run `npx wrangler d1 execute physical-commons-visitors --remote --file schema.sql`, then `npm run deploy`. If prompted to select a workers.dev subdomain, select a free one.
5. Copy the HTTPS workers.dev URL into `../analytics-config.js`, then commit and push that file. The page automatically starts counting and displays the real total and map. No credentials belong in that public file.

Until step 5, the site displays an explicit connection-pending message and a dash for the count. No sample or historical counts are presented as live data. The original private Sites counts are separate and are not imported.

## Measurement and limits

One random session ID per browser tab, renewed after 30 minutes between page loads. The Worker stores its SHA-256 digest and country estimate, not IP addresses, precise locations, referrers, or browser fingerprints. Reload retries are deduplicated by the database primary key; new inserts atomically increment country totals. Session digests expire after 90 days while aggregate totals remain. No client-provided country is trusted. Unknown countries contribute to the total but not the map. The browser respects Do Not Track and Global Privacy Control; sessions without browser storage are not counted. Visits are estimates, not unique people: blockers, separate tabs, automation and forged requests affect results. Origin checks and bot filtering reduce accidental noise but do not authenticate public metrics.

Cloudflare processes network requests and country geolocation under its own policies. The Worker disables application observability. Keep this backend on the Free plan. Never commit credentials, `.dev.vars`, or `.wrangler` state.

## Test locally

`npm test` runs against Miniflare's actual Worker/D1 runtime. It verifies duplicate suppression, totals, country aggregation, invalid sessions, rejected origins, bot and DNT exclusions, and bounded request size. `npx wrangler d1 execute physical-commons-visitors --local --file schema.sql` followed by `npm run dev` starts a local counter. Temporarily add your localhost origin to `ALLOWED_ORIGINS` for local browser testing; do not commit it into production configuration.
