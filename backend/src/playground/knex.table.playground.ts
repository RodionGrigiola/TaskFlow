import { db } from "../db/knex.js";

await db.schema.createTable("tasks", (table) => {
  table.uuid("id").primary();

  table.string("title", 255).notNullable();

  table
    .string("status", 20)
    .checkIn(["todo", "doing", "done"])
    .defaultTo("todo");

  table.text("description");

  table
    .timestamp("created_at", { useTz: true })
    .notNullable()
    .defaultTo(db.fn.now());
});
