import { ERROR_CODES } from "../errors/errorCodes.js";
import { updateTaskSchema } from "../validation/task.schemas.js";

const testCases = [
  { status: "done" },
  { title: "    " },
  { status: "cancelled" },
  {},
  { title: "   Learn Zod   " },
  { status: "invalid" },
  { description: "" },
  { title: "New title" },
];

for (const input of testCases) {
  const result = updateTaskSchema.safeParse(input);

  //   console.log("\nINPUT:", input);
  //   console.log("SUCCESS:", result.success);

  if (result.success) {
    // console.log("DATA:", result.data);
  } else {
    // console.log("ISSUES:", result.error.issues);
    const errObjectZod = {
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Request Validation Failed",
        issues: result.error.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      },
    };
    console.log(errObjectZod.error);
  }
}
