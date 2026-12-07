import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import taskRoutes from "./routes/tasks.js";
import userRoutes from "./routes/users.js";
import { removeLegacyActualHours } from "./db/database.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// ROUTES
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// ROOT
app.get("/", (req, res) => {
  res.send("Study Planner API running");
});

const PORT = 3000;

await removeLegacyActualHours();

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
