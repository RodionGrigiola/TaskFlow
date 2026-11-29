import { afterAll, describe, test, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { db } from "../../../src/db/knex.js";
import { makeRegisterUser } from "../fixtures/users.js";
import { cleanupTestDatabase } from "../../setup/cleanUpDb.js";
import { ERROR_CODES } from "../../../src/errors/errorCodes.js";

describe("POST /api/auth/me", () => {
  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await db.destroy();
  });

  test("should return current user with valid access token", async () => {
    // Arrange
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const accessToken = registerResponse.body.data.accessToken;
    const registeredUser = registerResponse.body.data.user;

    // Act
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    // Assert
    expect(response.status).toBe(200);

    expect(response.body.data.id).toBe(registeredUser.id);
    expect(response.body.data.email).toBe(registeredUser.email);
    expect(response.body.data.username).toBe(registeredUser.username);

    expect(response.body.data).not.toHaveProperty("password_hash");
  });

  test("should reject request without access token", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Authentication required");
    expect(response.body.error.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });
});
