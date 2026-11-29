import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("tasks", (table) => {
    table.uuid("id").primary();

    table.string("title", 255).notNullable();

    table
      .string("status", 20)
      .notNullable()
      .checkIn(["todo", "doing", "done"])
      .defaultTo("todo");

    table.text("description").notNullable().defaultTo("");

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("tasks");
}
