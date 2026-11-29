// app.get("/api/slow", async (req, res) => {
//   await new Promise((resolve) => setTimeout(resolve, 1500));
//   res.json({ message: "Slow response" });
// });

// app.get("/api/error/sync", (req, res) => {
//   throw new Error("Synchronous error occurred!");
// });

// app.get("/api/error/next", (req, res, next) => {
//   next(new Error("Error passed to next()!"));
// });
// 2;

// app.get("/api/error/async", async (req, res, next) => {
//   await new Promise((resolve) => setTimeout(resolve, 500));
//   throw new Error("Asynchronous error occurred!");
// });

// app.get("/api/error/swallowed", async (req, res) => {
//   try {
//     await Promise.reject(new Error("Database operation failed"));
//   } catch (error) {
//     console.log("Caught error:", error);
//   }
// });

// app.get("/api/stream-error", (req, res) => {
//   res.write("Streaming response...\n");

//   throw new Error("Something went wrong!");
// });

// app.get("/api/error/partial", (req, res) => {
//   res.write("First chunk\n");

//   throw new Error("Something failed after response started");
// });

// Middleware

// old patch
// app.patch("/api/tasks/:id", (req, res) => {
//   const taskId = req.params.id;

//   // 1) Task not found
//   const task = tasks.find((t) => t.id === taskId);
//   if (!task) {
//     return res.status(404).json({ error: "Task not found." });
//   }

//   const { title, status } = req.body;
//   const isTitleProvided = title !== undefined;
//   const isStatusProvided = status !== undefined;

//   // 2) Empty request body
//   if (!isTitleProvided && !isStatusProvided) {
//     return res
//       .status(400)
//       .json({ error: "At least one of title or status must be provided." });
//   }

//   let isCorrectTitle = false;
//   if (title) {
//     isCorrectTitle = typeof title === "string" && title.trim().length > 0;
//   }
//   let isCorrectStatus = false;
//   if (status) {
//     isCorrectStatus = ["todo", "doing", "done"].includes(status);
//   }

//   // 3) Update title when status is not provided and title is valid

//   if (isTitleProvided && isCorrectTitle && !isStatusProvided) {
//     task.title = title.trim();
//     return res.status(200).json(task);
//   }

//   // 4) Update status when title is not provided and status is valid

//   if (!isTitleProvided && isStatusProvided && isCorrectStatus) {
//     task.status = status;
//     return res.status(200).json(task);
//   }

//   // 5) Chceck if title and status are provided and valid, or if one of them is invalid

//   if (
//     (isTitleProvided && !isCorrectTitle) ||
//     (isStatusProvided && !isCorrectStatus)
//   ) {
//     return res.status(400).json({ error: "Invalid title or status." });
//   }

//   // 6) Update both title and status when both are provided and valid
//   task.title = title.trim();
//   task.status = status;
//   return res.status(200).json(task);
// });
