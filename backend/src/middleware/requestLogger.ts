import type { Request, Response, NextFunction } from "express";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { method, url } = req;
  const startTime = performance.now();

  res.on("finish", () => {
    const { statusCode } = res;
    const duration = performance.now() - startTime;
    console.log(
      `[HTTP] ${method} ${url} - ${statusCode} - ${duration.toFixed(2)}ms`,
    );
  });
  next();
};
