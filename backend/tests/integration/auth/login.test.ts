import { afterAll, describe, test, expect, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { db } from "../../../src/db/knex.js";
import { makeRegisterUser } from "../fixtures/users.js";
import { cleanupTestDatabase } from "../../setup/cleanUpDb.js";

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await db.destroy();
  });

  test("should login with correct email and password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(200);
    expect(response.body.data.user).toHaveProperty("id");
    expect(response.body.data.accessToken.split(".")).toHaveLength(3);
    expect(response.body.data.user.email).toBe("test@example.com");

    const rawCookies = response.headers["set-cookie"];

    const cookies: string[] = Array.isArray(rawCookies)
      ? rawCookies
      : rawCookies
        ? [rawCookies]
        : [];

    const refreshCookie = cookies.find((cookie: string) =>
      cookie.startsWith("refresh_token="),
    );

    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toContain("HttpOnly");
    expect(refreshCookie).toContain("SameSite=Lax");

    const savedUser = await db("users")
      .where({ email: "test@example.com" })
      .first();

    expect(savedUser).toBeDefined();

    const sessions = await db("refresh_tokens").where({
      user_id: savedUser.id,
    });

    expect(sessions).toHaveLength(2);
  });

  test("should not login with empty email", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email: "",
      password: "Password123!",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Request Validation Failed");
  });

  test("should not login with incorrect email", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email: "wrongemail",
      password: "Password123!",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Request Validation Failed");
  });

  test("should not login with non existing email", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email: "non-existing-email@google.com",
      password: "Password123!",
    });

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Invalid email or password");
  });

  test("should not login with empty password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Request Validation Failed");
  });

  test("should not login with incorrect password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const [sessionsBefore] = await db("refresh_tokens").count("* as count");

    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "WrongPassword",
    });

    const [sessionsAfter] = await db("refresh_tokens").count("* as count");
    console.log(sessionsAfter);

    expect(response.status).toBe(401);
    expect(response.body.error.message).toBe("Invalid email or password");
    expect(Number(sessionsBefore.count)).toBe(Number(sessionsAfter.count));
  });

  test("should not login with absent fields", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);

    const response1 = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
    });

    expect(response1.status).toBe(400);
    expect(response1.body.error.message).toBe("Request Validation Failed");
    expect(response1.headers["set-cookie"]).toBeUndefined();

    const response2 = await request(app).post("/api/auth/login").send({
      password: "Password123!",
    });

    expect(response2.status).toBe(400);
    expect(response2.body.error.message).toBe("Request Validation Failed");
    expect(response2.headers["set-cookie"]).toBeUndefined();

    const response3 = await request(app).post("/api/auth/login").send();

    expect(response3.status).toBe(400);
    expect(response3.body.error.message).toBe("Request Validation Failed");
    expect(response3.headers["set-cookie"]).toBeUndefined();
  });

  test("should not login if banned", async () => {
    await request(app)
      .post("/api/auth/register")
      .send(makeRegisterUser())
      .expect(201);
    await db("users")
      .where({ email: "test@example.com" })
      .update({ is_banned: true });

    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(403);
    expect(response.body.error.message).toBe(
      "You have been banned. Contact your administrator",
    );
  });
});
