import type { Knex } from "knex";
import type { TaskRow } from "../types/task.types.js";
import {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validation/task.schemas.js";

export class TaskRepository {
  constructor(private readonly db: Knex) {}

  async findAll(): Promise<TaskRow[]> {
    return await this.db<TaskRow>("tasks").select("*");
  }

  async findById(id: string): Promise<TaskRow | undefined> {
    return await this.db<TaskRow>("tasks").where({ id }).first();
  }

  async create(input: CreateTaskInput): Promise<TaskRow> {
    const [task] = await this.db<TaskRow>("tasks").insert(input).returning("*");
    if (!task) {
      throw new Error("Database did not return the created task");
    }
    return task;
  }

  async udpdate(
    id: string,
    input: UpdateTaskInput,
  ): Promise<TaskRow | undefined> {
    const [task] = await this.db<TaskRow>("tasks")
      .where({ id })
      .update({ ...input, updated_at: this.db.fn.now() })
      .returning("*");

    return task;
  }

  async delete(id: string): Promise<boolean> {
    const deletedCount = await this.db<TaskRow>("tasks").where({ id }).delete();
    return deletedCount > 0;
  }
}
