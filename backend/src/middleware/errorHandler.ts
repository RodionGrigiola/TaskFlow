import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import { ZodError } from "zod";
import { ERROR_CODES } from "../errors/errorCodes.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.code,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const errObjectZod = {
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Request Validation Failed",
        issues: err.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      },
    };

    res.status(400).json(errObjectZod);
    return;
  }

  res.status(500).json({
    error: "Internal Server Error",
  });
};
