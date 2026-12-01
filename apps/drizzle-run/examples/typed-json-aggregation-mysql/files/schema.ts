import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const authors = mysqlTable("authors", { id: int("id").primaryKey(), name: varchar("name", { length: 255 }).notNull() });

export const comments = mysqlTable("comments", {
  id: int("id").primaryKey(),
  authorId: int("author_id").notNull().references(() => authors.id),
  text: varchar("text", { length: 255 }),
});
