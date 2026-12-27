import { z } from "zod";

const taskStatusSchema = z.enum(["todo", "doing", "done"]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).optional(),
    status: taskStatusSchema.optional(),
    description: z.string().trim().optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.status !== undefined ||
      data.description !== undefined,
    {
      message: "At least one field must be provided",
    },
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

// export const taskParamsSchema = z.object({
//   id: z.string().min(1),
// });

export const taskIdParamsSchema = z.object({
  id: z.uuid(),
});
