import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("board_members", (table) => {
    table
      .uuid("board_id")
      .notNullable()
      .references("id")
      .inTable("boards")
      .onDelete("CASCADE");

    table
      .uuid("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    table
      .string("role", 20)
      .notNullable()
      .checkIn(["owner", "editor", "viewer"]);

    table
      .timestamp("joined_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.primary(["board_id", "user_id"]);

    table.index("user_id");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("board_members");
}
