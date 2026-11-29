import type { Request, Response, NextFunction } from "express";

export const apiKeyGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const apiKey = req.get("x-api-key");

  if (!apiKey) {
    res.status(401).json({ error: "Api key required" });
    return;
  }

  if (apiKey !== "taskflow-dev-key") {
    res.status(403).json({ error: "Invalid API key" });
    return;
  }

  next();
};
