import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

import { plainDate } from "./temporal";

export const bookings = mysqlTable("bookings", {
  id: int("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  startsOn: plainDate("starts_on").notNull(),
  followUp: plainDate("follow_up"),
});
