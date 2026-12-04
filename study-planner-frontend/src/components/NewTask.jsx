import { useState } from "react";
import CategoryTagInput from "./CategoryTagInput";
import ModuleInput from "./ModuleInput";

const initialForm = {
  title: "",
  description: "",
  module: "General",
  deadline: "",
  priority: "medium",
  estimatedHours: "0",
  tags: [],
};

const NewTask = ({ existingModules, existingTags, onCancel, onCreateTask }) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const today = new Date();
  const minimumDeadline = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const updateForm = (field) => (event) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      await onCreateTask({
        ...form,
        module: form.module.trim() || "General",
        deadline: form.deadline || null,
        estimatedHours: Number(form.estimatedHours),
        tags: form.tags,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-5"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-semibold text-slate-900">Create a new task</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Task title
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            onChange={updateForm("title")}
            required
            value={form.title}
          />
        </label>

        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Description
          <textarea
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            onChange={updateForm("description")}
            required
            rows="3"
            value={form.description}
          />
        </label>

        <ModuleInput
          existingModules={existingModules}
          onChange={(module) =>
            setForm((currentForm) => ({ ...currentForm, module }))
          }
          value={form.module}
        />

        <label className="text-sm font-medium text-slate-700">
          Deadline
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            min={minimumDeadline}
            onChange={updateForm("deadline")}
            required
            type="date"
            value={form.deadline}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Priority
          <select
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            onChange={updateForm("priority")}
            required
            value={form.priority}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="text-sm font-medium text-slate-700">
          Estimated study time (hours)
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            min="1"
            onChange={updateForm("estimatedHours")}
            required
            step="1"
            type="number"
            value={form.estimatedHours}
          />
        </label>

        <CategoryTagInput
          existingTags={existingTags}
          onChange={(tags) =>
            setForm((currentForm) => ({ ...currentForm, tags }))
          }
          tags={form.tags}
        />
      </div>

      {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

      <div className="mt-5 flex justify-end gap-3">
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          disabled={isSaving}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button
          className="rounded-lg bg-deep-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-bright-violet disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSaving}
          type="submit"
        >
          {isSaving ? "Creating..." : "Create task"}
        </button>
      </div>
    </form>
  );
};

export default NewTask;
