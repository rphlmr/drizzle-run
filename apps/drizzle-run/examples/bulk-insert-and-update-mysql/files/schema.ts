import { int, mysqlTable, primaryKey, varchar } from "drizzle-orm/mysql-core";

export const inventory = mysqlTable(
  "inventory",
  {
    warehouse: varchar({ length: 64 }).notNull(),
    sku: varchar({ length: 64 }).notNull(),
    quantity: int().notNull(),
    source: varchar({ length: 64 }).notNull().$defaultFn(() => "supplier"),
    status: varchar({ length: 64 }).notNull().default("received").$onUpdateFn(() => "recounted"),
  },
  (table) => [primaryKey({ columns: [table.warehouse, table.sku] })],
);
