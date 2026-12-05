# Physical Commons — GitHub Pages

Published from the `physical-commons/` folder in `yiyueluo/yiyueluo.github.io`. The existing personal homepage and root CNAME are unchanged. Intended URL: https://yyueluo.com/physical-commons/.

This is a static migration of the latest site: project descriptions and photographs, six application illustrations, five-second automatic carousel, inline project guides, direct upstream website links, and preserved local material downloads. The duplicated materials catalog is omitted from the homepage; its files remain available at their existing URLs.

## Hosting differences

GitHub Pages serves static HTML/CSS/JavaScript. The visitor map and total are restored with a separately deployable free Cloudflare Worker/D1 backend; see `analytics/README.md` for one-time activation. The live endpoint is configured in `analytics-config.js`. Counts begin with this deployment; historical Sites visits are not imported. The Sites download counters, global likes, ChatGPT sign-in, private uploads, and owner-only review dashboard are not running here. No visitor numbers are fabricated or carried over. Contributions use public GitHub pull requests, parser checks, and maintainer review. No private runtime data has been copied.

Server implementation and schema are retained in `_server-source` for future deployment to a compatible backend. Existing live metrics and private submissions remain only in the original private Sites project; they were not exported or deleted. No credentials or hosting identity are included.

## Attribution

Stickies retains its original noncommercial restrictions; OpenTouch retains its upstream terms. Circuit2Yarn references are Physical Commons summaries with source links; its textile photograph retains the paper’s CC BY-NC-ND 4.0 terms and author credit. See `materials/manifest.json`, `assets/circuit2yarn-textile-source.json`, and files’ original licenses. Physical Commons does not relicense third-party materials.

Illustrations are conceptual, generated with built-in ImageGen; prompts are in `design/`. They do not depict validated combined hardware or medical devices. This resource does not imply NSF endorsement.

Preview from the repository root with `python3 -m http.server 8080`, then open `/physical-commons/`.
