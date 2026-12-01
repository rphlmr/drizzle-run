import { type GetColumnData, type SQL, is, sql } from "drizzle-orm";
import { type AnyMySqlColumn, MySqlBoolean } from "drizzle-orm/mysql-core";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

// These built-in column types keep their JavaScript representation inside JSON.
type JsonColumn = AnyMySqlColumn<{
  dataType: "string" | "number int32" | "boolean";
  data: string | number | boolean;
}>;

type JsonField = JsonColumn | SQL<JsonValue>;

type JsonObject<Shape extends Record<string, JsonField>> = {
  [Key in keyof Shape]: Shape[Key] extends JsonColumn
    ? GetColumnData<Shape[Key]>
    : Shape[Key] extends SQL<infer Value>
      ? Value
      : never;
} & {};

/**
 * Build a JSON object with inferred keys, values and column nullability.
 * Supports built-in text, int and boolean columns, and JSON-compatible SQL expressions.
 * SQL expression types must match MySQL's JSON output; nested column decoders do not run.
 * Use columns from the source table or inner joins, not the nullable side of an outer join.
 */
export function jsonObject<Shape extends Record<string, JsonField>>(shape: Shape): SQL<JsonObject<Shape>> {
  const entries = Object.entries(shape).map(([key, value]) => {
    const jsonValue = is(value, MySqlBoolean)
      ? sql`cast(case when ${value} is null then 'null' when ${value} then 'true' else 'false' end as json)`
      : value;
    return sql`${key}, ${jsonValue}`;
  });

  return sql<JsonObject<Shape>>`json_object(${sql.join(entries, sql`, `)})`;
}
