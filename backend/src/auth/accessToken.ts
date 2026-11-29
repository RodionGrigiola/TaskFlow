import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

const secretValue = process.env.JWT_ACCESS_SECRET;

if (!secretValue) {
  throw new Error("JWT_ACCESS_SECRET is required");
}

const secret = new TextEncoder().encode(secretValue);

export async function createAccessToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer("taskflow-api")
    .setAudience("taskflow-client")
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<string> {
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    issuer: "taskflow-api",
    audience: "taskflow-client",
    requiredClaims: ["exp", "iat", "sub"],
  });

  const result = z.uuid().safeParse(payload.sub);
  if (!result.success) {
    throw new Error("Invalid access token subject");
  }

  return result.data;
}
