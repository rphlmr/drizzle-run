import { defineGuideManifest } from "@drizzle-run/core/guide";
import { defineRunManifest } from "@drizzle-run/core/manifest";

import { readExampleFiles } from "../example-files.ts";
import type { DrizzleRunGuideMeta, DrizzleRunStepMeta } from "../meta.ts";

const grouped = readExampleFiles("files-with-comments-and-tags-mysql", ["query.ts"]);

const objectQuery = `import { db } from "@drizzle-run/runtime/context";
import { eq, sql } from "drizzle-orm";
import { comments, files, users } from "./schema";

type Comment = { id: number; text: string | null; author: { id: number; name: string } };

const rows = await db.select({
  file: files.name,
  comment: sql<Comment>\`json_object(
    'id', \${comments.id}, 'text', \${comments.text},
    'author', json_object('id', \${users.id}, 'name', \${users.name})
  )\`,
}).from(files)
  .innerJoin(comments, eq(comments.fileId, files.id))
  .innerJoin(users, eq(comments.authorId, users.id))
  .orderBy(files.id, comments.id);

$.display("One object per comment", rows);
`;

export const guide = defineGuideManifest<DrizzleRunGuideMeta, DrizzleRunStepMeta>()({
  kind: "drizzle-run-guide",
  manifestVersion: 1,
  id: "28b51054-59d9-4ac7-a7fe-93e80f957f40",
  title: "Build nested SQL results on MySQL",
  description: "Use JSON objects and independent aggregates to return one row per file.",
  project: defineRunManifest({
    kind: "drizzle-run",
    manifestVersion: 1,
    target: { dialect: "mysql" },
    dependencies: { "drizzle-orm": "1.0.0-rc.6", "drizzle-kit": "1.0.0-rc.6" },
    files: readExampleFiles("nested-sql-results-mysql", ["schema.ts", "seed.ts", "query.ts"]),
    entrypoints: { schema: "schema.ts", seed: "seed.ts", run: "query.ts" },
  }),
  steps: [
    {
      type: "walkthrough",
      id: "01-joins",
      label: "Joined rows",
      title: "See why the file repeats",
      body: "Each comment pairs with each tag for the same file. Run the query to see six rows for the file with two comments and three tags.",
      run: "required",
      focus: { file: "query.ts", lines: [6, 15] },
      highlight: { displays: ["Joined rows"] },
      meta: { summary: "Join both child tables and inspect the repeated rows." },
    },
    {
      type: "walkthrough",
      id: "02-object",
      label: "JSON object",
      title: "Nest a comment and its author",
      body: "Use `json_object` for the comment and a second call for its author. A real comment can have null text. The comment ID still identifies it. The TypeScript type on `sql<Comment>` describes the result shape.",
      run: "required",
      edits: [{ file: "query.ts", write: objectQuery }],
      highlight: { displays: ["One object per comment"] },
      meta: { summary: "Build one JSON object per comment." },
    },
    {
      type: "walkthrough",
      id: "03-aggregate",
      label: "Arrays",
      title: "Group each child table before joining",
      body: "Each subquery uses `json_arrayagg` to produce one array per file. Join the arrays back to the files and use `coalesce` with `json_array()` for empty groups. MySQL's grouped aggregate leaves element order unspecified, so the example sorts the arrays by ID after reading.",
      run: "required",
      edits: [{ file: "query.ts", write: grouped["query.ts"] }],
      highlight: { displays: ["Files with comments and tags"] },
      meta: { summary: "Read a single row per file with both child arrays." },
    },
    {
      type: "walkthrough",
      id: "04-filter",
      label: "Membership",
      title: "Keep all tags on matching files",
      body: "The `exists` subquery filters the outer files by tag membership. The aggregate still runs over all tags on each matching file. Run again to compare the two result cards.",
      run: "required",
      highlight: { displays: ["Files tagged release, with all their tags"] },
      meta: { summary: "Filter files by membership and keep their full arrays." },
    },
  ],
  meta: {
    slug: "nested-sql-results-mysql",
    status: "published",
    example: "10480069-d560-5d6b-a5c5-41fdbe798d1a",
  },
});
