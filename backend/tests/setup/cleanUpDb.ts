import { db } from "../../src/db/knex.js";
import { assertTestDatabase } from "./testDb.js";

export async function cleanupTestDatabase() {
  await assertTestDatabase(db);

  await db.transaction(async (trx) => {
    await trx("refresh_tokens").delete();
    await trx("tasks").delete();
    await trx("users").delete();
  });
}
