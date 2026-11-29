import type { Knex } from "knex";
import { CreateRefreshToken, RefreshTokenRow } from "../types/token.types.js";

export class RefreshTokenRepository {
  constructor(private readonly db: Knex) {}

  async create(input: CreateRefreshToken): Promise<RefreshTokenRow> {
    const [row] = await this.db<RefreshTokenRow>("refresh_tokens")
      .insert(input)
      .returning("*");

    if (!row) throw new Error("Failed to create refresh token");

    return row;
  }

  async findByHash(tokenHash: string): Promise<RefreshTokenRow | undefined> {
    const row = await this.db<RefreshTokenRow>("refresh_tokens")
      .where({ token_hash: tokenHash })
      .first();

    if (!row) throw new Error("Failed to find refresh token");

    return row;
  }

  async revoke(id: string): Promise<boolean> {
    const affectedRows = await this.db<RefreshTokenRow>("refresh_tokens")
      .where({ id })
      .whereNull("revoked_at")
      .update({
        revoked_at: this.db.fn.now(),
      });

    return affectedRows > 0;
  }

  async revokeByHash(tokenHash: string): Promise<boolean> {
    const affectedRows = await this.db<RefreshTokenRow>("refresh_tokens")
      .where({ token_hash: tokenHash })
      .whereNull("revoked_at")
      .update({
        revoked_at: this.db.fn.now(),
      });

    return affectedRows > 0;
  }

  async revokeActive(id: string): Promise<boolean> {
    const affectedRows = await this.db<RefreshTokenRow>("refresh_tokens")
      .where({ id })
      .whereNull("revoked_at")
      .where("expires_at", ">", this.db.fn.now())
      .update({
        revoked_at: this.db.fn.now(),
      });

    return affectedRows === 1;
  }

  async revokeAllByUserId(userId: string): Promise<number> {
    const affectedRows = await this.db("refresh_tokens")
      .where({ user_id: userId })
      .whereNull("revoked_at")
      .update({
        revoked_at: this.db.fn.now(),
      });

    return affectedRows;
  }
}
