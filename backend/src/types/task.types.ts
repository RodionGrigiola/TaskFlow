export type TaskStatus = "todo" | "doing" | "done";

export interface Task {
  title: string;
  status: TaskStatus;
  description: string;
}

export interface TaskRow extends Task {
  id: string;
  created_at: Date;
  updated_at: Date;
}
