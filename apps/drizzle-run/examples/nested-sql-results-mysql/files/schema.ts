import { defineRelations } from "drizzle-orm";
import { int, mysqlTable, primaryKey, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const files = mysqlTable("files", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const comments = mysqlTable("comments", {
  id: int("id").primaryKey(),
  fileId: int("file_id").notNull().references(() => files.id),
  authorId: int("author_id").notNull().references(() => users.id),
  text: varchar("text", { length: 255 }),
});

export const tags = mysqlTable("tags", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

export const fileTags = mysqlTable("file_tags", {
  fileId: int("file_id").notNull().references(() => files.id),
  tagId: int("tag_id").notNull().references(() => tags.id),
}, (table) => [primaryKey({ columns: [table.fileId, table.tagId] })]);

export const relations = defineRelations({ users, files, comments, tags, fileTags }, (r) => ({
  files: {
    comments: r.many.comments(),
    tags: r.many.tags({
      from: r.files.id.through(r.fileTags.fileId),
      to: r.tags.id.through(r.fileTags.tagId),
    }),
  },
  comments: {
    file: r.one.files({ from: r.comments.fileId, to: r.files.id }),
    author: r.one.users({ from: r.comments.authorId, to: r.users.id }),
  },
}));
