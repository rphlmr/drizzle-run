import { boolean, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  bio: varchar("bio", { length: 255 }),
  active: boolean("active").notNull(),
});

export const posts = mysqlTable("posts", {
  id: int("id").primaryKey(),
  authorId: int("author_id").notNull().references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
});
