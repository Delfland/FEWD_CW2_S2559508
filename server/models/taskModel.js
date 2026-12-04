import { taskDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";

// ✅ Allowed values (important for validation)
const VALID_STATUS = ["not-started", "underway", "completed"];
const VALID_PRIORITY = ["low", "medium", "high"];

// ✅ CREATE TASK
export const createTask = async (task) => {
  if (!Number.isInteger(task.estimatedHours) || task.estimatedHours <= 0) {
    throw new Error("Estimated hours must be a positive whole number");
  }

  const newTask = {
    _id: uuidv4(),

    userId: task.userId,

    title: task.title || "Untitled Task",
    description: task.description || "",

    module: task.module || "General",

    deadline: task.deadline || null,

    priority: VALID_PRIORITY.includes(task.priority) ? task.priority : "medium",

    status: "not-started",

    createdAt: new Date(),
    updatedAt: new Date(),

    tags: Array.isArray(task.tags) ? task.tags : [],
    estimatedHours: task.estimatedHours,
    timeLogs: [],
    notes: task.notes || "",
  };

  return taskDB.insert(newTask);
};

// ✅ GET TASKS
export const getTasksByUser = (userId, filters = {}) => {
  const query = { userId };

  // ✅ filtering
  if (filters.module) query.module = filters.module;
  if (filters.priority) query.priority = filters.priority;
  if (filters.status) query.status = filters.status;

  return taskDB.find(query);
};

export const getTaskById = (id, userId) => taskDB.findOne({ _id: id, userId });

// ✅ UPDATE TASK
export const updateTask = async (id, userId, update) => {
  const existingTask = await getTaskById(id, userId);
  if (!existingTask) return null;

  const allowedFields = [
    "title",
    "description",
    "module",
    "status",
    "priority",
    "deadline",
    "estimatedHours",
    "tags",
    "timeLogs",
    "notes",
  ];
  const changes = Object.fromEntries(
    Object.entries(update).filter(([field]) => allowedFields.includes(field))
  );

  for (const field of ["title", "description", "module"]) {
    if (changes[field] !== undefined) {
      if (typeof changes[field] !== "string" || !changes[field].trim()) {
        throw new Error(`${field} must not be empty`);
      }
      changes[field] = changes[field].trim();
    }
  }

  if (changes.priority && !VALID_PRIORITY.includes(changes.priority)) {
    throw new Error("Invalid priority value");
  }

  if (changes.status && !VALID_STATUS.includes(changes.status)) {
    throw new Error("Invalid status value");
  }

  if (
    changes.estimatedHours !== undefined &&
    (!Number.isInteger(changes.estimatedHours) || changes.estimatedHours <= 0)
  ) {
    throw new Error("Estimated hours must be a positive whole number");
  }

  if (changes.tags !== undefined && !Array.isArray(changes.tags)) {
    throw new Error("Tags must be an array");
  }

  if (changes.notes !== undefined && typeof changes.notes !== "string") {
    throw new Error("Notes must be a string");
  }

  if (changes.timeLogs !== undefined) {
    if (!Array.isArray(changes.timeLogs)) {
      throw new Error("Time logs must be an array");
    }

    changes.timeLogs = changes.timeLogs.map((timeLog) => {
      if (!timeLog || typeof timeLog !== "object" || Array.isArray(timeLog)) {
        throw new Error("Each time log must include a date and hours");
      }

      const { date, hours } = timeLog;
      const parsedDate =
        typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? new Date(`${date}T00:00:00.000Z`)
          : null;

      if (
        !parsedDate ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
      ) {
        throw new Error("Each time log must have a valid date");
      }

      if (!Number.isInteger(hours) || hours <= 0) {
        throw new Error("Each time log must have a positive whole number of hours");
      }

      return { date, hours };
    });
  }

  if (changes.deadline !== undefined && changes.deadline !== null) {
    const deadline = new Date(changes.deadline);
    if (Number.isNaN(deadline.getTime())) {
      throw new Error("Invalid deadline value");
    }
    changes.deadline = deadline.toISOString().slice(0, 10);
  }

  const updatedAt = new Date();
  const setFields = { ...changes, updatedAt };
  const unsetFields = {};

  if (changes.status === "completed" && existingTask.status !== "completed") {
    setFields.completedAt = updatedAt;
  } else if (
    changes.status &&
    changes.status !== "completed" &&
    existingTask.status === "completed"
  ) {
    unsetFields.completedAt = true;
  }

  const updateQuery = { $set: setFields };
  if (Object.keys(unsetFields).length) updateQuery.$unset = unsetFields;

  const result = await taskDB.update({ _id: id, userId }, updateQuery);

  return result ? getTaskById(id, userId) : null;
};

// ✅ DELETE TASK
export const deleteTask = (id, userId) => taskDB.remove({ _id: id, userId });

// ✅ UPDATE STATUS (more robust)
export const updateStatus = async (id, userId, status) => {
  if (!VALID_STATUS.includes(status)) {
    throw new Error("Invalid status value");
  }

  return updateTask(id, userId, { status });
};
