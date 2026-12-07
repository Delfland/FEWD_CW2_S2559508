import express from "express";

import {
  createTask,
  getTasksByUser,
  getTaskById,
  updateTask,
  deleteTask,
  updateStatus,
} from "../models/taskModel.js";

import { requireAuth } from "../middleware/auth.js";
import { unlockAchievementsForUser } from "../models/achievementModel.js";

const router = express.Router();

// CREATE TASK
router.post("/", requireAuth, async (req, res) => {
  try {
    const task = await createTask({
      ...req.body,
      userId: req.user._id,
    });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET USER TASKS
router.get("/", requireAuth, async (req, res) => {
  try {
    const tasks = await getTasksByUser(req.user._id);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ONE USER TASK
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const task = await getTaskById(req.params.id, req.user._id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE TASK
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const task = await updateTask(req.params.id, req.user._id, req.body);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const unlockedAchievements =
      req.body.status === "completed" && task.status === "completed"
        ? await unlockAchievementsForUser(req.user._id)
        : [];

    res.json({ ...task, unlockedAchievements });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE TASK
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deletedCount = await deleteTask(req.params.id, req.user._id);

    if (!deletedCount) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CHANGE STATUS

router.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const task = await updateStatus(
      req.params.id,
      req.user._id,
      req.body.status
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const unlockedAchievements =
      req.body.status === "completed" && task.status === "completed"
        ? await unlockAchievementsForUser(req.user._id)
        : [];

    res.json({ message: "Status updated", unlockedAchievements });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
