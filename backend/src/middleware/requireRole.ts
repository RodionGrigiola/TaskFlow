import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/errorCodes.js";

export const requireRole = (role: "user" | "admin") => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (res.locals.role !== role) {
      throw new AppError("Forbidden", 403, ERROR_CODES.FORBIDDEN);
    }

    next();
  };
};
