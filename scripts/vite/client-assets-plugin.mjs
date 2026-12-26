import path from "node:path";
import { buildClientAssets } from "../build-client.mjs";

export function clientAssetsPlugin() {
  let root = process.cwd();
  let building = false;
  let pending = false;

  async function rebuild() {
    if (building) {
      pending = true;
      return;
    }
    building = true;
    try {
      await buildClientAssets();
    } finally {
      building = false;
      if (pending) {
        pending = false;
        await rebuild();
      }
    }
  }

  return {
    name: "vivacoco-client-assets",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      const watchDirs = [
        path.join(root, "src", "client"),
        path.join(root, "src", "shared"),
        path.join(root, "src", "styles"),
      ];
      for (const dir of watchDirs) {
        server.watcher.add(dir);
      }
      const onChange = async (file) => {
        const normalized = path.resolve(file);
        if (watchDirs.some((dir) => normalized.startsWith(dir))) {
          await rebuild();
          server.ws.send({ type: "full-reload" });
        }
      };
      server.watcher.on("change", onChange);
      server.watcher.on("add", onChange);
      server.watcher.on("unlink", onChange);
    },
  };
}
