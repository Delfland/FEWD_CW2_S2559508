import jwt from "jsonwebtoken";
import { loadEnv } from "../loadEnv.js";
import { UserModel } from "../models/userModel.js";

loadEnv();

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const AUTH_COOKIE_NAME = "authToken";

const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, password, ...safeUser } = user;
  return safeUser;
};

const getTokenFromRequest = (req) => {
  const authHeader = req.get("authorization");
  if (authHeader) {
    const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
    if (bearerMatch) return bearerMatch[1].trim();
    if (!authHeader.includes(" ")) return authHeader;
  }

  return req.cookies?.[AUTH_COOKIE_NAME] || null;
};

const loadUserFromRequest = async (req, res) => {
  const token = getTokenFromRequest(req);
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, ACCESS_TOKEN_SECRET);
  } catch {
    res.clearCookie(AUTH_COOKIE_NAME);
    return null;
  }

  const userId = payload.sub || payload.userId || payload.id;
  if (!userId) return null;

  return sanitizeUser(await UserModel.findById(userId));
};

const setRequestUser = (req, res, user) => {
  req.user = user;
  res.locals.user = user;
  res.locals.isAdmin = user?.role === "admin";
};

export const createAuthToken = (user) =>
  jwt.sign(
    {
      sub: user._id,
      email: user.email,
      name: user.name,
    },
    ACCESS_TOKEN_SECRET,
    { expiresIn: "7d" }
  );

export const attachAuthUser = async (req, res, next) => {
  try {
    const user = await loadUserFromRequest(req, res);
    setRequestUser(req, res, user);
    return next();
  } catch (err) {
    return next(err);
  }
};

export const requireAuth = async (req, res, next) => {
  try {
    const user = await loadUserFromRequest(req, res);
    setRequestUser(req, res, user);
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    return next();
  } catch (err) {
    return next(err);
  }
};

export const requireAdmin = async (req, res, next) => {
  try {
    const user = await loadUserFromRequest(req, res);
    setRequestUser(req, res, user);
    if (user?.role !== "admin") {
      return res.status(user ? 403 : 401).json({
        error: user ? "Admin access is required" : "Authentication required",
      });
    }
    return next();
  } catch (err) {
    return next(err);
  }
};

export const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE_NAME);
};

export const authenticate = requireAuth;
export const attachDemoUser = attachAuthUser;
