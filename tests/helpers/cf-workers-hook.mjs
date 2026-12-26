import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const VIRTUAL_URL = "virtual:cloudflare-workers-test";

function tryResolveTs(candidatePath) {
  if (existsSync(candidatePath) && statSync(candidatePath).isFile()) {
    return pathToFileURL(candidatePath).href;
  }
  for (const ext of [".ts", ".tsx", ".mts", ".js", ".mjs"]) {
    if (existsSync(candidatePath + ext) && statSync(candidatePath + ext).isFile()) {
      return pathToFileURL(candidatePath + ext).href;
    }
  }
  for (const indexFile of ["index.ts", "index.tsx", "index.mts", "index.js", "index.mjs"]) {
    const idxPath = path.join(candidatePath, indexFile);
    if (existsSync(idxPath) && statSync(idxPath).isFile()) {
      return pathToFileURL(idxPath).href;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "cloudflare:workers") {
      return { url: VIRTUAL_URL, shortCircuit: true };
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file://")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const resolved = tryResolveTs(path.resolve(parentDir, specifier));
      if (resolved) {
        return { url: resolved, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === VIRTUAL_URL) {
      return {
        format: "module",
        shortCircuit: true,
        source: `
          export const env = new Proxy({}, {
            get(_target, prop) {
              return globalThis.__TEST_CF_ENV__?.[prop];
            },
            has(_target, prop) {
              return Boolean(globalThis.__TEST_CF_ENV__ && prop in globalThis.__TEST_CF_ENV__);
            },
          });
        `,
      };
    }
    return nextLoad(url, context);
  },
});
