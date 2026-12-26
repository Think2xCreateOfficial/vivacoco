import { readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../..", import.meta.url));
const initialMigration = readFileSync(
  path.join(rootDir, "drizzle", "0000_bouncy_captain_marvel.sql"),
  "utf8",
);
const contactMigration = readFileSync(
  path.join(rootDir, "drizzle", "0001_jittery_blue_marvel.sql"),
  "utf8",
);

/**
 * Minimal D1Database shim backed by node:sqlite for local integration tests.
 */
export function createTestD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(initialMigration);
  sqlite.exec(contactMigration);

  let failNext = false;

  function makeBound(sqlText, params) {
    const normalize = (value) => (value === undefined ? null : value);
    const bound = params.map(normalize);

    function assertAvailable() {
      if (failNext) {
        throw new Error("Simulated D1 failure");
      }
    }

    return {
      async run() {
        assertAvailable();
        const stmt = sqlite.prepare(sqlText);
        const info = stmt.run(...bound);
        return {
          success: true,
          results: [],
          meta: {
            changes: Number(info.changes ?? 0),
            last_row_id: Number(info.lastInsertRowid ?? 0),
          },
        };
      },
      async all() {
        assertAvailable();
        const stmt = sqlite.prepare(sqlText);
        const rows = stmt.all(...bound).map((row) => ({ ...row }));
        return { success: true, results: rows, meta: {} };
      },
      async raw() {
        assertAvailable();
        const stmt = sqlite.prepare(sqlText);
        const rows = stmt.all(...bound);
        return rows.map((row) => Object.values(row));
      },
      async first(col) {
        assertAvailable();
        const stmt = sqlite.prepare(sqlText);
        const row = stmt.get(...bound);
        if (!row) return null;
        return col ? row[col] : { ...row };
      },
    };
  }

  return {
    sqlite,
    setUnavailable(unavailable) {
      failNext = Boolean(unavailable);
    },
    prepare(sqlText) {
      return {
        bind(...params) {
          return makeBound(sqlText, params);
        },
        run() {
          return makeBound(sqlText, []).run();
        },
        all() {
          return makeBound(sqlText, []).all();
        },
        raw() {
          return makeBound(sqlText, []).raw();
        },
        first(col) {
          return makeBound(sqlText, []).first(col);
        },
      };
    },
    async batch(statements) {
      const out = [];
      for (const stmt of statements) {
        out.push(await stmt.all());
      }
      return out;
    },
    countRows() {
      const row = sqlite.prepare("SELECT COUNT(*) AS count FROM enquiries").get();
      return Number(row.count);
    },
    allRows() {
      return sqlite.prepare("SELECT * FROM enquiries").all().map((r) => ({ ...r }));
    },
    countSupportRows() {
      const row = sqlite.prepare("SELECT COUNT(*) AS count FROM support_requests").get();
      return Number(row.count);
    },
    allSupportRows() {
      return sqlite.prepare("SELECT * FROM support_requests").all().map((r) => ({ ...r }));
    },
    close() {
      sqlite.close();
    },
  };
}
