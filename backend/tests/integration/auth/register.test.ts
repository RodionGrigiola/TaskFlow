import { vi, afterAll, describe, test, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { db } from "../../../src/db/knex.js";
import { ERROR_CODES } from "../../../src/errors/errorCodes.js";
import { RefreshTokenRepository } from "../../../src/repositories/refreshToken.repository.js";
import { makeRegisterUser } from "../fixtures/users.js";
import { cleanupTestDatabase } from "../../setup/cleanUpDb.js";

describe("POST /api/auth/register", () => {
  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await db.destroy();
  });

  test("should register a new user", async () => {
    // Arrange
    const user = makeRegisterUser();

    // Act
    const response = await request(app).post("/api/auth/register").send(user);
    const rawCookies = response.headers["set-cookie"];

    const cookies: string[] = Array.isArray(rawCookies)
      ? rawCookies
      : rawCookies
        ? [rawCookies]
        : [];

    const refreshCookie = cookies.find((cookie: string) =>
      cookie.startsWith("refresh_token="),
    );

    // Assert
    expect(response.status).toBe(201);
    expect(response.body.data.user).toHaveProperty("id");
    expect(response.body.data.accessToken.split(".")).toHaveLength(3);
    expect(response.body.data.user.email).toBe(user.email);

    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toContain("HttpOnly");
    expect(refreshCookie).toContain("SameSite=Lax");
  });

  test("should not register a new user with different passwords", async () => {
    // Arrange
    const user = makeRegisterUser({
      password: "Password123!",
      password_repeat: "123Password!",
    });

    // Act
    const response = await request(app).post("/api/auth/register").send(user);

    // Assert
    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Request Validation Failed");
    expect(response.body.error.code).toBe(ERROR_CODES.VALIDATION_ERROR);
  });

  test("should not register a new user with the same email", async () => {
    // Arrange
    const user1 = makeRegisterUser({ username: "testuser1" });
    const user2 = makeRegisterUser({ username: "testuser2" });

    // Act
    const response1 = await request(app).post("/api/auth/register").send(user1);
    const response2 = await request(app).post("/api/auth/register").send(user2);

    // Assert
    expect(response1.status).toBe(201);
    expect(response1.body.data.user.id).toBeDefined();
    expect(response2.status).toBe(409);
    expect(response2.body.error.message).toBe(
      "User with this email already taken",
    );
    expect(response2.body.error.code).toBe(ERROR_CODES.USER_ALREADY_EXISTS);
  });

  test("should not register a new user with the same username", async () => {
    // Arrange

    const user1 = makeRegisterUser({
      username: "testuser",
      email: "test1@example.com",
    });
    const user2 = makeRegisterUser({
      username: "testuser",
      email: "test2@example.com",
    });

    // Act
    const response1 = await request(app).post("/api/auth/register").send(user1);
    const response2 = await request(app).post("/api/auth/register").send(user2);

    // Assert
    expect(response1.status).toBe(201);
    expect(response1.body.data.user.id).toBeDefined();
    expect(response2.status).toBe(409);
    expect(response2.body.error.message).toBe("Username is already taken");
    expect(response2.body.error.code).toBe(ERROR_CODES.USER_ALREADY_EXISTS);

    const users = await db("users").where({ username: "testuser" });

    expect(users).toHaveLength(1);
  });

  test("should rollback registration if refresh session creation fails", async () => {
    // Arrange
    const user = makeRegisterUser({
      username: "rollback_user",
      email: "rollback@example.com",
    });

    const spy = vi
      .spyOn(RefreshTokenRepository.prototype, "create")
      .mockRejectedValueOnce(new Error("Simulated refresh token failure"));

    try {
      // Act
      const response = await request(app).post("/api/auth/register").send(user);

      // Assert: запрос должен завершиться ошибкой
      expect(response.status).toBe(500);

      // Проверяем состояние настоящей PostgreSQL
      const savedUser = await db("users").where({ email: user.email }).first();

      expect(savedUser).toBeUndefined();
      expect(spy).toHaveBeenCalledOnce();
    } finally {
      spy.mockRestore();
    }
  });
});
