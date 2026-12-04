import { taskDB, userDB } from "../db/database.js";

const LEVELS = [
  { name: "Emerald", color: "#16A085" },
  { name: "Sapphire", color: "#3977D5" },
  { name: "Amethyst", color: "#8956C8" },
];

const ACHIEVEMENTS = [
  {
    id: "task-master",
    name: "Task Master",
    icon: "clipboard-check",
    thresholds: [5, 10, 20],
    description: (count) => `marking ${count} tasks as completed`,
    progress: (tasks) => tasks.filter((task) => task.status === "completed").length,
    reached: (progress, threshold) => progress >= threshold,
  },
  {
    id: "overachiever",
    name: "Overachiever",
    icon: "trophy",
    thresholds: [1, 5, 10],
    description: (count) =>
      `logging more study hours than estimated on ${count} task${count === 1 ? "" : "s"}`,
    progress: (tasks) =>
      tasks.filter((task) => getTotalHours(task) > Number(task.estimatedHours || 0))
        .length,
    reached: (progress, threshold) => progress >= threshold,
  },
  {
    id: "quick-draw",
    name: "Quick draw",
    icon: "jet-fighter-up",
    thresholds: [1, 5, 10],
    description: (count) =>
      `completing ${count} task${count === 1 ? "" : "s"} less than 24 hours after creation`,
    progress: (tasks) =>
      tasks.filter((task) => {
        const createdAt = new Date(task.createdAt).getTime();
        const completedAt = new Date(task.completedAt || task.updatedAt).getTime();
        const elapsed = completedAt - createdAt;
        return (
          task.status === "completed" &&
          Number.isFinite(createdAt) &&
          Number.isFinite(completedAt) &&
          elapsed >= 0 &&
          elapsed < 24 * 60 * 60 * 1000
        );
      }).length,
    reached: (progress, threshold) => progress >= threshold,
  },
  {
    id: "bookworm",
    name: "Bookworm",
    icon: "worm",
    thresholds: [10, 15, 20],
    description: (hours) => `logging over ${hours} hours on a task`,
    progress: (tasks) => Math.max(0, ...tasks.map(getTotalHours)),
    reached: (progress, threshold) => progress > threshold,
  },
  {
    id: "supercharged",
    name: "Supercharged",
    icon: "bolt",
    thresholds: [3, 5, 10],
    description: (count) => `completing ${count} tasks in 1 day`,
    progress: (tasks) => {
      const tasksPerDay = new Map();
      tasks
        .filter((task) => task.status === "completed")
        .forEach((task) => {
          const date = new Date(task.completedAt || task.updatedAt);
          if (Number.isNaN(date.getTime())) return;
          const day = date.toISOString().slice(0, 10);
          tasksPerDay.set(day, (tasksPerDay.get(day) || 0) + 1);
        });
      return Math.max(0, ...tasksPerDay.values());
    },
    reached: (progress, threshold) => progress >= threshold,
  },
];

const getTotalHours = (task) =>
  Array.isArray(task.timeLogs)
    ? task.timeLogs.reduce((total, log) => total + Number(log.hours || 0), 0)
    : 0;

export const getAchievementsForUser = async (userId) => {
  const user = await userDB.findOne({ _id: userId });
  return Array.isArray(user?.achievements) ? user.achievements : [];
};

export const unlockAchievementsForUser = async (userId) => {
  const [tasks, user] = await Promise.all([
    taskDB.find({ userId }),
    userDB.findOne({ _id: userId }),
  ]);
  if (!user) throw new Error("User not found");

  const existing = Array.isArray(user.achievements) ? user.achievements : [];
  const unlockedIds = new Set(existing.map((achievement) => achievement.id));
  const unlockedAt = new Date();
  const newlyUnlocked = [];

  for (const achievement of ACHIEVEMENTS) {
    const progress = achievement.progress(tasks);
    achievement.thresholds.forEach((threshold, index) => {
      const level = LEVELS[index];
      const id = `${achievement.id}-${level.name.toLowerCase()}`;
      if (
        unlockedIds.has(id) ||
        !achievement.reached(progress, threshold, tasks)
      ) {
        return;
      }

      newlyUnlocked.push({
        id,
        name: achievement.name,
        icon: achievement.icon,
        level: level.name,
        color: level.color,
        description: achievement.description(threshold),
        unlockedAt,
      });
    });
  }

  if (newlyUnlocked.length) {
    await userDB.update(
      { _id: userId },
      { $addToSet: { achievements: { $each: newlyUnlocked } } }
    );
  }

  return newlyUnlocked;
};
