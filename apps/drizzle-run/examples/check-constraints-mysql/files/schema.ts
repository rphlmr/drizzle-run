import { sql } from "drizzle-orm";
import { check, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const products = mysqlTable("products", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  priceCents: int("price_cents").notNull(),
  discountCents: int("discount_cents").notNull(),
  restockThreshold: int("restock_threshold"),
  stock: int("stock").notNull().default(0),
}, (product) => [
  check("price_non_negative", sql`${product.priceCents} >= 0`),
  check("stock_non_negative", sql`${product.stock} >= 0`),
  check("discount_in_range", sql`${product.discountCents} >= 0 and ${product.discountCents} <= ${product.priceCents}`),
  check("threshold_non_negative", sql`${product.restockThreshold} >= 0`),
]);
