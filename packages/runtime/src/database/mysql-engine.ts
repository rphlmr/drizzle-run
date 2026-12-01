import type { DatabaseTableDescription, MysqlDatabaseDescription } from "@drizzle-run/core/contracts";
import type { Database } from "mysql-wasm";
import * as z from "zod/mini";

import type { DatabaseEngine } from "./database-engine.ts";

export type OpenMysqlDatabase = () => Promise<Database>;

const QueryRequest = z.object({
  sql: z.string(),
  params: z.array(
    z.union([
      z.string(),
      z.number(),
      z.bigint(),
      z.boolean(),
      z.null(),
      z.date(),
      z.instanceof(ArrayBuffer),
      z.instanceof(Uint8Array),
    ]),
  ),
  rowsAsArray: z.boolean(),
});

export async function createMysqlEngine(open: OpenMysqlDatabase): Promise<DatabaseEngine> {
  const database = await open();

  return {
    async call(operation, value) {
      switch (operation) {
        case "mysql.query": {
          const { sql, params, rowsAsArray } = QueryRequest.parse(value);
          const result =
            params.length === 0 &&
            /^\s*(?:begin|start\s+transaction|commit|rollback|savepoint|release\s+savepoint|set\s+transaction)\b/i.test(
              sql,
            )
              ? (await database.exec(sql))[0]
              : await database.query(sql, params, { rowMode: rowsAsArray ? "array" : "object" });
          const { rows, fields, insertId, affectedRows, changedRows } = result;
          return [fields.length === 0 ? { insertId, affectedRows, changedRows } : rows, fields];
        }
        case "inspect":
          return describeDatabase(database);
        default:
          throw new Error(`Unsupported MySQL operation: ${operation}`);
      }
    },
    close: () => database.close(),
  };
}

async function describeDatabase(database: Database): Promise<MysqlDatabaseDescription> {
  const { rows: names } = await database.query<{ name: string; type: string }>(`
    SELECT TABLE_NAME AS name, TABLE_TYPE AS type FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME
  `);
  const tables: DatabaseTableDescription[] = [];
  const views: { name: string }[] = [];

  for (const { name, type } of names) {
    if (type === "VIEW") {
      views.push({ name });
      continue;
    }

    const { rows: columns } = await database.query<{
      name: string;
      dataType: string;
      nullable: string;
      defaultValue: string | null;
      expression: string;
    }>(
      `
      SELECT COLUMN_NAME AS name, COLUMN_TYPE AS dataType, IS_NULLABLE AS nullable,
        COLUMN_DEFAULT AS defaultValue, GENERATION_EXPRESSION AS expression
      FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `,
      [name],
    );
    const { rows: keys } = await database.query<{
      name: string;
      columnName: string | null;
      nonUnique: number;
    }>(
      `
      SELECT INDEX_NAME AS name, COLUMN_NAME AS columnName, NON_UNIQUE AS nonUnique
      FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
      ORDER BY INDEX_NAME, SEQ_IN_INDEX
    `,
      [name],
    );
    const { rows: references } = await database.query<{
      name: string;
      columnName: string;
      referencedTable: string;
      referencedColumn: string;
    }>(
      `
      SELECT CONSTRAINT_NAME AS name, COLUMN_NAME AS columnName,
        REFERENCED_TABLE_NAME AS referencedTable, REFERENCED_COLUMN_NAME AS referencedColumn
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL
      ORDER BY CONSTRAINT_NAME, ORDINAL_POSITION
    `,
      [name],
    );
    const { rows: checks } = await database.query<{ clause: string }>(
      `
      SELECT c.CHECK_CLAUSE AS clause FROM information_schema.CHECK_CONSTRAINTS c
      JOIN information_schema.TABLE_CONSTRAINTS t USING (CONSTRAINT_SCHEMA, CONSTRAINT_NAME)
      WHERE t.TABLE_SCHEMA = DATABASE() AND t.TABLE_NAME = ? AND t.CONSTRAINT_TYPE = 'CHECK'
      ORDER BY c.CONSTRAINT_NAME
    `,
      [name],
    );

    const indexes = new Map<string, { name: string; columns: string[]; unique: boolean }>();
    for (const key of keys) {
      if (key.columnName === null) continue;
      const index = indexes.get(key.name) ?? { name: key.name, columns: [], unique: key.nonUnique === 0 };
      index.columns.push(key.columnName);
      indexes.set(key.name, index);
    }
    const foreignKeys = new Map<string, { columns: string[]; referencedTable: string; referencedColumns: string[] }>();
    for (const reference of references) {
      const key = foreignKeys.get(reference.name) ?? {
        columns: [],
        referencedTable: reference.referencedTable,
        referencedColumns: [],
      };
      key.columns.push(reference.columnName);
      key.referencedColumns.push(reference.referencedColumn);
      foreignKeys.set(reference.name, key);
    }

    tables.push({
      name,
      columns: columns.map(({ name, dataType, nullable, defaultValue, expression }) => ({
        name,
        dataType,
        nullable: nullable === "YES",
        ...(defaultValue === null ? {} : { defaultValue }),
        ...(expression ? { generatedExpression: expression } : {}),
      })),
      primaryKey: indexes.get("PRIMARY")?.columns ?? [],
      indexes: [...indexes.values()].filter((index) => index.name !== "PRIMARY"),
      foreignKeys: [...foreignKeys.values()],
      checks: checks.map(({ clause }) => clause),
    });
  }

  return { dialect: "mysql", tables, views };
}
