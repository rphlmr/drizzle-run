import { boolean, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const authors = mysqlTable("authors", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const posts = mysqlTable("posts", {
  id: int("id").primaryKey(),
  authorId: int("author_id")
    .notNull()
    .references(() => authors.id),
  title: varchar("title", { length: 255 }).notNull(),
  published: boolean("published").notNull().default(false),
  views: int("views").notNull().default(0),
});
