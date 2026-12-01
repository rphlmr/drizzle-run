import { db } from "@drizzle-run/runtime/context";
import { eq, sql } from "drizzle-orm";

import { jsonObject } from "./helpers";
import { authors, comments } from "./schema";

const comment = jsonObject({ id: comments.id, text: comments.text });
// Aggregate real child rows before joining. A missing group becomes an empty array in the outer query.
const grouped = db.select({
  authorId: comments.authorId,
  comments: sql<{ id: number; text: string | null }[]>`json_arrayagg(${comment})`.as("comments"),
}).from(comments).groupBy(comments.authorId).as("grouped_comments");
const report = await db.select({
  author: authors.name,
  comments: sql<{ id: number; text: string | null }[]>`coalesce(${grouped.comments}, json_array())`,
}).from(authors).leftJoin(grouped, eq(grouped.authorId, authors.id)).orderBy(authors.id);

// The grouped form of JSON_ARRAYAGG does not promise an element order.
for (const row of report) row.comments.sort((left, right) => left.id - right.id);
$.display("Authors with ordered comments", report);
