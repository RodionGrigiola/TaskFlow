import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/errorCodes.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validation/task.schemas.js";
import { TaskRepository } from "../repositories/task.repository.js";
import type { TaskRow } from "../types/task.types.js";

export class TaskService {
  constructor(private readonly taskRepository: TaskRepository) {}

  getAllTasks(): Promise<TaskRow[]> {
    return this.taskRepository.findAll();
  }

  createTask(input: CreateTaskInput): Promise<TaskRow> {
    return this.taskRepository.create(input);
  }

  async updateTask(taskId: string, input: UpdateTaskInput): Promise<TaskRow> {
    const taskRow = await this.taskRepository.udpdate(taskId, input);
    if (!taskRow) {
      throw new AppError("Task not found.", 404, ERROR_CODES.TASK_NOT_FOUND);
    }

    return taskRow;
  }

  async getTaskById(taskId: string): Promise<TaskRow> {
    const taskRow = await this.taskRepository.findById(taskId);
    if (!taskRow) {
      throw new AppError("Task not found.", 404, ERROR_CODES.TASK_NOT_FOUND);
    }

    return taskRow;
  }

  async deleteTaskById(taskId: string): Promise<void> {
    const deleted = await this.taskRepository.delete(taskId);
    if (!deleted) {
      throw new AppError("Task not found.", 404, ERROR_CODES.TASK_NOT_FOUND);
    }
  }
}
