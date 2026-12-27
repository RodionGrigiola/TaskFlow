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

  test("should reject invalid access token", async () => {
    // Act
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid-token");

    // Assert
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });

  test("should reject tampered access token", async () => {
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const accessToken = registerResponse.body.data.accessToken;

    // Tamper with the token by changing a character
    const parts = accessToken.split(".");
    expect(parts.length).toBe(3); // Ensure it's a valid JWT structure

    const signature = parts[2];
    parts[2] = `${signature[0] === "a" ? "b" : "a"}${signature.slice(1)}`;

    const tamperedToken = parts.join(".");

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${tamperedToken}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });

  test("should reject banned user with valid access token", async () => {
    // Arrange
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const accessToken = registerResponse.body.data.accessToken;
    const userId = registerResponse.body.data.user.id;

    // Simulate admin banning the user
    await db("users").where({ id: userId }).update({ is_banned: true });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe(ERROR_CODES.FORBIDDEN);
  });

  test("should reject deleted user with valid access token", async () => {
    // Arrange
    const registerResponse = await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const accessToken = registerResponse.body.data.accessToken;
    const userId = registerResponse.body.data.user.id;

    await db("refresh_tokens").where({ user_id: userId }).delete();
    await db("users").where({ id: userId }).delete();

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe(ERROR_CODES.UNAUTHORIZED);
  });
});
