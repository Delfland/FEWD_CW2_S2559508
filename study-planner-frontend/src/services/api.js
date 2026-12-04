const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export const loginUser = async (credentials) => {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to sign in.");
  }

  return data;
};

export const registerUser = async (credentials) => {
  const res = await fetch(`${BASE_URL}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Registration failed.");
  }

  return data;
};

export const getTasks = async (token) => {
  const res = await fetch(`${BASE_URL}/tasks`, {
    headers: {
      Authorization: token,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load tasks.");
  }

  return data;
};

export const getAchievements = async (token) => {
  const res = await fetch(`${BASE_URL}/users/achievements`, {
    headers: {
      Authorization: token,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load achievements.");
  }

  return data;
};

export const createTask = async (task, token) => {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(task),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to create this task.");
  }

  return data;
};

export const getTask = async (id, token) => {
  const res = await fetch(`${BASE_URL}/tasks/${encodeURIComponent(id)}`, {
    headers: {
      Authorization: token,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load this task.");
  }

  return data;
};

export const updateTask = async (id, updates, token) => {
  const res = await fetch(`${BASE_URL}/tasks/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to update this task.");
  }

  const task = await getTask(id, token);
  return { ...task, unlockedAchievements: data.unlockedAchievements || [] };
};

export const deleteTask = async (id, token) => {
  const res = await fetch(`${BASE_URL}/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      Authorization: token,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to delete this task.");
  }

  return data;
};
