import { db } from "@drizzle-run/runtime/context";
import { sql } from "drizzle-orm";

import { products } from "./schema";

const color = sql`json_extract(${products.attributes}, '$.color')`;
const colorText = sql<string | null>`case when json_type(${color}) = 'NULL' then null else json_unquote(${color}) end`;
const weight = sql<number | null>`cast(json_extract(${products.attributes}, '$.shipping.weightGrams') as unsigned)`;

$.display("Selected attributes", await db.select({
  name: products.name,
  color: colorText,
  shipping: sql<{ weightGrams: number } | null>`json_extract(${products.attributes}, '$.shipping')`,
  weightGrams: weight,
}).from(products).orderBy(products.id));

// The JSON document is bound as a parameter.
const wanted = { color: "blue", sizes: ["M"] };
$.display("Blue products available in M", await db.select().from(products)
  .where(sql`json_contains(${products.attributes}, ${JSON.stringify(wanted)})`).orderBy(products.id));

$.display("Products under 300 grams", await db.select({ name: products.name }).from(products)
  .where(sql`${weight} < ${300}`).orderBy(products.id));

$.display("Missing color versus JSON null", await db.select({
  name: products.name,
  hasColor: sql`json_contains_path(${products.attributes}, 'one', '$.color')`.mapWith(Boolean),
  colorIsJsonNull: sql`coalesce(json_type(${color}) = 'NULL', false)`.mapWith(Boolean),
  colorText,
}).from(products).orderBy(products.id));
