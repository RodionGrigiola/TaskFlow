import { describe, test, expect } from "vitest";
import {
  generateRefreshToken,
  hashRefreshToken,
} from "../../src/auth/refreshToken.js";

describe("Refresh Token Utilities", () => {
  describe("generateRefreshToken()", () => {
    test("should generate a 64-character token", () => {
      // Arrange

      // Act
      const token = generateRefreshToken();

      // Assert
      expect(token).toHaveLength(64);
    });

    test("should generate unique tokens", () => {
      const token1 = generateRefreshToken();
      const token2 = generateRefreshToken();

      expect(token1).not.toBe(token2);
    });

    test("should generate a hexadecimal token", () => {
      const token = generateRefreshToken();

      expect(token).toMatch(/^[0-9a-f]{64}$/);
    });
  });

  describe("hashRefreshToken()", () => {
    test("should generate a 64-character hash", () => {
      const hash = hashRefreshToken("test-token");
      expect(hash).toHaveLength(64);
    });

    test("should produce different hashes for different tokens", () => {
      const hash1 = hashRefreshToken("test-token-1");
      const hash2 = hashRefreshToken("test-token-2");
      expect(hash1).not.toEqual(hash2);
    });

    test("should produce the same hash for the same token", () => {
      const hash1 = hashRefreshToken("test-token-1");
      const hash2 = hashRefreshToken("test-token-1");
      expect(hash1).toBe(hash2);
    });
  });
});
