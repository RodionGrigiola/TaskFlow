import { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { validationTarget } from "../types/validation.types.js";

export const validate = (schema: ZodType, target: validationTarget) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const data = req[target];
    const result = schema.safeParse(data);

    if (!result.success) {
      next(result.error);
      return;
    }

    res.locals.validated ??= {};
    res.locals.validated[target] = result.data;
    next();
  };
};
