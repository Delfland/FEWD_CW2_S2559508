import express from "express";
import { UserModel } from "../models/userModel.js";
import {
  clearAuthCookie,
  createAuthToken,
  attachAuthUser,
  requireAuth,
  setAuthCookie,
} from "../middleware/auth.js";
import { getAchievementsForUser } from "../models/achievementModel.js";

const router = express.Router();

router.get("/achievements", requireAuth, async (req, res) => {
  try {
    const achievements = await getAchievementsForUser(req.user._id);
    return res.json(achievements);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/me", attachAuthUser, (req, res) => {
  return res.json({ user: UserModel.sanitize(req.user) });
});

router.post("/logout", (req, res) => {
  clearAuthCookie(res);
  return res.json({ authenticated: false });
});

router.post("/register", async (req, res) => {
  try {
    const user = await UserModel.create({
      name: req.body?.name,
      email: req.body?.email,
      password: req.body?.password,
    });
    return res.status(201).json(user);
  } catch (err) {
    const status = err.message.includes("already exists") ? 409 : 400;
    return res.status(status).json({ error: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const identifier = req.body?.email || req.body?.username;
    if (typeof identifier !== "string" || !identifier.trim()) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = identifier.includes("@")
      ? await UserModel.findByEmail(identifier)
      : await UserModel.findByUsername(identifier);

    if (!user || !(await UserModel.verifyPassword(user, req.body?.password))) {
      return res.status(401).json({ error: "Invalid login" });
    }

    const token = createAuthToken(user);
    setAuthCookie(res, token);
    return res.json({ user: UserModel.sanitize(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
