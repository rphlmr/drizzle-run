import { readFileSync } from "node:fs";

import { defineGuideManifest } from "@drizzle-run/core/guide";
import { definePairManifest } from "@drizzle-run/core/pair";

import { readExampleFiles } from "../example-files.ts";
import type { DrizzleRunGuideMeta, DrizzleRunStepMeta } from "../meta.ts";

const sqlQuery = readFileSync(
  new URL("../../examples/select-vs-relational-queries/sides/1/query.ts", import.meta.url),
  "utf8",
);
const relationalQuery = readFileSync(
  new URL("../../examples/select-vs-relational-queries/sides/2/query.ts", import.meta.url),
  "utf8",
);
const joinedRows = sqlQuery.slice(0, sqlQuery.indexOf("// Nesting is up to you:"));
const run = {
  target: { dialect: "mysql" },
  dependencies: { "drizzle-orm": "1.0.0-rc.6", "drizzle-kit": "1.0.0-rc.6" },
} as const;
const project = definePairManifest({
  kind: "drizzle-run-pair",
  manifestVersion: 1,
  entrypoints: { schema: "schema.ts", seed: "seed.ts", run: "query.ts" },
  files: readExampleFiles("select-vs-relational-queries-mysql", ["schema.ts", "seed.ts"]),
  sides: [
    { ...run, name: "SQL-like", files: { "query.ts": sqlQuery } },
    { ...run, name: "RQB", files: { "query.ts": relationalQuery } },
  ],
});
const joinsDocs = { label: "Joins", href: "https://orm.drizzle.team/docs/joins" };
const relationalDocs = { label: "Relational queries", href: "https://orm.drizzle.team/docs/rqb" };

export const guide = defineGuideManifest<DrizzleRunGuideMeta, DrizzleRunStepMeta>()({
  kind: "drizzle-run-guide",
  manifestVersion: 1,
  id: "73527665-31e9-5707-b9ac-e97e2ad6205d",
  title: "SQL-like or RQB: authors with their posts",
  description: "Load the same authors with a join and a relational query, then compare the results you get.",
  project,
  steps: [
    {
      type: "walkthrough",
      id: "01-load",
      label: "Two APIs",
      title: "Load authors with their posts",
      body: "You need authors and their posts for a page. Drizzle gives you two APIs: the **SQL-like query builder**, with `select` and joins, and the **relational query builder (RQB)**, with `db.query` and `with`. Both sides here use Drizzle ORM **1.0.0-rc.6** and the same data.\n\nOn the SQL-like side, `leftJoin` connects each post's `authorId` to a user's `id`. On the RQB side, `with: { posts: ... }` uses the relations declared in `schema.ts`. Those relations describe how tables connect; the foreign key in the schema enforces the link in the database.\n\nPress **Run**. Compare **Joined rows** on the SQL-like side with **Authors with posts** on the RQB side. The data is the same, but its shape differs.",
      edits: [{ file: "query.ts", side: 0, write: joinedRows }],
      focus: { file: "query.ts", side: 0, lines: [8, 12] },
      run: "required",
      links: [joinsDocs, relationalDocs],
      meta: {
        summary: "One join and one relational query load the same data.",
        changed: "The join returned four rows. RQB returned three authors, each with a posts array.",
      },
    },
    {
      type: "walkthrough",
      id: "02-ada",
      label: "Two posts",
      title: "Why does Ada appear twice?",
      body: "Ada wrote **Hello, Drizzle** and **Joins without the boilerplate**. The join returns one row for each matching user and post, so Ada's name appears twice. `select` chooses `userId`, `name` and `title` for each row.\n\nRQB returns Ada once, with both titles inside her `posts` array. `columns` chooses the fields at each level: `name` for the user, `title` for each post.\n\nBoth queries order by user ID and post ID, so you can compare the same records in the same order.",
      focus: { file: "query.ts", side: 1, lines: [5, 13] },
      run: "none",
      links: [relationalDocs],
      meta: { summary: "Two joined rows become one author with two nested posts." },
    },
    {
      type: "walkthrough",
      id: "03-linus",
      label: "No posts",
      title: "Keep Linus, even without a post",
      body: "Linus has no posts. The **left join** still returns his user row, with `title: null` because no post matched. An `innerJoin` would leave him out.\n\nRQB also keeps Linus, with `posts: []`. Asking for posts with `with` does not require the user to have any.\n\nFor an author card, that empty array is useful: you can show the author's name and an empty state without removing the author from the page.",
      focus: { file: "query.ts", side: 0, lines: [8, 12] },
      run: "none",
      links: [joinsDocs],
      meta: { summary: "No matching post means a null title in the join and an empty array in RQB." },
    },
    {
      type: "walkthrough",
      id: "04-group",
      label: "Same shape",
      title: "Build the same nested result",
      body: "You can return nested authors from the SQL-like query too. The query stays the same; the new code groups its rows in JavaScript.\n\nThe `Map` keeps one author per **user ID**, so two people with the same name stay separate. Each non-null title becomes a post. Linus still gets an author entry, but the null check leaves his posts array empty.\n\nPress **Run**, then compare **Authors with posts** on both sides. The results now match. RQB already did this grouping for you.",
      edits: [{ file: "query.ts", side: 0, write: sqlQuery }],
      focus: { file: "query.ts", side: 0, lines: [16, 28] },
      run: "required",
      highlight: { displays: ["Authors with posts"] },
      links: [joinsDocs, relationalDocs],
      meta: {
        summary: "Group the joined rows by user ID to match the RQB result.",
        changed: "Both sides returned Ada with two posts, Grace with one, and Linus with an empty posts array.",
      },
    },
    {
      type: "walkthrough",
      id: "05-choose",
      label: "Which API?",
      title: "Choose the result your page needs",
      body: "For a report with one row per author and post, the **SQL-like query** already returns the shape you need. You choose the selected fields and the join condition directly.\n\nFor author cards with a list of posts under each name, **RQB** returns that nested shape through your declared relations. You choose the fields and related records without writing the grouping loop.\n\nYou can use both APIs in the same application. Choose per query, based on the result you need. Here, both approaches returned the same authors and posts; the difference was who assembled the nested objects.",
      run: "none",
      links: [joinsDocs, relationalDocs],
      meta: { summary: "Flat rows for a report; nested authors for cards with posts." },
    },
  ],
  meta: {
    slug: "select-vs-relational-queries-mysql",
    status: "published",
    example: "04e97dd4-d388-5852-a96f-7942050ba648",
  },
});
