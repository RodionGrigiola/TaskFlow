import * as argon2 from "argon2";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/errorCodes.js";
import { UserRepository } from "../repositories/user.repository.js";
import type {
  AdminUser,
  RegisterUserInputAdmin,
  UserRow,
} from "../types/user.types.js";
import { UpdateUserInput } from "../validation/user.schemas.js";
import { RefreshTokenRepository } from "../repositories/refreshToken.repository.js";
import type { Knex } from "knex";

function toAdminUser(row: UserRow): AdminUser {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    role: row.role,
    is_banned: row.is_banned,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export class AdminService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly db: Knex,
  ) {}

  async getAllUsers(): Promise<AdminUser[]> {
    return await this.userRepository.findAll();
  }

  async getUser(id: string): Promise<AdminUser> {
    const userRow = await this.userRepository.findById(id);
    if (!userRow) {
      throw new AppError("User not found.", 404, ERROR_CODES.USER_NOT_FOUND);
    }

    return toAdminUser(userRow);
  }

  async createUser(input: RegisterUserInputAdmin): Promise<AdminUser> {
    const { username, email, password } = input;

    const password_hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    const user = await this.userRepository.create({
      username,
      email,
      password_hash,
    });

    return toAdminUser(user);
  }

  async updateUser(userId: string, input: UpdateUserInput): Promise<AdminUser> {
    const userRow = await this.userRepository.update(userId, input);
    if (!userRow) {
      throw new AppError("User not found.", 404, ERROR_CODES.USER_NOT_FOUND);
    }

    return toAdminUser(userRow);
  }

  async ban(actorId: string, targetId: string): Promise<boolean> {
    if (actorId === targetId)
      throw new AppError("Cannot ban yourself", 403, ERROR_CODES.FORBIDDEN);

    await this.db.transaction(async (trx) => {
      const userRepo = new UserRepository(trx);
      const tokenRepo = new RefreshTokenRepository(trx);

      // Block the row for conflicting updates until transaction is finished
      const target = await userRepo.findByIdForUpdate(targetId);

      if (!target) {
        throw new AppError("User not found", 404, ERROR_CODES.USER_NOT_FOUND);
      }

      if (target.role === "admin") {
        throw new AppError(
          "Cannot ban an administrator",
          403,
          ERROR_CODES.FORBIDDEN,
        );
      }

      const banned = await userRepo.ban(targetId);

      if (!banned) {
        throw new Error("Failed to update user ban status");
      }

      await tokenRepo.revokeAllByUserId(targetId);
    });

    return true;
  }

  async unban(userId: string): Promise<boolean> {
    const isUnbanned = await this.userRepository.unban(userId);
    if (!isUnbanned) {
      throw new AppError("User not found.", 404, ERROR_CODES.USER_NOT_FOUND);
    }
    return true;
  }

  async deleteUserById(userId: string): Promise<boolean> {
    const isDeleted = await this.userRepository.delete(userId);
    if (!isDeleted) {
      throw new AppError("User not found.", 404, ERROR_CODES.USER_NOT_FOUND);
    }

    return true;
  }
}
