const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const fetchAuthenticated = async (url, options = {}) => {
  const res = await fetch(url, { ...options, credentials: "include" });
  if (res.status === 401) {
    window.dispatchEvent(new Event("auth:required"));
  }
  return res;
};

export const loginUser = async (credentials) => {
  const res = await fetch(`${BASE_URL}/users/login`, {
    method: "POST",
    credentials: "include",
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
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Registration failed.");
  }

  return data;
};

export const getCurrentUser = async () => {
  const res = await fetchAuthenticated(`${BASE_URL}/users/me`);

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to restore your session.");
  }

  return data.user;
};

export const logoutUser = async () => {
  const res = await fetch(`${BASE_URL}/users/logout`, {
    method: "POST",
    credentials: "include",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to sign out.");
  }

  return data;
};

export const getTasks = async () => {
  const res = await fetchAuthenticated(`${BASE_URL}/tasks`);

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load tasks.");
  }

  return data;
};

export const getAchievements = async () => {
  const res = await fetchAuthenticated(`${BASE_URL}/users/achievements`);

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load achievements.");
  }

  return data;
};

export const createTask = async (task) => {
  const res = await fetchAuthenticated(`${BASE_URL}/tasks`, {
    method: "POST",
    headers: {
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

export const getTask = async (id) => {
  const res = await fetchAuthenticated(
    `${BASE_URL}/tasks/${encodeURIComponent(id)}`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to load this task.");
  }

  return data;
};

export const updateTask = async (id, updates) => {
  const res = await fetchAuthenticated(
    `${BASE_URL}/tasks/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to update this task.");
  }

  const task = await getTask(id);
  return { ...task, unlockedAchievements: data.unlockedAchievements || [] };
};

export const deleteTask = async (id) => {
  const res = await fetchAuthenticated(
    `${BASE_URL}/tasks/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Unable to delete this task.");
  }

  return data;
};
