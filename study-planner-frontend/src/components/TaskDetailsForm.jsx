import CategoryTagInput from "./CategoryTagInput";
import ModuleInput from "./ModuleInput";

const TaskDetailsForm = ({
  draft,
  error,
  existingModules,
  existingTags,
  isSaving,
  onCancel,
  onChange,
  onSubmit,
  tagLoadError,
}) => {
  const today = new Date();
  const minimumDeadline = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  return (
  <form className="py-5" onSubmit={onSubmit}>
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Task title
        <input
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          onChange={(event) => onChange("title", event.target.value)}
          required
          value={draft.title}
        />
      </label>

      <label className="text-sm font-medium text-slate-700 sm:col-span-2">
        Description
        <textarea
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          onChange={(event) => onChange("description", event.target.value)}
          required
          rows="3"
          value={draft.description}
        />
      </label>

      <ModuleInput
        existingModules={existingModules}
        onChange={(module) => onChange("module", module)}
        value={draft.module}
      />

      <label className="text-sm font-medium text-slate-700">
        Status
        <select
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          onChange={(event) => onChange("status", event.target.value)}
          required
          value={draft.status}
        >
          <option value="not-started">Not started</option>
          <option value="underway">Underway</option>
          <option value="completed">Completed</option>
        </select>
      </label>

      <label className="text-sm font-medium text-slate-700">
        Priority
        <select
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          onChange={(event) => onChange("priority", event.target.value)}
          required
          value={draft.priority}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>

      <label className="text-sm font-medium text-slate-700">
        Deadline
        <input
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          min={minimumDeadline}
          onChange={(event) => onChange("deadline", event.target.value)}
          required
          type="date"
          value={draft.deadline}
        />
      </label>

      <label className="text-sm font-medium text-slate-700">
        Estimated study time (hours)
        <input
          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          min="1"
          onChange={(event) => onChange("estimatedHours", event.target.value)}
          required
          step="1"
          type="number"
          value={draft.estimatedHours}
        />
      </label>

      <CategoryTagInput
        existingTags={existingTags}
        onChange={(tags) => onChange("tags", tags)}
        tagLoadError={tagLoadError}
        tags={draft.tags}
      />
    </div>

    {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

    <div className="mt-6 flex justify-end gap-3">
      <button
        className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </div>
  </form>
  );
};

export default TaskDetailsForm;
