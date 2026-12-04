import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { loginUser } from "../services/api";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const data = await loginUser(form);

      if (!data.token) {
        throw new Error("The server did not return an authentication token.");
      }

      login(data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Unable to connect to the API. Make sure the server is running on port 3000."
          : err.message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <header className="mb-8 text-center">
        <img
          className="mx-auto mb-3 size-40 object-contain"
          src="/studyquest-shield-smooth.svg"
          alt=""
        />
        <p className="text-2xl font-bold tracking-tight text-deep-indigo">StudyQuest</p>
        <p className="mt-1 text-sm text-slate-500">Turn learning into achievement</p>
      </header>

      <main className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to continue your study journey.</p>

        <form className="mt-8 space-y-5" onSubmit={submit}>
          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              autoComplete="username"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-deep-indigo focus:ring-4 focus:ring-deep-indigo/10"
              placeholder="Your username"
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              autoComplete="current-password"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-deep-indigo focus:ring-4 focus:ring-deep-indigo/10"
              type="password"
              placeholder="Your password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

          <button
            className="w-full rounded-lg bg-deep-indigo px-4 py-3 font-semibold text-white transition hover:bg-bright-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-indigo disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don’t have an account?{" "}
          <button
            className="font-semibold text-deep-indigo hover:text-bright-violet"
            onClick={() => navigate("/register")}
          >
            Create one
          </button>
        </p>
      </main>
    </div>
  );
};

export default Login;
