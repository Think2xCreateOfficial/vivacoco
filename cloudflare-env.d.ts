declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    RATE_LIMITER?: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  }
}
