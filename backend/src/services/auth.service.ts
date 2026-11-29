import * as argon2 from "argon2";
import { UserRepository } from "../repositories/user.repository.js";
import { ERROR_CODES } from "../errors/errorCodes.js";
import { AppError } from "../errors/AppError.js";
import { isUniqueViolation } from "../db/postgresErrors.js";
import { CreateUserInput, LoginUserInput } from "../validation/user.schemas.js";
import { createAccessToken } from "../auth/accessToken.js";
import { User } from "../types/user.types.js";
import {
  generateRefreshToken,
  hashRefreshToken,
  REFRESH_TOKEN_TTL_MS,
} from "../auth/refreshToken.js";
import { RefreshTokenRepository } from "../repositories/refreshToken.repository.js";
import type { Knex } from "knex";

export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly db: Knex,
  ) {}

  async register(
    input: CreateUserInput,
  ): Promise<{ accessToken: string; refreshToken: string; user: User }> {
    const { username, email, password } = input;

    const password_hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    try {
      return await this.db.transaction(async (trx) => {
        const userRepo = new UserRepository(trx);
        const refreshTokenRepo = new RefreshTokenRepository(trx);

        const user = await userRepo.create({
          username,
          email,
          password_hash,
        });

        const accessToken = await createAccessToken(user.id);
        const refreshToken = generateRefreshToken();
        const refreshTokenHash = hashRefreshToken(refreshToken);

        await refreshTokenRepo.create({
          user_id: user.id,
          token_hash: refreshTokenHash,
          expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
        });

        return {
          accessToken,
          refreshToken,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
          },
        };
      });
    } catch (error: unknown) {
      if (isUniqueViolation(error, "users_email_unique")) {
        throw new AppError(
          "User with this email already taken",
          409,
          ERROR_CODES.USER_ALREADY_EXISTS,
        );
      }

      if (isUniqueViolation(error, "users_username_unique")) {
        throw new AppError(
          "Username is already taken",
          409,
          ERROR_CODES.USER_ALREADY_EXISTS,
        );
      }

      throw error;
    }
  }

  async login(
    input: LoginUserInput,
  ): Promise<{ accessToken: string; refreshToken: string; user: User }> {
    const { email, password } = input;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new AppError(
        "Invalid email or password",
        401,
        ERROR_CODES.INVALID_CREDENTIALS,
      );
    }

    if (user.is_banned) {
      throw new AppError(
        "You have been banned. Contact your administrator",
        403,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    if (!(await argon2.verify(user.password_hash, password))) {
      throw new AppError(
        "Invalid email or password",
        401,
        ERROR_CODES.INVALID_CREDENTIALS,
      );
    }

    const accessToken = await createAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);

    await this.refreshTokenRepository.create({
      user_id: user.id,
      token_hash: refreshTokenHash,
      expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }

  async logout(refreshToken: string): Promise<void> {
    const refreshTokenHash = hashRefreshToken(refreshToken);
    await this.refreshTokenRepository.revokeByHash(refreshTokenHash);
  }

  async refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshTokenNew: string;
    user: User;
  }> {
    const token_hash = hashRefreshToken(refreshToken);
    const session = await this.refreshTokenRepository.findByHash(token_hash);

    if (!session) {
      throw new AppError(
        "Invalid refresh token",
        401,
        ERROR_CODES.INVALID_REFRESH_TOKEN,
      );
    }

    if (
      session.expires_at.getTime() <= Date.now() ||
      session.revoked_at !== null
    ) {
      throw new AppError(
        "Invalid refresh token",
        400,
        ERROR_CODES.INVALID_REFRESH_TOKEN,
      );
    }

    const user = await this.userRepository.findById(session.user_id);
    if (!user)
      throw new AppError("User not found", 404, ERROR_CODES.USER_NOT_FOUND);

    if (user.is_banned) {
      throw new AppError(
        "You have been banned. Contact your administrator",
        403,
        ERROR_CODES.UNAUTHORIZED,
      );
    }

    const refreshTokenNew = generateRefreshToken();
    const newRefreshTokenHash = hashRefreshToken(refreshTokenNew);

    // Revoking old token and saving new atomically

    await this.db.transaction(async (trx) => {
      const tokenRepo = new RefreshTokenRepository(trx);
      const revoked = await tokenRepo.revokeActive(session.id);

      if (!revoked) {
        throw new AppError(
          "Invalid refresh token",
          401,
          ERROR_CODES.INVALID_REFRESH_TOKEN,
        );
      }

      await tokenRepo.create({
        user_id: user.id,
        token_hash: newRefreshTokenHash,
        expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      });
    });

    const accessToken = await createAccessToken(session.user_id);

    return {
      accessToken,
      refreshTokenNew,
      user,
    };
  }

  async me(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new AppError("Unauthorized", 401, ERROR_CODES.UNAUTHORIZED);
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };
  }
}

// OLD REGISTER
// async register(
//   input: CreateUserInput,
// ): Promise<{ accessToken: string; refreshToken: string; user: User }> {
//   const { username, email, password } = input;

//   const password_hash = await argon2.hash(password, {
//     type: argon2.argon2id,
//     memoryCost: 19456,
//     timeCost: 2,
//     parallelism: 1,
//   });

//   try {
//     const user = await this.userRepository.create({
//       username,
//       email,
//       password_hash,
//     });

//     const accessToken = await createAccessToken(user.id);
//     const refreshToken = generateRefreshToken();
//     const refreshTokenHash = hashRefreshToken(refreshToken);

//     await this.refreshTokenRepository.create({
//       user_id: user.id,
//       token_hash: refreshTokenHash,
//       expires_at: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
//     });

//     return {
//       accessToken,
//       refreshToken,
//       user: {
//         id: user.id,
//         username: user.username,
//         email: user.email,
//         role: user.role,
//       },
//     };
//   } catch (error: unknown) {
//     if (isUniqueViolation(error, "users_email_unique")) {
//       throw new AppError(
//         "User with this email already taken",
//         409,
//         ERROR_CODES.USER_ALREADY_EXISTS,
//       );
//     }

//     if (isUniqueViolation(error, "users_username_unique")) {
//       throw new AppError(
//         "Username is already taken",
//         409,
//         ERROR_CODES.USER_ALREADY_EXISTS,
//       );
//     }

//     throw error;
//   }
// }
