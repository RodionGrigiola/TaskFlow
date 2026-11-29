import type { Knex } from "knex";

export async function assertTestDatabase(db: Knex): Promise<void> {
  if (
    process.env.NODE_ENV !== "test" ||
    process.env.DB_NAME !== "taskflow_test"
  ) {
    throw new Error("Unsafe test database configuration");
  }

  const result = await db.raw(
    "SELECT current_database() AS name, current_user AS username",
  );

  const connection = result.rows[0];

  if (
    connection?.name !== "taskflow_test" ||
    connection?.username !== "taskflow_test"
  ) {
    throw new Error("Connected to an unexpected database");
  }
}
