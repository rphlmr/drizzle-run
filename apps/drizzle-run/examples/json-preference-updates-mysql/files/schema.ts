import { int, json, mysqlTable, varchar } from "drizzle-orm/mysql-core";

// Validate external input before writing it; $type only describes the TypeScript shape.
type Preferences = {
  theme?: "light" | "dark";
  notifications?: { email?: boolean; sms?: boolean };
};

export const users = mysqlTable("users", {
  id: int("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  preferences: json("preferences").$type<Preferences>().notNull().default({}),
});
