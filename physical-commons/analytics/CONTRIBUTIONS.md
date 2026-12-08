# Contribution service

The existing visitor Worker now also serves /contributions. It shares the D1 binding but uses separate contributions and contribution_chunks tables. No R2, paid plan, external API key, or dynamic code runner is required.

Apply contribution-schema.sql before deploying. Configure ADMIN_TOKEN with `wrangler secret put ADMIN_TOKEN` (never in source or public configuration). The AI binding enables optional Workers AI reviews using @cf/meta/llama-3.3-70b-instruct-fp8-fast. No environment bindings or tools are exposed to uploaded source or to the model. The model reviews text; it never executes source. If the AI service or free allocation is unavailable, the submission still reaches human review with an explicit unavailable result.

Files are split into 64 KB D1 blobs. Submission receipts are high-entropy bearer secrets stored only as SHA-256 hashes. The maintainer key is a Worker secret. Browser code never embeds it; the review form keeps it in page memory only. Pre-publication GET endpoints check receipt/maintainer authorization. POST endpoints require the configured website Origin. Public aggregate listing excludes drafts, receipts, quota hashes and review reports. Publication is an explicit reviewer action with a checklist and note. Scheduled cleanup deletes unpublished submissions after 30 days, cascading to their chunks.

The current free service does not execute submitted programs or tests. Do not change that statement until an isolated execution service has been configured and verified. Do not execute uploads in this Worker, in a browser page, or in a maintainer host process.

Run `npm ci && npm test` here for bundled Miniflare/D1 tests. Tests use only locally authored fixtures. They cover private receipt access, approval prerequisites, download integrity, malformed JSON/JavaScript, Python grammar, active SVG rejection, origin and quota checks, and existing visitor metrics.

Production review key: stored separately by the operator, outside the GitHub repository. Rotating ADMIN_TOKEN also rotates upload-quota hashing for that day; it does not invalidate submission receipts.
