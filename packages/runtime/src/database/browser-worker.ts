import { serveDatabase } from "./database-service.ts";

serveDatabase(self, async () => {
  const url = new URL("./mysql-wasm/src/browser.mjs", import.meta.url);
  const { MySQL } = (await import(url.href)) as typeof import("mysql-wasm");

  return MySQL.create({ dataDir: "memory://" });
});
