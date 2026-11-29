import express from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { createTaskRouter } from "./routes/task.route.js";
import { TaskService } from "./services/task.service.js";
import { TaskRepository } from "./repositories/task.repository.js";
import { db } from "./db/knex.js";
import { UserRepository } from "./repositories/user.repository.js";
import { AuthService } from "./services/auth.service.js";
import { createAuthRouter } from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import { RefreshTokenRepository } from "./repositories/refreshToken.repository.js";
import { AdminService } from "./services/admin.service.js";
import { createAdminRouter } from "./routes/admin.route.js";
import { createAuthMiddleware } from "./middleware/authMiddleware.js";

export const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(cookieParser());

const taskRepository = new TaskRepository(db);
const userRepository = new UserRepository(db);
const refreshTokenRepository = new RefreshTokenRepository(db);

const taskService = new TaskService(taskRepository);
const authService = new AuthService(userRepository, refreshTokenRepository, db);
const adminService = new AdminService(
  userRepository,
  refreshTokenRepository,
  db,
);

const authMiddleware = createAuthMiddleware(userRepository);

const taskRouter = createTaskRouter(taskService, authMiddleware);
const authRouter = createAuthRouter(authService, authMiddleware);
const adminRouter = createAdminRouter(adminService, authMiddleware);

app.use("/api/tasks", taskRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);

app.use(errorHandler);
