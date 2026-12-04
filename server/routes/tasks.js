import express from "express";

import {
  createTask,
  getTasksByUser,
  getTaskById,
  updateTask,
  deleteTask,
  updateStatus,
} from "../models/taskModel.js";

import { authenticate } from "../middleware/auth.js";
import { unlockAchievementsForUser } from "../models/achievementModel.js";

const router = express.Router();

// ✅ CREATE TASK
router.post("/", authenticate, async (req, res) => {
  try {
    const task = await createTask({
      ...req.body,
      userId: req.user.userId,
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ GET USER TASKS
router.get("/", authenticate, async (req, res) => {
  try {
    const tasks = await getTasksByUser(req.user.userId);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ONE USER TASK
router.get("/:id", authenticate, async (req, res) => {
  try {
    const task = await getTaskById(req.params.id, req.user.userId);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ UPDATE TASK
router.put("/:id", authenticate, async (req, res) => {
  try {
    const task = await updateTask(req.params.id, req.user.userId, req.body);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const unlockedAchievements =
      req.body.status === "completed" && task.status === "completed"
        ? await unlockAchievementsForUser(req.user.userId)
        : [];

    res.json({ ...task, unlockedAchievements });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ DELETE TASK
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const deletedCount = await deleteTask(req.params.id, req.user.userId);

    if (!deletedCount) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ CHANGE STATUS

router.patch("/:id/status", authenticate, async (req, res) => {
  try {
    const task = await updateStatus(
      req.params.id,
      req.user.userId,
      req.body.status
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const unlockedAchievements =
      req.body.status === "completed" && task.status === "completed"
        ? await unlockAchievementsForUser(req.user.userId)
        : [];

    res.json({ message: "Status updated", unlockedAchievements });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
