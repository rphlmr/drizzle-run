import { date, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const bookings = mysqlTable("bookings", {
  id: int("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  startsOn: date("starts_on", { mode: "string" }).notNull(),
  followUp: date("follow_up", { mode: "string" }),
});
