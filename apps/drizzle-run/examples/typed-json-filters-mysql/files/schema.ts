import { int, json, mysqlTable, varchar } from "drizzle-orm/mysql-core";

type Attributes = { color?: string | null; sizes?: string[] };

export const products = mysqlTable("products", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  attributes: json("attributes").$type<Attributes>().notNull(),
});
