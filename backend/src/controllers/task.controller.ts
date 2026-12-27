import type { Request, Response } from "express";
import { TaskService } from "../services/task.service.js";

export const createTaskController = (taskService: TaskService) => {
  return {
    async getTasks(req: Request, res: Response) {
      const tasks = await taskService.getAllTasks();
      res.status(200).json(tasks);
    },

    async createTask(req: Request, res: Response) {
      const input = res.locals.validated.body;
      const task = await taskService.createTask(input);
      res.status(201).json(task);
    },

    async updateTask(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      const input = res.locals.validated.body;
      const task = await taskService.updateTask(id, input);
      res.status(200).json(task);
    },

    async getTask(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      console.log("id", id);
      const task = await taskService.getTaskById(id);
      res.status(200).json(task);
    },

    async deleteTask(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      await taskService.deleteTaskById(id);
      res.status(204).send();
    },
  };
};
