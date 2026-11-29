import { z } from "zod";

export const createUserByAdminSchema = z.object({
  username: z.string().trim().min(3),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(6),
});

export type createUserByAdminSchema = z.infer<typeof createUserByAdminSchema>;
