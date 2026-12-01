import { db } from "@drizzle-run/runtime/context";
import { eq, sql } from "drizzle-orm";

import { users } from "./schema";

$.display("Before", await db.select().from(users).orderBy(users.id));

// Cast the bound text to JSON so the stored value is false, not the number 0 or the string "false".
const emailEnabled = JSON.stringify(false);
const email = sql`cast(${emailEnabled} as json)`;
const emailPath = "$.notifications.email";
for (const [id, label] of [[1, "Ada keeps her other preferences"], [3, "Linus still has no notifications object"]] as const) {
  await db.update(users).set({ preferences: sql`json_set(${users.preferences}, ${emailPath}, ${email})` })
    .where(eq(users.id, id));
  $.display(label, await db.select().from(users).where(eq(users.id, id)));
}

// json_set cannot create missing intermediate objects. Create the parent explicitly.
await db.update(users).set({
  preferences: sql`json_set(${users.preferences}, '$.notifications', json_object('email', ${email}))`,
}).where(eq(users.id, 3));

$.display("Linus gets the missing parent", await db.select().from(users).where(eq(users.id, 3)));
$.display("After, including unchanged Grace", await db.select().from(users).orderBy(users.id));
