import { z } from "zod";

export const createUserSchema = z
  .object({
    username: z.string().trim().min(3),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(6),
    password_repeat: z.string(),
  })
  .refine((data) => data.password === data.password_repeat, {
    message: "Passwords don't match!",
    path: ["password_repeat"],
  });

export const updateUserSchema = z.object({
  username: z.string().trim().min(1).max(20),
});

export const loginUserSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(6),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;

export const userParamsSchema = z.object({
  id: z.uuid(),
});
