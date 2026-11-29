import type { Request, Response } from "express";
import { AdminService } from "../services/admin.service.js";

export const createAdminController = (adminService: AdminService) => {
  return {
    async getUsers(req: Request, res: Response) {
      const users = await adminService.getAllUsers();
      res.status(200).json(users);
    },

    async getUser(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      const user = await adminService.getUser(id);
      res.status(200).json(user);
    },

    async createUser(req: Request, res: Response) {
      const input = res.locals.validated.body;
      const user = await adminService.createUser(input);
      res.status(201).json(user);
    },

    async updateUser(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      const input = res.locals.validated.body;
      const user = await adminService.updateUser(id, input);
      res.status(200).json(user);
    },

    async ban(req: Request, res: Response) {
      const actorId: string = res.locals.userId;
      const { id: targetId } = res.locals.validated.params;
      const isBanned = await adminService.ban(actorId, targetId);
      res.status(200).json(isBanned);
    },

    async unban(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      const isBanned = await adminService.unban(id);
      res.status(200).json(isBanned);
    },

    async deleteUserById(req: Request, res: Response) {
      const { id } = res.locals.validated.params;
      await adminService.deleteUserById(id);
      res.status(204).send();
    },
  };
};
