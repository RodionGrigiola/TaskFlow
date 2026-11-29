import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { AuthService } from "../services/auth.service.js";
import { createAuthController } from "../controllers/auth.controller.js";
import {
  createUserSchema,
  loginUserSchema,
} from "../validation/user.schemas.js";
import type { RequestHandler } from "express";

export const createAuthRouter = (
  authService: AuthService,
  authMiddleware: RequestHandler,
) => {
  const router = Router();
  const authController = createAuthController(authService);

  router.post(
    "/register",
    validate(createUserSchema, "body"),
    authController.register,
  );

  router.post(
    "/login",
    validate(loginUserSchema, "body"),
    authController.login,
  );

  router.post("/logout", authController.logout);
  router.get("/me", authMiddleware, authController.me);
  router.post("/refresh", authController.refresh);

  return router;
};
