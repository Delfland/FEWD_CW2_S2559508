import { useState } from "react";

const statusOptions = [
  { value: "not-started", label: "Not started" },
  { value: "underway", label: "Underway" },
  { value: "completed", label: "Completed" },
];

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const emptyFilters = {
  module: "",
  category: "",
  status: "",
  priority: "",
  search: "",
  deadline: "",
};

const Filters = ({ tasks, filters, onChange }) => {
  const [draftFilters, setDraftFilters] = useState(filters);
  const modules = [...new Set(
    tasks
      .map((task) => task.module)
      .filter((module) => typeof module === "string" && module.trim())
      .map((module) => module.trim())
  )].sort((a, b) => a.localeCompare(b));
  const categories = [...new Set(
    tasks
      .flatMap((task) => (Array.isArray(task.tags) ? task.tags : []))
      .filter((tag) => typeof tag === "string" && tag.trim())
      .map((tag) => tag.trim())
  )].sort((a, b) => a.localeCompare(b));

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setDraftFilters((currentFilters) => ({ ...currentFilters, [name]: value }));
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onChange(draftFilters);
      }}
    >
      <section
        aria-label="Task filters"
        className="mb-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Module
            <select
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="module"
              onChange={updateFilter}
              value={draftFilters.module}
            >
              <option value="">All modules</option>
              {modules.map((module) => (
                <option key={module} value={module}>{module}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Category
            <select
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="category"
              onChange={updateFilter}
              value={draftFilters.category}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Completion status
            <select
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="status"
              onChange={updateFilter}
              value={draftFilters.status}
            >
              <option value="">All statuses</option>
              {statusOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Priority
            <select
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="priority"
              onChange={updateFilter}
              value={draftFilters.priority}
            >
              <option value="">All priorities</option>
              {priorityOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Keyword search
            <input
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="search"
              onChange={updateFilter}
              placeholder="Search tasks..."
              type="search"
              value={draftFilters.search}
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Deadline
            <input
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              name="deadline"
              onChange={updateFilter}
              type="date"
              value={draftFilters.deadline}
            />
          </label>
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            onClick={() => {
              setDraftFilters(emptyFilters);
              onChange(emptyFilters);
            }}
            type="button"
          >
            Clear filters
          </button>
          <button
            className="rounded-lg bg-deep-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-bright-violet"
            type="submit"
          >
            Apply
          </button>
        </div>
      </section>
    </form>
  );
};

export default Filters;
