declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    REVIEWER_EMAILS?: string;
    BUCKET?: R2Bucket;
  }
}
