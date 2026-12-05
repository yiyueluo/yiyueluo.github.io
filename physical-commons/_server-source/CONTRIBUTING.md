# Contributing to Physical Commons

Use `/contribute` on the public Site. Sign in with ChatGPT, describe the research use and limitations, name the author/lab for public credit, choose a license, and provide source provenance when available. Upload 1–5 files (5 MB each / 10 MB total), describe each file, and declare exact columns/top-level keys for CSV/TSV/JSON datasets.

## Publication gate

1. Upload: metadata and bytes enter private R2 storage. Anonymous visitors cannot read drafts or download their files.
2. Automated validation: real parsers check supported file structures, text readability, table shape, required fields, archive paths/sizes/checksums, SVG active content, and Intel HEX checksums. Each file receives a SHA-256 hash. Description overlap is a heuristic warning; it cannot establish scientific agreement.
3. Maintainer review: `/review` is restricted server-side to the account email allowlist in the `REVIEWER_EMAILS` runtime secret. The Site owner is the initial maintainer. A reviewer must inspect the files and affirm description agreement, readability, reproducibility, licensing/provenance, and privacy/safety, with a written note.
4. Approve: the server rereads and hashes each stored file, reruns validation, checks every required affirmation, and atomically publishes the record with an audit event. Only then do files become public and appear under “From the community” in the materials library.
5. Changes requested / rejected: no public access is granted. The author sees the note and may submit a new immutable revision linked to the original. Previous versions and review decisions remain in the history.

No files are automatically published by passing validation. There is no external AI service or malware scanner. Code and firmware are never executed. PDF parsing checks structure, not rendered figures or text extraction. CAD correctness, device behavior, scientific validity, full semantic agreement, personal data, and license ownership require human judgment. Existing curated materials are separate from this new community-submission workflow.

## Accepted formats

JSON, CSV, TSV, MD, TXT, PDF, SVG, STL, Intel HEX, Gerber (`gbr`, `gtl`, `gbl`, `gto`, `gbo`, `gts`, `gbs`, `gko`), Excellon (`drl`), tabular placement (`pos`), and UTF-8 source (`py`, `c`, `cpp`, `h`, `ino`). ZIPs may contain these formats only (no nested ZIPs, encrypted archives, symlinks, unsafe paths, or executable binaries; max 80 entries / 15 MB expanded). Unsupported formats need a supported export in this first release.

## Maintainer operations

- Configure `REVIEWER_EMAILS` through Sites environment settings; never expose it in browser code. Separate multiple maintainer emails with commas. Authentication uses Sites-owned identity headers and sign-in; client-provided reviewer flags are never trusted.
- Review original files using appropriate tools. Downloads are served as attachments, never rendered as untrusted HTML on the Site. Text previews are escaped.
- Use “Request changes” for missing documentation, mismatched content, unavailable dependencies, or unclear licensing. Do not approve based solely on passing parser checks.
- Published records do not support silent file replacement. New uploads create new records/revisions and must pass the gate again.
- Initial quotas: 10 submissions per signed-in account per day. Private files remain in R2 for contributor/maintainer review; this version does not add automated retention/deletion or email notifications.

## Developer checks

Run `node --test tests/*.test.mjs`. Tests use separate in-memory SQLite/R2 substitutes and never publish sample contributions. Browser/local preview data is separate from production. SQL migrations are schema-only and append-only. D1 holds metadata/reports/audit records; R2 holds private bytes.
