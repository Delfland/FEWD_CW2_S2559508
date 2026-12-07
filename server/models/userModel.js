import bcrypt from "bcrypt";
import { userDB } from "../db/database.js";
import { v4 as uuidv4 } from "uuid";

const HASH_ROUNDS = 10;

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const stripSensitiveFields = (user) => {
  if (!user) return null;
  const { passwordHash, password, ...safeUser } = user;
  return safeUser;
};

const validateUserPayload = (payload, { partial = false } = {}) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("User payload must be an object");
  }

  const allowedFields = new Set(["name", "email", "password"]);
  for (const field of Object.keys(payload)) {
    if (!allowedFields.has(field)) {
      throw new Error(`Unsupported user field: ${field}`);
    }
  }

  const requiredFields = ["name", "email", "password"];
  if (!partial) {
    for (const field of requiredFields) {
      if (payload[field] === undefined) {
        throw new Error(`Missing required field: ${field}`);
      }
    }
  }

  const user = {
    ...payload,
  };

  if (user.name !== undefined) {
    if (!isNonEmptyString(user.name)) {
      throw new Error("name is required and cannot be empty");
    }
    user.name = user.name.trim();
  }

  if (user.email !== undefined) {
    const email = normalizeEmail(user.email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("email must be a valid email address");
    }
    user.email = email;
  }

  if (user.password !== undefined && !isNonEmptyString(user.password)) {
    throw new Error("password is required and cannot be empty");
  }

  return user;
};

export const UserModel = {
  async create(user) {
    try {
      const now = new Date().toISOString();
      const validated = validateUserPayload(user);
      const record = {
        ...validated,
        _id: uuidv4(),
        email: normalizeEmail(validated.email),
        createdAt: now,
      };

      if (await userDB.findOne({ email: record.email })) {
        throw new Error("An account with this email already exists");
      }

      record.passwordHash = await bcrypt.hash(record.password, HASH_ROUNDS);
      delete record.password;

      const inserted = await userDB.insert(record);
      return stripSensitiveFields(inserted);
    } catch (err) {
      throw new Error(`UserModel.create failed: ${err.message}`);
    }
  },

  async findById(id) {
    try {
      if (!isNonEmptyString(id)) {
        throw new Error("Invalid id");
      }
      return await userDB.findOne({ _id: id });
    } catch (err) {
      throw new Error(`UserModel.findById failed: ${err.message}`);
    }
  },

  async findByEmail(email) {
    try {
      const normalizedEmail = normalizeEmail(email);
      if (!isNonEmptyString(normalizedEmail)) {
        throw new Error("Invalid email");
      }
      return await userDB.findOne({ email: normalizedEmail });
    } catch (err) {
      throw new Error(`UserModel.findByEmail failed: ${err.message}`);
    }
  },

  async findByUsername(username) {
    try {
      if (!isNonEmptyString(username)) {
        throw new Error("Invalid username");
      }
      return await userDB.findOne({ username: username.trim() });
    } catch (err) {
      throw new Error(`UserModel.findByUsername failed: ${err.message}`);
    }
  },

  async list(filter = {}) {
    try {
      if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
        throw new Error("Filter must be an object");
      }
      return await userDB.find(filter);
    } catch (err) {
      throw new Error(`UserModel.list failed: ${err.message}`);
    }
  },

  async update(id, patch) {
    try {
      if (!isNonEmptyString(id)) {
        throw new Error("Invalid id");
      }

      const validatedPatch = validateUserPayload(patch, { partial: true });
      const updateDoc = {
        ...validatedPatch,
        updatedAt: new Date().toISOString(),
      };

      if (updateDoc.email !== undefined) {
        updateDoc.email = normalizeEmail(updateDoc.email);
        const existing = await userDB.findOne({ email: updateDoc.email });
        if (existing && existing._id !== id) {
          throw new Error("An account with this email already exists");
        }
      }

      if (updateDoc.password !== undefined) {
        updateDoc.passwordHash = await bcrypt.hash(updateDoc.password, HASH_ROUNDS);
      }

      delete updateDoc.password;

      await userDB.update({ _id: id }, { $set: updateDoc });
      const updated = await this.findById(id);
      return stripSensitiveFields(updated);
    } catch (err) {
      throw new Error(`UserModel.update failed: ${err.message}`);
    }
  },

  async delete(id) {
    try {
      if (!isNonEmptyString(id)) {
        throw new Error("Invalid id");
      }

      const deletedCount = await userDB.remove({ _id: id }, {});
      return deletedCount > 0;
    } catch (err) {
      throw new Error(`UserModel.delete failed: ${err.message}`);
    }
  },

  async verifyPassword(user, password) {
    try {
      const storedHash = user?.passwordHash || user?.password;
      if (!storedHash || !isNonEmptyString(password)) {
        return false;
      }
      const isValid = await bcrypt.compare(password, storedHash);
      if (isValid && !user.passwordHash && user._id) {
        await userDB.update(
          { _id: user._id },
          {
            $set: { passwordHash: storedHash },
            $unset: { password: true },
          }
        );
      }
      return isValid;
    } catch (err) {
      throw new Error(`UserModel.verifyPassword failed: ${err.message}`);
    }
  },

  sanitize(user) {
    return stripSensitiveFields(user);
  },
};
