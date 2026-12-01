import { defineGuideManifest } from "@drizzle-run/core/guide";
import { defineRunManifest } from "@drizzle-run/core/manifest";

import { readExampleFiles } from "../example-files.ts";
import type { DrizzleRunGuideMeta, DrizzleRunStepMeta } from "../meta.ts";

const update = `import { db } from "@drizzle-run/runtime/context";
import { and, eq } from "drizzle-orm";
import { inventory } from "./schema";

const counts = [
  { warehouse: "north", sku: "keyboard", quantity: 15 },
  { warehouse: "north", sku: "mouse", quantity: 4 },
];

const affected = await db.transaction(async (tx) => {
  let total = 0;
  for (const { warehouse, sku, quantity } of counts) {
    const [result] = await tx.update(inventory).set({ quantity })
      .where(and(eq(inventory.warehouse, warehouse), eq(inventory.sku, sku)));
    total += result.affectedRows;
  }
  return total;
});

$.display("Rows updated", affected);
$.display("Inventory", await db.select().from(inventory).orderBy(inventory.warehouse, inventory.sku));
`;

const chunkFailure = `import { db } from "@drizzle-run/runtime/context";
import { inventory } from "./schema";

const incoming = [
  { warehouse: "north", sku: "cable", quantity: 24 },
  { warehouse: "north", sku: "keyboard", quantity: 15 },
];

const readInventory = () => db.select().from(inventory).orderBy(inventory.warehouse, inventory.sku);

function isDuplicate(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  return cause instanceof Error && "rawCode" in cause && cause.rawCode === 1062;
}

try {
  await db.transaction(async (tx) => {
    for (const row of incoming) await tx.insert(inventory).values(row);
  });
} catch (error) {
  if (!isDuplicate(error)) throw error;
  $.display("Atomic import rejected", "North already stocks this keyboard");
}
$.display("Inventory after rollback", await readInventory());

try {
  for (const row of incoming) await db.insert(inventory).values(row);
} catch (error) {
  if (!isDuplicate(error)) throw error;
  $.display("Chunk rejected", "North already stocks this keyboard");
}
$.display("Inventory after partial commit", await readInventory());
`;

export const guide = defineGuideManifest<DrizzleRunGuideMeta, DrizzleRunStepMeta>()({
  kind: "drizzle-run-guide",
  manifestVersion: 1,
  id: "e74cff26-b0ab-5bd5-9b5f-daa395eba222",
  title: "Bulk insert and update",
  description: "Import inventory rows, update stock by warehouse and SKU, and see what commits when a chunk fails.",
  project: defineRunManifest({
    kind: "drizzle-run",
    manifestVersion: 1,
    target: { dialect: "mysql" },
    dependencies: { "drizzle-orm": "1.0.0-rc.6", "drizzle-kit": "1.0.0-rc.6" },
    files: readExampleFiles("bulk-insert-and-update-mysql", ["schema.ts", "seed.ts", "query.ts"]),
    entrypoints: { schema: "schema.ts", seed: "seed.ts", run: "query.ts" },
  }),
  steps: [
    {
      type: "walkthrough",
      id: "01-insert",
      label: "Bulk insert",
      title: "Import new stock from a supplier",
      body: "Pass an array to `db.insert().values()` to send both inventory rows in one MySQL statement. The result header reports the inserted rows in `affectedRows`.\n\nDrizzle fills the cable's missing source with `$defaultFn()`; the database fills both rows' status with its column default.",
      focus: { file: "query.ts", lines: [4, 7] },
      run: "required",
      highlight: { displays: ["Rows inserted", "Inventory"] },
      links: [{ label: "Insert", href: "https://orm.drizzle.team/docs/insert" }],
      meta: { summary: "Insert two inventory rows and see how their defaults are filled." },
    },
    {
      type: "walkthrough",
      id: "02-update",
      label: "Bulk update",
      title: "Apply the latest stock counts",
      body: "Both warehouses stock keyboards, so match each update by warehouse and SKU. The transaction commits the stock counts together. Drizzle sets each changed row's status through `$onUpdateFn()`.\n\nRun the update. Two north rows change and the south warehouse still has 7 keyboards.",
      edits: [{ file: "query.ts", write: update }],
      focus: { file: "query.ts", lines: [4, 11] },
      run: "required",
      highlight: { displays: ["Rows updated", "Inventory"] },
      links: [{ label: "Update", href: "https://orm.drizzle.team/docs/update" }],
      meta: { summary: "Update two stock counts by composite key and let Drizzle set the status." },
    },
    {
      type: "walkthrough",
      id: "03-chunk-failure",
      label: "Chunk failure",
      title: "See which rows survive a failed chunk",
      body: "Run the same two insert statements with and without a transaction. The cable is new, but the keyboard duplicates an existing composite primary key.\n\nInside the transaction, that failure rolls back the cable. With separate autocommitted statements, the cable stays in inventory. Retry logic for that second import needs to account for the row that already committed.",
      edits: [{ file: "query.ts", write: chunkFailure }],
      focus: { file: "query.ts", lines: [11, 26] },
      run: "required",
      highlight: {
        displays: [
          "Atomic import rejected",
          "Inventory after rollback",
          "Chunk rejected",
          "Inventory after partial commit",
        ],
      },
      links: [
        {
          label: "Transactions",
          href: "https://orm.drizzle.team/docs/transactions",
        },
      ],
      meta: { summary: "Compare a full rollback with a commit per chunk." },
    },
  ],
  meta: {
    slug: "bulk-insert-and-update-mysql",
    status: "published",
    example: "1e59e467-2d89-573a-9113-9a3a708690fe",
  },
});
