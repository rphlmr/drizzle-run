import { int, json, mysqlTable, varchar } from "drizzle-orm/mysql-core";

// $type supplies TypeScript inference, not runtime validation of external input.
type Attributes = {
  color?: string | null;
  sizes?: string[];
  shipping?: { weightGrams: number };
};

export const products = mysqlTable("products", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  attributes: json("attributes").$type<Attributes>().notNull().default({}),
});
