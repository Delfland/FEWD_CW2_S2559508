import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { getCurrentUser, logoutUser } from "../services/api";

const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleUnauthorized = () => setIsAuthenticated(false);
    window.addEventListener("auth:required", handleUnauthorized);

    getCurrentUser()
      .then((user) => setIsAuthenticated(Boolean(user)))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsLoading(false));

    return () => {
      window.removeEventListener("auth:required", handleUnauthorized);
    };
  }, []);

  const login = () => {
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await logoutUser();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
