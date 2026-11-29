import type { Knex } from "knex";
import { UpdateUserInput } from "../validation/user.schemas.js";
import { AdminUser, RegisterUserInput, UserRow } from "../types/user.types.js";

export class UserRepository {
  constructor(private readonly db: Knex) {}

  async findAll(): Promise<AdminUser[]> {
    return await this.db<UserRow>("users")
      .select(
        "id",
        "email",
        "username",
        "role",
        "is_banned",
        "created_at",
        "updated_at",
      )
      .orderBy("created_at", "desc");
  }

  async findById(id: string): Promise<UserRow | undefined> {
    return await this.db<UserRow>("users").where({ id }).first();
  }

  async findByIdForUpdate(id: string): Promise<UserRow | undefined> {
    return await this.db<UserRow>("users").where({ id }).forUpdate().first();
  }

  async findByEmail(email: string): Promise<UserRow | undefined> {
    return await this.db<UserRow>("users").where({ email }).first();
  }

  async create(input: RegisterUserInput): Promise<UserRow> {
    const [user] = await this.db<UserRow>("users").insert(input).returning("*");
    if (!user) {
      throw new Error("Database did not return the created user");
    }

    return user;
  }

  async update(
    id: string,
    input: UpdateUserInput,
  ): Promise<UserRow | undefined> {
    const [user] = await this.db<UserRow>("users")
      .where({ id })
      .update({ ...input, updated_at: this.db.fn.now() })
      .returning("*");

    return user;
  }

  async ban(id: string): Promise<boolean> {
    const affected_rows = await this.db<UserRow>("users").where({ id }).update({
      is_banned: true,
    });

    return affected_rows === 1;
  }

  async unban(id: string): Promise<boolean> {
    const affected_rows = await this.db<UserRow>("users").where({ id }).update({
      is_banned: false,
    });

    return affected_rows === 1;
  }

  async delete(id: string): Promise<boolean> {
    const deletedCount = await this.db<UserRow>("users").where({ id }).delete();
    return deletedCount > 0;
  }
}
