import { boolean, datetime, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const tasks = mysqlTable("tasks", {
  id: int().autoincrement().primaryKey(),
  title: varchar({ length: 255 }).notNull(),
  done: boolean().notNull().default(false),
  dueAt: datetime({ mode: "date", fsp: 3 }).notNull(),
});
