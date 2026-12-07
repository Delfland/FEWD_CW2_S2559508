import { taskDB } from "./database.js";
import { UserModel } from "../models/userModel.js";

const seedUser = async () => {
  const credentials = {
    name: "Test User",
    email: "testuser@gcu.ac.uk",
    password: "password123",
  };
  const existingUser =
    (await UserModel.findByEmail(credentials.email)) ||
    (await UserModel.findByUsername("testuser"));

  if (existingUser) {
    const user = await UserModel.update(existingUser._id, credentials);
    console.log("Updated seeded user:", user._id);
    return user;
  }

  const user = await UserModel.create(credentials);
  console.log("Created seeded user:", user._id);
  return user;
};

// Seed tasks linked to the correct user
const seedTasks = async (userId) => {
  // Clear existing tasks to prevent mismatches
  await taskDB.remove({}, { multi: true });

  console.log("Cleared old tasks");

  const tasks = [
    {
      userId,
      title: "Study React hooks",
      description: "Focus on useState and useEffect",
      module: "Front-End Web Development",
      deadline: "2026-06-10",
      priority: "high",
      status: "underway",
      tags: ["react", "hooks"],
      estimatedHours: 5,
      notes: "Need more practice with useEffect",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      userId,
      title: "Write coursework report",
      description: "Explain architecture and state management",
      module: "Web Development",
      deadline: "2026-06-15",
      priority: "medium",
      status: "not-started",
      tags: ["report", "architecture"],
      estimatedHours: 8,
      notes: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      userId,
      title: "Revise REST APIs",
      description: "Endpoints and HTTP methods",
      module: "Software Engineering",
      deadline: "2026-06-08",
      priority: "low",
      status: "completed",
      tags: ["api", "revision"],
      estimatedHours: 3,
      notes: "Completed practice exercises",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await taskDB.insert(tasks);

  console.log(`Seeded ${tasks.length} tasks for user: ${userId}`);
};

// Run seed process
const runSeed = async () => {
  try {
    console.log("Starting seed process...");

    const user = await seedUser();

    await seedTasks(user._id);

    console.log("Seeding complete");
    console.log("----------------------------------");
    console.log("LOGIN DETAILS:");
    console.log("email: testuser@gcu.ac.uk");
    console.log("password: password123");
    console.log("----------------------------------");

    process.exit();
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
};

runSeed();
