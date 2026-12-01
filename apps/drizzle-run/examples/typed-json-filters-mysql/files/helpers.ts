import { type GetColumnData, type SQL, sql } from "drizzle-orm";
import type { AnyMySqlColumn } from "drizzle-orm/mysql-core";

type JsonColumn = AnyMySqlColumn<{ dataType: "object json" }>;
type TextKey<Column extends JsonColumn> = {
  [Key in keyof GetColumnData<Column, "raw">]: GetColumnData<Column, "raw">[Key] extends string | null | undefined ? Key : never;
}[keyof GetColumnData<Column, "raw">] & string;
type ArrayKey<Column extends JsonColumn> = {
  [Key in keyof GetColumnData<Column, "raw">]: GetColumnData<Column, "raw">[Key] extends string[] | undefined ? Key : never;
}[keyof GetColumnData<Column, "raw">] & string;

/** Extract a declared text field; a missing key or JSON null returns SQL null. */
export function getJsonText<Column extends JsonColumn>(column: Column, key: TextKey<Column>): SQL<string | null> {
  const path = "$." + JSON.stringify(key);
  const value = sql`json_extract(${column}, ${path})`;
  return sql<string | null>`case when json_type(${value}) = 'NULL' then null else json_unquote(${value}) end`;
}

/** Match an item in a declared string-array field; missing arrays contain no items. */
export function hasJsonArrayValue<Column extends JsonColumn>(column: Column, key: ArrayKey<Column>, value: string): SQL<boolean> {
  const path = "$." + JSON.stringify(key);
  return sql<boolean>`coalesce(json_contains(${column}, ${JSON.stringify(value)}, ${path}), 0)`.mapWith(Boolean);
}
