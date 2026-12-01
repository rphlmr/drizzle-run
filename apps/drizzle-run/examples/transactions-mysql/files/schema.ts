import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const accounts = mysqlTable("accounts", {
  id: int("id").autoincrement().primaryKey(),
  owner: varchar("owner", { length: 255 }).notNull(),
  balance: int("balance").notNull(),
});
