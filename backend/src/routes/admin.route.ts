import { Router } from "express";
import type { RequestHandler } from "express";
import { validate } from "../middleware/validate.js";
import {
  updateUserSchema,
  userParamsSchema,
} from "../validation/user.schemas.js";
import { AdminService } from "../services/admin.service.js";
import { createAdminController } from "../controllers/admin.controller.js";
import { createUserByAdminSchema } from "../validation/admin.schemas.js";

export const createAdminRouter = (
  adminService: AdminService,
  authMiddleware: RequestHandler,
) => {
  const router = Router();
  const adminController = createAdminController(adminService);

  // router.use(authMiddleware)
  // router.use(requireRole('admin'))

  router.get("/users", authMiddleware, adminController.getUsers);
  router.get(
    "/users/:id",
    validate(userParamsSchema, "params"),
    authMiddleware,
    adminController.getUser,
  );

  router.post(
    "/users",
    authMiddleware,
    validate(createUserByAdminSchema, "body"),
    adminController.createUser,
  );

  router.patch(
    "/users/:id",
    authMiddleware,
    validate(userParamsSchema, "params"),
    validate(updateUserSchema, "body"),
    adminController.updateUser,
  );

  router.patch(
    "/users/:id/ban",
    authMiddleware,
    validate(userParamsSchema, "params"),
    adminController.ban,
  );

  router.patch(
    "/users/:id/unban",
    authMiddleware,
    validate(userParamsSchema, "params"),
    adminController.unban,
  );

  router.delete(
    "/users/:id",
    authMiddleware,
    validate(userParamsSchema, "params"),
    adminController.deleteUserById,
  );

  return router;
};
