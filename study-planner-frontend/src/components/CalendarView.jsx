import { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { getTaskCompletionPercentage } from "../utils/taskProgress";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const CalendarTask = ({ task, deletingTaskId, onRequestDelete }) => {
  const isCompleted = task.status === "completed";

  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded px-1.5 py-1 ${isCompleted ? "bg-slate-100" : "bg-deep-indigo/5"}`}>
      <button
        aria-label={`Delete ${task.title}`}
        className="grid size-7 shrink-0 place-items-center self-end rounded text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        disabled={deletingTaskId !== null}
        onClick={() => onRequestDelete(task)}
        title="Delete task"
        type="button"
      >
        <FontAwesomeIcon aria-hidden="true" className="size-4" icon={faTrashCan} />
      </button>
      <Link
        className={`min-w-0 break-words text-xs font-medium hover:underline ${isCompleted ? "text-slate-600" : "text-deep-indigo"}`}
        to={`/tasks/${encodeURIComponent(task._id)}`}
      >
        {task.title}
        <span className="block whitespace-nowrap text-slate-500">
          {getTaskCompletionPercentage(task)}%
        </span>
      </Link>
    </div>
  );
};

const CalendarView = ({ tasks, deletingTaskId, onRequestDelete, emptyMessage }) => {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + dayCount) / 7) * 7;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const tasksByDate = new Map();

  tasks.forEach((task) => {
    if (typeof task.deadline !== "string") return;
    const dateTasks = tasksByDate.get(task.deadline) || [];
    dateTasks.push(task);
    tasksByDate.set(task.deadline, dateTasks);
  });

  const unscheduledTasks = tasks.filter((task) => !task.deadline);
  const todayKey = getDateKey(new Date());
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(visibleMonth);

  const calendarDays = Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstDayOffset + 1;
    return day > 0 && day <= dayCount ? new Date(year, month, day) : null;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            aria-label="Previous month"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
            onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
            type="button"
          >
            ‹
          </button>
          <h2 aria-live="polite" className="min-w-36 text-center text-lg font-semibold text-slate-900">
            {monthLabel}
          </h2>
          <button
            aria-label="Next month"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
            onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
            type="button"
          >
            ›
          </button>
        </div>
        <button
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          onClick={() => {
            const today = new Date();
            setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
          }}
          type="button"
        >
          Today
        </button>
      </div>

      <div aria-label={`${monthLabel} calendar`} className="grid grid-cols-7 border-l border-t border-slate-200">
        {weekdays.map((weekday) => (
          <div
            className="border-b border-r border-slate-200 bg-slate-50 py-2 text-center text-xs font-semibold text-slate-600"
            key={weekday}
          >
            {weekday}
          </div>
        ))}
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div aria-hidden="true" className="min-h-24 border-b border-r border-slate-200 bg-slate-50/60" key={`empty-${index}`} />;
          }

          const dateKey = getDateKey(date);
          const dayTasks = tasksByDate.get(dateKey) || [];
          const isToday = dateKey === todayKey;

          return (
            <section
              aria-label={new Intl.DateTimeFormat(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              }).format(date)}
              className="min-h-24 border-b border-r border-slate-200 p-1"
              key={dateKey}
            >
              <p className={`mb-1 text-right text-xs ${isToday ? "font-bold text-deep-indigo" : "text-slate-600"}`}>
                {date.getDate()}
              </p>
              <div className="space-y-1">
                {dayTasks.map((task) => (
                  <CalendarTask
                    deletingTaskId={deletingTaskId}
                    key={task._id}
                    onRequestDelete={onRequestDelete}
                    task={task}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {unscheduledTasks.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-slate-800">Unscheduled</h3>
          <ul className="divide-y divide-slate-100">
            {unscheduledTasks.map((task) => (
              <li className="py-2 first:pt-0 last:pb-0" key={task._id}>
                <CalendarTask
                  deletingTaskId={deletingTaskId}
                  onRequestDelete={onRequestDelete}
                  task={task}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {tasks.length === 0 && (
        <p className="py-4 text-sm text-slate-600">{emptyMessage}</p>
      )}
      {tasks.length > 0 && tasks.every((task) => !task.deadline || !task.deadline.startsWith(monthPrefix)) && (
        <p className="py-3 text-center text-sm text-slate-500">No tasks scheduled for this month.</p>
      )}
    </div>
  );
};

export default CalendarView;