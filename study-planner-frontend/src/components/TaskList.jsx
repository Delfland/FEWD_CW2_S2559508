import { Link } from "react-router-dom";
import { useState } from "react";
import NewTask from "./NewTask";
import DeleteTaskDialog from "./DeleteTaskDialog";
import CalendarView from "./CalendarView";
import { getTaskCompletionPercentage } from "../utils/taskProgress";

const TASKS_PER_PAGE = 10;

const TaskList = ({ tasks, filters, onCreateTask, onDeleteTask }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showOverdue, setShowOverdue] = useState(false);
  const filterKey = JSON.stringify({ ...filters, showCompleted, showOverdue });
  const [pagination, setPagination] = useState({ filterKey, page: 1 });
  const currentPage = pagination.filterKey === filterKey ? pagination.page : 1;
  const existingTags = [
    ...new Map(
      tasks
        .flatMap((task) => task.tags || [])
        .map((tag) => [tag.toLowerCase(), tag])
    ).values(),
  ];
  const existingModules = [
    ...new Map(
      [
        "General",
        ...tasks.flatMap((task) =>
          typeof task.module === "string" && task.module.trim()
            ? [task.module.trim()]
            : []
        ),
      ].map((module) => [module.toLowerCase(), module])
    ).values(),
  ];
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const filteredTasks = tasks.filter((task) => {
    const isOverdue =
      task.status !== "completed" &&
      typeof task.deadline === "string" &&
      task.deadline < todayKey;
    if (showOverdue && !isOverdue) return false;

    const searchTerm = filters.search.trim().toLocaleLowerCase();
    const matchesSearch =
      !searchTerm ||
      [task.title, task.description, task.notes]
        .some(
          (field) =>
            typeof field === "string" &&
            field.toLocaleLowerCase().includes(searchTerm)
        );
    if (!matchesSearch) return false;
    if (filters.module && task.module !== filters.module) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.deadline && task.deadline !== filters.deadline) return false;
    if (
      filters.category &&
      !(
        Array.isArray(task.tags) &&
        task.tags.some(
          (tag) =>
            typeof tag === "string" &&
            tag.toLowerCase() === filters.category.toLowerCase()
        )
      )
    ) {
      return false;
    }
    if (
      task.status === "completed" &&
      !showCompleted &&
      filters.status !== "completed"
    ) {
      return false;
    }
    if (filters.status && task.status !== filters.status) return false;
    return true;
  });
  const emptyMessage = tasks.length
    ? "No tasks match the selected filters."
    : "No tasks yet. Create one to get started.";
  const pageCount = Math.ceil(filteredTasks.length / TASKS_PER_PAGE);
  const visiblePage = Math.min(currentPage, Math.max(pageCount, 1));
  const paginatedTasks = filteredTasks.slice(
    (visiblePage - 1) * TASKS_PER_PAGE,
    visiblePage * TASKS_PER_PAGE
  );

  const createTask = async (task) => {
    await onCreateTask(task);
    setIsCreating(false);
  };

  const deleteTask = async (id) => {
    setDeletingTaskId(id);
    setDeleteError("");

    try {
      await onDeleteTask(id);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeletingTaskId(null);
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div aria-label="Task view" className="inline-flex rounded-lg border border-slate-300 p-1" role="group">
            <button
              aria-pressed={viewMode === "list"}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${viewMode === "list" ? "bg-deep-indigo text-white" : "text-slate-600 hover:bg-slate-100"}`}
              onClick={() => setViewMode("list")}
              type="button"
            >
              List
            </button>
            <button
              aria-pressed={viewMode === "calendar"}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${viewMode === "calendar" ? "bg-deep-indigo text-white" : "text-slate-600 hover:bg-slate-100"}`}
              onClick={() => setViewMode("calendar")}
              type="button"
            >
              Calendar
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              checked={showCompleted}
              className="size-4 rounded border-slate-300 text-deep-indigo focus:ring-deep-indigo/20"
              onChange={(event) => {
                const checked = event.target.checked;
                setShowCompleted(checked);
                if (checked) setShowOverdue(false);
              }}
              type="checkbox"
            />
            Include completed tasks
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              checked={showOverdue}
              className="size-4 rounded border-slate-300 text-deep-indigo focus:ring-deep-indigo/20"
              onChange={(event) => {
                const checked = event.target.checked;
                setShowOverdue(checked);
                if (checked) setShowCompleted(false);
              }}
              type="checkbox"
            />
            Show overdue tasks
          </label>
        </div>
        <button
          className="rounded-lg bg-deep-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-bright-violet"
          onClick={() => setIsCreating((currentlyCreating) => !currentlyCreating)}
          type="button"
        >
          {isCreating ? "Close" : "New task"}
        </button>
      </div>
      {isCreating && (
        <NewTask
          existingModules={existingModules}
          existingTags={existingTags}
          onCancel={() => setIsCreating(false)}
          onCreateTask={createTask}
        />
      )}
      {deleteError && (
        <p className="mb-4 text-sm text-red-600" role="alert">
          {deleteError}
        </p>
      )}
      {taskToDelete && (
        <DeleteTaskDialog
          onDeleteTask={() => {
            const taskId = taskToDelete._id;
            setTaskToDelete(null);
            void deleteTask(taskId);
          }}
          onKeepTask={() => setTaskToDelete(null)}
        />
      )}
      {viewMode === "calendar" ? (
        <CalendarView
          deletingTaskId={deletingTaskId}
          emptyMessage={emptyMessage}
          onRequestDelete={setTaskToDelete}
          tasks={filteredTasks}
        />
      ) : filteredTasks.length ? (
        <>
          <ul className="mt-4 divide-y divide-slate-100">
            {paginatedTasks.map((task) => (
              <li key={task._id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-2">
                  <Link
                    className="font-medium text-slate-800 hover:text-deep-indigo"
                    to={`/tasks/${encodeURIComponent(task._id)}`}
                  >
                    {task.title}
                  </Link>
                  <span className="shrink-0 rounded-full bg-bright-violet/10 px-3 py-1 text-xs font-semibold capitalize text-bright-violet">
                    {task.priority}
                  </span>
                  <span className="shrink-0 text-sm text-slate-500">
                    {getTaskCompletionPercentage(task)}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {task.status === "completed" ? (
                    <span className="rounded-full bg-success-green/10 px-3 py-1 text-xs font-semibold text-success-green">
                      Completed
                    </span>
                  ) : (
                    <button
                      aria-label={`Delete ${task.title}`}
                      className="text-sm font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={deletingTaskId !== null}
                      onClick={() => setTaskToDelete(task)}
                      type="button"
                    >
                      {deletingTaskId === task._id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {pageCount > 1 && (
            <nav aria-label="Task list pages" className="mt-4 flex items-center justify-center gap-3">
              <button
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={visiblePage === 1}
                onClick={() =>
                  setPagination({ filterKey, page: visiblePage - 1 })
                }
                type="button"
              >
                Previous
              </button>
              <span aria-live="polite" className="text-sm text-slate-600">
                Page {visiblePage} of {pageCount}
              </span>
              <button
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={visiblePage === pageCount}
                onClick={() =>
                  setPagination({ filterKey, page: visiblePage + 1 })
                }
                type="button"
              >
                Next
              </button>
            </nav>
          )}
        </>
      ) : (
        <p className="py-4 text-sm text-slate-600">{emptyMessage}</p>
      )}
    </div>
  );
};

export default TaskList;
