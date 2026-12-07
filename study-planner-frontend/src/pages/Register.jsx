import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      const data = await registerUser(form);

      console.log("Registered:", data);

      // Redirect to login after successful registration
      navigate("/");
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <header className="mb-8 text-center">
        <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-deep-indigo text-xl font-bold text-white shadow-lg shadow-deep-indigo/25">
          SQ
        </div>
        <p className="text-2xl font-bold tracking-tight text-slate-900">StudyQuest</p>
        <p className="mt-1 text-sm text-slate-500">Turn learning into achievement</p>
      </header>

      <main className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/70 ring-1 ring-slate-200 sm:p-10">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Start turning your study goals into achievements.</p>

        <form className="mt-8 space-y-5" onSubmit={submit}>
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              autoComplete="name"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-deep-indigo focus:ring-4 focus:ring-deep-indigo/10"
              placeholder="Your name"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-deep-indigo focus:ring-4 focus:ring-deep-indigo/10"
              placeholder="you@example.com"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              autoComplete="new-password"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-deep-indigo focus:ring-4 focus:ring-deep-indigo/10"
              type="password"
              placeholder="Create a password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>

          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

          <button
            className="w-full rounded-lg bg-deep-indigo px-4 py-3 font-semibold text-white transition hover:bg-bright-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-indigo"
            type="submit"
          >
            Create account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <button
            className="font-semibold text-deep-indigo hover:text-bright-violet"
            onClick={() => navigate("/")}
          >
            Sign in
          </button>
        </p>
      </main>
    </div>
  );
};

export default Register;
