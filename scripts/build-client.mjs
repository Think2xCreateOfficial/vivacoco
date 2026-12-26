import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const publicAssetsDir = path.join(projectRoot, "public", "assets");
const manifestPath = path.join(projectRoot, "src", "site", "client-manifest.json");

function shortHash(content) {
  return createHash("sha256").update(content).digest("hex").slice(0, 10);
}

async function bundleScript({ entry, name, format, minify }) {
  const result = await build({
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: {
      write: false,
      emptyOutDir: false,
      minify,
      sourcemap: false,
      lib: {
        entry,
        name,
        formats: [format],
        fileName: () => `${name}.js`,
      },
      rollupOptions: {
        output: {
          codeSplitting: false,
        },
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  const chunk = outputs.flatMap((o) => o.output).find((item) => item.type === "chunk");
  if (!chunk) {
    throw new Error(`Failed to bundle script entry: ${entry}`);
  }
  return chunk.code;
}

async function bundleStyles(entry, minify) {
  const result = await build({
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: {
      write: false,
      emptyOutDir: false,
      cssMinify: minify,
      rollupOptions: {
        input: entry,
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  const cssAsset = outputs
    .flatMap((o) => o.output)
    .find((item) => item.type === "asset" && item.fileName.endsWith(".css"));
  if (!cssAsset) {
    throw new Error(`Failed to bundle CSS entry: ${entry}`);
  }
  return typeof cssAsset.source === "string"
    ? cssAsset.source
    : Buffer.from(cssAsset.source).toString("utf8");
}

export async function buildClientAssets() {
  const minify = true;

  const [homeCode, productCode, contactCode, interiorCode, workerCode, homeCss, interiorCss] =
    await Promise.all([
      bundleScript({
        entry: path.join(projectRoot, "src", "client", "entries", "home.ts"),
        name: "VivaCocoHome",
        format: "iife",
        minify,
      }),
      bundleScript({
        entry: path.join(projectRoot, "src", "client", "entries", "product.ts"),
        name: "VivaCocoProduct",
        format: "iife",
        minify,
      }),
      bundleScript({
        entry: path.join(projectRoot, "src", "client", "entries", "contact.ts"),
        name: "VivaCocoContact",
        format: "iife",
        minify,
      }),
      bundleScript({
        entry: path.join(projectRoot, "src", "client", "entries", "interior.ts"),
        name: "VivaCocoInterior",
        format: "iife",
        minify,
      }),
      bundleScript({
        entry: path.join(projectRoot, "src", "client", "opening", "worker-entry.ts"),
        name: "VivaCocoOpeningWorker",
        format: "iife",
        minify,
      }),
      bundleStyles(path.join(projectRoot, "src", "styles", "home.css"), minify),
      bundleStyles(path.join(projectRoot, "src", "styles", "interior.css"), minify),
    ]);

  const files = {
    home: `home.${shortHash(homeCode)}.js`,
    product: `product.${shortHash(productCode)}.js`,
    contact: `contact.${shortHash(contactCode)}.js`,
    interior: `interior.${shortHash(interiorCode)}.js`,
    worker: `opening-worker.${shortHash(workerCode)}.js`,
    homeCss: `home.${shortHash(homeCss)}.css`,
    interiorCss: `interior.${shortHash(interiorCss)}.css`,
  };

  await mkdir(publicAssetsDir, { recursive: true });
  const keep = new Set(Object.values(files));
  const existing = await readdir(publicAssetsDir);
  await Promise.all(
    existing
      .filter((name) => !keep.has(name))
      .map((name) => rm(path.join(publicAssetsDir, name), { force: true })),
  );

  await Promise.all([
    writeFile(path.join(publicAssetsDir, files.home), homeCode, "utf8"),
    writeFile(path.join(publicAssetsDir, files.product), productCode, "utf8"),
    writeFile(path.join(publicAssetsDir, files.contact), contactCode, "utf8"),
    writeFile(path.join(publicAssetsDir, files.interior), interiorCode, "utf8"),
    writeFile(path.join(publicAssetsDir, files.worker), workerCode, "utf8"),
    writeFile(path.join(publicAssetsDir, files.homeCss), homeCss, "utf8"),
    writeFile(path.join(publicAssetsDir, files.interiorCss), interiorCss, "utf8"),
  ]);

  const nextManifest =
    JSON.stringify(
      {
        homeCss: `/assets/${files.homeCss}`,
        interiorCss: `/assets/${files.interiorCss}`,
        workerJs: `/assets/${files.worker}`,
        entries: {
          home: `/assets/${files.home}`,
          product: `/assets/${files.product}`,
          contact: `/assets/${files.contact}`,
          interior: `/assets/${files.interior}`,
        },
      },
      null,
      2,
    ) + "\n";

  let prevManifest = "";
  try {
    prevManifest = await readFile(manifestPath, "utf8");
  } catch {
    prevManifest = "";
  }
  if (prevManifest !== nextManifest) {
    await writeFile(manifestPath, nextManifest, "utf8");
  }

  return JSON.parse(nextManifest);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  const manifest = await buildClientAssets();
  console.log("Built client assets:", manifest);
}
