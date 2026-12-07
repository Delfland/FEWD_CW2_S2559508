import { useContext, useState } from "react";
import { AuthContext } from "../context/authContext";

const LogoutButton = () => {
  const { logout } = useContext(AuthContext);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setError("");

    try {
      await logout();
    } catch (err) {
      setError(err.message);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isLoggingOut}
        onClick={handleLogout}
        type="button"
      >
        {isLoggingOut ? "Logging out..." : "Log out"}
      </button>
      {error && (
        <p className="text-right text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default LogoutButton;
