import { serveDatabase } from "./database-service.ts";

serveDatabase(self, async (wasmModule) => {
  const url = new URL("./mysql-wasm/src/browser.mjs", import.meta.url);
  const { MySQL } = (await import(url.href)) as typeof import("mysql-wasm");

  const options = { dataDir: "memory://" as const, wasmModule };
  return MySQL.create(options);
});
