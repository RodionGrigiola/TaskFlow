import { Router } from "express";
import type { RequestHandler } from "express";
import { apiKeyGuard } from "../middleware/apiKeyGuard.js";
import { createTaskController } from "../controllers/task.controller.js";
import type { TaskService } from "../services/task.service.js";
import { validate } from "../middleware/validate.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskParamsSchema,
} from "../validation/task.schemas.js";

export const createTaskRouter = (
  taskService: TaskService,
  authMiddleware: RequestHandler,
) => {
  const router = Router();
  const taskController = createTaskController(taskService);

  // router.use(authMiddleware)

  router.get("/", taskController.getTasks);
  router.get(
    "/:id",
    validate(taskParamsSchema, "params"),
    taskController.getTask,
  );

  router.post(
    "/",
    apiKeyGuard,
    validate(createTaskSchema, "body"),
    taskController.createTask,
  );

  router.patch(
    "/:id",
    apiKeyGuard,
    validate(taskParamsSchema, "params"),
    validate(updateTaskSchema, "body"),
    taskController.updateTask,
  );

  router.delete(
    "/:id",
    apiKeyGuard,
    validate(taskParamsSchema, "params"),
    taskController.deleteTask,
  );

  return router;
};
