/**
 * Vercel / Node.js Next.js compatibility shim for "cloudflare:workers".
 * On Cloudflare Workers (vinext / Wrangler), the native runtime "cloudflare:workers"
 * module is used directly without this shim.
 */

interface D1RawResponse {
  success?: boolean;
  errors?: Array<{ message?: string }>;
  result?: Array<{
    results?: unknown[];
    success?: boolean;
    meta?: Record<string, unknown>;
  }>;
}

function createRestD1Client(
  accountId: string,
  databaseId: string,
  apiToken: string,
): D1Database {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/d1/database/${encodeURIComponent(databaseId)}/raw`;

  async function executeRaw(sql: string, params: unknown[]) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
    });
    const data = (await res.json()) as D1RawResponse;
    const entry = data?.result?.[0];
    if (!res.ok || data?.success === false || !entry || entry.success === false) {
      const msg = data?.errors?.[0]?.message || "Cloudflare D1 REST query failed.";
      throw new Error(msg);
    }
    return {
      rows: Array.isArray(entry.results) ? entry.results : [],
      meta: entry.meta ?? {},
    };
  }

  function makePrepared(sql: string, params: unknown[] = []): D1PreparedStatement {
    return {
      bind(...values: unknown[]) {
        return makePrepared(sql, values);
      },
      async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
        const { rows } = await executeRaw(sql, params);
        const row = rows[0] as Record<string, unknown> | undefined;
        if (!row) return null;
        if (colName) return (row[colName] as T) ?? null;
        return row as T;
      },
      async run() {
        const { rows, meta } = await executeRaw(sql, params);
        return { success: true, results: rows, meta } as D1Result;
      },
      async all() {
        const { rows, meta } = await executeRaw(sql, params);
        return { success: true, results: rows, meta } as D1Result;
      },
      async raw() {
        const { rows } = await executeRaw(sql, params);
        return rows.map((r) =>
          Array.isArray(r) ? r : Object.values(r as Record<string, unknown>),
        );
      },
    } as unknown as D1PreparedStatement;
  }

  return {
    prepare(sql: string) {
      return makePrepared(sql, []);
    },
    async batch(statements: D1PreparedStatement[]) {
      const results = [];
      for (const stmt of statements) {
        results.push(await stmt.all());
      }
      return results;
    },
    async exec(sql: string) {
      await executeRaw(sql, []);
      return { count: 0, duration: 0 };
    },
    async dump() {
      throw new Error("D1 dump is not supported over REST.");
    },
  } as unknown as D1Database;
}

function resolveVercelDb(): D1Database | undefined {
  const testGlobal = globalThis as { __TEST_CF_ENV__?: { DB?: D1Database } };
  if (testGlobal.__TEST_CF_ENV__?.DB) {
    return testGlobal.__TEST_CF_ENV__.DB;
  }
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (accountId && databaseId && apiToken) {
    return createRestD1Client(accountId, databaseId, apiToken);
  }
  return undefined;
}

export const env: Record<string, unknown> = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "DB") {
        return resolveVercelDb();
      }
      if (prop === "RATE_LIMITER") {
        const testGlobal = globalThis as {
          __TEST_CF_ENV__?: { RATE_LIMITER?: unknown };
        };
        return testGlobal.__TEST_CF_ENV__?.RATE_LIMITER;
      }
      return undefined;
    },
  },
);
