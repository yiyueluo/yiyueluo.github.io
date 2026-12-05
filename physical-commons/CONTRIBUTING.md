# Contributing to Physical Commons

Create a folder in `contributions/<your-contribution>/` with `submission.json` and 1–5 files. Copy the template from the parent directory and fill in title, description, author, license, sourceUrl, limitations, and file descriptions. Declare exact CSV/TSV columns or JSON keys in expectedFields. Open a pull request for review; do not submit an issue as a contribution.

GitHub pull requests and uploads are public. Do not include private participant data, credentials, or materials you cannot redistribute. Files are limited to 5 MB each and 10 MB per submission. Accepted formats and parsing checks are implemented in `validation/file-validation.mjs`.

The automated check validates file format, readability, declared fields, archive paths, and description-term overlap. Description overlap is only a heuristic. It never establishes scientific validity, licensing, hardware safety, or complete semantic agreement. Code is not executed.

A maintainer must inspect the materials and verify the description, readability, reproducibility, provenance/license, and privacy before merging and adding files to the library. Passing automated checks does not itself publish a contribution. PR review history is the audit record. Repository branch protection should require maintainer approval and passing checks if an enforced merge gate is desired.

The former Sites private-upload/review backend is preserved in `_server-source`; it does not run on GitHub Pages.
