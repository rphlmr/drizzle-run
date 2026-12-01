import { defineRelations } from "drizzle-orm";
import { index, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const posts = mysqlTable("posts", {
  id: int("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  createdAt: varchar("created_at", { length: 24 }).notNull(),
}, (post) => [index("posts_created_at_id_idx").on(post.createdAt, post.id)]);

export const relations = defineRelations({ posts });
