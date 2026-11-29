import { afterAll, describe, test, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { db } from "../../../src/db/knex.js";
import { makeRegisterUser } from "../fixtures/users.js";
import { cleanupTestDatabase } from "../../setup/cleanUpDb.js";

describe("POST /api/auth/logout", () => {
  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await db.destroy();
  });

  test("should correctly logout", async () => {
    // Arrange
    const agent = request.agent(app); // autosend cookies later

    await agent.post("/api/auth/register").send(makeRegisterUser()).expect(201);

    // Act
    const sessionBefore = await db("refresh_tokens").first();
    expect(sessionBefore.revoked_at).toBeNull();

    const response = await agent.post("/api/auth/logout");
    const sessionAfter = await db("refresh_tokens")
      .where({
        id: sessionBefore.id,
      })
      .first();

    // Assert
    expect(response.status).toBe(204);
    expect(sessionAfter).toBeDefined();
    expect(sessionAfter.revoked_at).not.toBeNull();

    const rawCookies = response.headers["set-cookie"];
    const cookies: string[] = Array.isArray(rawCookies)
      ? rawCookies
      : rawCookies
        ? [rawCookies]
        : [];

    expect(cookies).toEqual(
      expect.arrayContaining([expect.stringMatching(/^refresh_token=;/)]),
    );
  });

  test("should not cause error when trying to log out twice", async () => {
    const agent = request.agent(app);

    await agent.post("/api/auth/register").send(makeRegisterUser()).expect(201);
    await agent.post("/api/auth/logout").expect(204);
    await agent.post("/api/auth/logout").expect(204);
  });

  test("should not revoke a session when refresh cookie is missing", async () => {
    // Arrange
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    // Act
    const sessionBefore = await db("refresh_tokens").first();
    expect(sessionBefore.revoked_at).toBeDefined();
    expect(sessionBefore.revoked_at).toBeNull();

    const response = await request(app).post("/api/auth/logout");

    const sessionAfter = await db("refresh_tokens")
      .where({
        id: sessionBefore.id,
      })
      .first();

    // Assert
    expect(response.status).toBe(204);
    expect(sessionAfter).toBeDefined();
    expect(sessionAfter.revoked_at).toBeNull();
  });
});
