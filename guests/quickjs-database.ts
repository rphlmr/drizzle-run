import * as z from "zod/mini";

import { decodeDatabaseValue, encodeDatabaseValue } from "../packages/runtime/src/database/database-codec.ts";

declare function hostDatabaseCall(operation: string, value: string): Promise<string>;

const DatabaseReplySchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), value: z.unknown() }),
  z.object({
    ok: z.literal(false),
    error: z.object({
      name: z.string(),
      message: z.string(),
      stack: z.optional(z.string()),
      code: z.optional(z.string()),
      extendedCode: z.optional(z.string()),
      rawCode: z.optional(z.union([z.string(), z.number()])),
    }),
  }),
]);

/** A guest owns no database handle; all operations belong to its disposable host. */
export async function callDatabase(operation: string, value: unknown): Promise<unknown> {
  const reply = DatabaseReplySchema.parse(
    JSON.parse(await hostDatabaseCall(operation, JSON.stringify(encodeDatabaseValue(value)))),
  );

  if (!reply.ok) {
    throw Object.assign(new Error(reply.error.message), reply.error);
  }

  return decodeDatabaseValue(reply.value);
}
