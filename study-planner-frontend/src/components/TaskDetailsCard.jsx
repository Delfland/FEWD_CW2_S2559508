import TaskDetailField from "./TaskDetailField";

const formatDate = (value) => {
  if (!value) return "Not set";

  const dateValue =
    typeof value === "object" ? value.$$date ?? value.$date ?? value : value;
  const date = new Date(dateValue);

  return Number.isNaN(date.getTime())
    ? String(dateValue)
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
};

const formatLabel = (value) =>
  value
    ? value
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    : "Not set";

const TaskDetailsCard = ({ task, isEditing, onEdit, children }) => (
  <section className="rounded-2xl bg-white px-6 shadow-sm ring-1 ring-slate-200">
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4">
      <h2 className="font-semibold text-slate-900">Task details</h2>
      {!isEditing && (
        <button
          className="text-sm font-semibold text-deep-indigo hover:text-bright-violet"
          onClick={onEdit}
          type="button"
        >
          Edit details
        </button>
      )}
    </div>

    {isEditing ? (
      children
    ) : (
      <dl className="divide-y divide-slate-100 sm:grid sm:grid-cols-2 sm:gap-x-8">
        <TaskDetailField label="Status">{formatLabel(task.status)}</TaskDetailField>
        <TaskDetailField label="Priority">{formatLabel(task.priority)}</TaskDetailField>
        <TaskDetailField label="Deadline">{formatDate(task.deadline)}</TaskDetailField>
        <TaskDetailField label="Estimated study time">
          {task.estimatedHours ?? 0} hours
        </TaskDetailField>
        <TaskDetailField label="Tags">
          {task.tags?.length ? (
            <ul aria-label="Task categories" className="flex flex-wrap gap-2">
              {task.tags.map((tag, index) => (
                <li
                  className="rounded-full bg-bright-violet/10 px-3 py-1 text-sm font-medium text-bright-violet"
                  key={`${tag}-${index}`}
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : (
            "No tags"
          )}
        </TaskDetailField>
        <TaskDetailField label="Last updated">{formatDate(task.updatedAt)}</TaskDetailField>
      </dl>
    )}
  </section>
);

export default TaskDetailsCard;
