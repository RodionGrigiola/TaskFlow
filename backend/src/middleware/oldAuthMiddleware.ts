import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/errorCodes.js";
import { verifyAccessToken } from "../auth/accessToken.js";
import { UserRepository } from "../repositories/user.repository.js";

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError(
      "Authentication required",
      401,
      ERROR_CODES.UNAUTHORIZED,
    );
  }

  const token = authorization.slice(7);
  let userId: string;

  try {
    userId = await verifyAccessToken(token);
  } catch (error: unknown) {
    throw new AppError(
      "Invalid or expired access token",
      401,
      ERROR_CODES.UNAUTHORIZED,
    );
  }

  res.locals.userId = userId;
  next();
}
