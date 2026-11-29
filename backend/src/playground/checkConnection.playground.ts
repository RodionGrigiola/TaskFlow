import { db } from "../db/knex.js";
import { Task } from "../types/task.types.js";

async function checkConnection() {
  try {
    // const res = await db.raw("SELECT current_database(), current_user, NOW()");
    // const res = await db.raw("SELECT 5 * 8 AS result");
    // const res = await db.raw("SELECT current_database() AS database_name;");
    // const res = await db.raw("SELECT NOW() AS server_time;");
    // console.log(res.rows[0]);
    const query = await db("tasks")
      .select("id", "title", "status")
      .where("status", "todo");

    console.log(query);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
}

checkConnection();
