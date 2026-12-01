import { callDatabase } from "./quickjs-database.ts";

type Query = string | { sql: string; rowsAsArray?: boolean };

export function createPool(): never {
  throw new Error('Use the "db" export from "@drizzle-run/runtime/context" for the local MySQL database');
}

/** Match the mysql2 promise client's row and result-header contract on one embedded session. */
export function createMysqlGuestClient() {
  let available = Promise.resolve();

  async function acquire() {
    const previous = available;
    const { promise, resolve } = Promise.withResolvers<void>();
    available = promise;
    await previous;

    return resolve;
  }

  async function query(input: Query, params: unknown[] = []) {
    const request = typeof input === "string" ? { sql: input } : input;

    const [rows, fields] = (await callDatabase("mysql.query", {
      sql: request.sql,
      params,
      rowsAsArray: request.rowsAsArray === true,
    })) as [unknown, unknown[]];

    const decodeCell = (value: unknown) => (value instanceof Uint8Array ? Buffer.from(value) : value);
    const decoded = Array.isArray(rows)
      ? rows.map((row: Record<string, unknown> | unknown[]) =>
          Array.isArray(row)
            ? row.map(decodeCell)
            : Object.fromEntries(Object.entries(row).map(([name, value]) => [name, decodeCell(value)])),
        )
      : rows;

    return [decoded, fields] as const;
  }

  return {
    async query(input: Query, params?: unknown[]) {
      const release = await acquire();

      try {
        return await query(input, params);
      } finally {
        release();
      }
    },
    async getConnection() {
      const release = await acquire();

      return { query, release };
    },
  };
}
