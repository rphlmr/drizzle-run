import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const authors = mysqlTable("authors", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const books = mysqlTable("books", {
  id: int("id").autoincrement().primaryKey(),
  authorId: int("author_id").references(() => authors.id),
  title: varchar("title", { length: 255 }).notNull(),
  genre: varchar("genre", { length: 255 }).notNull(),
  year: int("year").notNull(),
});
