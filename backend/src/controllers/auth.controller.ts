import type { Request, Response } from "express";
import type { AuthService } from "../services/auth.service.js";
import type {
  CreateUserInput,
  LoginUserInput,
} from "../validation/user.schemas.js";
import {
  REFRESH_COOKIE_NAME,
  refreshCookieOptions,
} from "../auth/refreshToken.js";
import { ERROR_CODES } from "../errors/errorCodes.js";
import { AppError } from "../errors/AppError.js";

export const createAuthController = (authService: AuthService) => {
  return {
    async register(req: Request, res: Response) {
      const input: CreateUserInput = res.locals.validated.body;
      const { accessToken, refreshToken, user } =
        await authService.register(input);

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions);
      res.status(201).json({ data: { accessToken, user } });
    },

    async login(req: Request, res: Response) {
      const input: LoginUserInput = res.locals.validated.body;
      const { accessToken, refreshToken, user } =
        await authService.login(input);

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions);
      res.status(200).json({ data: { accessToken, user } });
    },

    async logout(req: Request, res: Response) {
      const refreshToken = req.cookies?.refresh_token;

      if (typeof refreshToken === "string" && refreshToken) {
        await authService.logout(refreshToken);
      }

      res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
      res.sendStatus(204);
    },

    async me(req: Request, res: Response) {
      const userId = res.locals.userId;
      const user = await authService.me(userId);
      res.status(200).json({ data: user });
    },

    async refresh(req: Request, res: Response) {
      const refreshToken = req.cookies?.refresh_token;

      if (typeof refreshToken !== "string" || !refreshToken) {
        throw new AppError(
          "Invalid refresh token",
          401,
          ERROR_CODES.INVALID_REFRESH_TOKEN,
        );
      }

      const { accessToken, refreshTokenNew, user } =
        await authService.refresh(refreshToken);

      res.cookie(REFRESH_COOKIE_NAME, refreshTokenNew, refreshCookieOptions);
      res.status(200).json({
        accessToken,
        user,
      });
    },
  };
};
