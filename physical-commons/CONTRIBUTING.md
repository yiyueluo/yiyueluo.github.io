# Contribute to Physical Commons

Use https://yyueluo.com/physical-commons/contribute/ — no GitHub fork or account is required.

Add a title, author/team, project, description, license, and 1–5 files. Limits: 512 KB per file and 2 MB total. Include setup instructions, dependencies, examples, and tests with code. Remove private participant data and credentials. Confirm that you can share the files and permit publication after review.

The service parses supported file formats, checks archive safety/checksums, and checks syntax for standalone Python and JavaScript files. Description consistency is a keyword heuristic. Optional Cloudflare Workers AI reviews bounded text excerpts, flags possible bugs and mismatches, and suggests tests. AI feedback is advisory and can be wrong. C/C++/Arduino source is readable-text validation only; code syntax inside ZIP archives is not checked separately. PDF visual content and fabrication performance require human review.

**Code tests are not executed on the current free plan.** Include your tests for maintainer review. The report always distinguishes parsing, syntax, AI review, and unexecuted tests. No automated check establishes that code works, a dataset is scientifically valid, or a device is safe.

Save the private JSON receipt after uploading. It contains the access key for checking submission status. Draft files and reports are accessible only with that receipt or the maintainer key. Validation failures receive a report but their file bytes are not retained. Unpublished submissions expire after 30 days; receipts stop working then.

Maintainers use https://yyueluo.com/physical-commons/review/ and the separately provisioned review key. Before approval they inspect description fit, author/license/privacy, reproducibility, and code-test status. Only approved submissions appear in the community list. Files are served as downloads, never executed as site content. File hashes are rechecked before approval and download.

Upload abuse limits: five submissions per daily salted IP hash per day and twenty site-wide per day. Raw IP addresses are not stored in this database. This hash is separate from visitor tracking and is used only to limit upload volume. Cloudflare processes requests and optional AI review under its own policies. The implementation stays on the Free plan; exhausted quotas yield an explicit unavailable state and do not upgrade billing.

GitHub pull requests remain welcome for site improvements and larger contributions that exceed the upload limits.
