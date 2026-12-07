import { useState } from "react";
import TaskDetailField from "./TaskDetailField";
import TimeStudiedForm from "./TimeStudiedForm";

const formatLogDate = (date) => {
  const [year, month, day] = date.split("-");
  return `${day}-${month}-${year}`;
};

const TimeStudiedCard = ({
  task,
  isSaving,
  error,
  onSubmit,
  onDeleteLog,
  onComplete,
}) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const timeLogs = Array.isArray(task.timeLogs)
    ? task.timeLogs
        .map((timeLog, originalIndex) => ({ timeLog, originalIndex }))
        .sort((a, b) => a.timeLog.date.localeCompare(b.timeLog.date))
    : [];
  const totalHours = Array.isArray(task.timeLogs)
    ? Number(
        task.timeLogs
          .reduce((total, timeLog) => total + Number(timeLog.hours), 0)
          .toFixed(2)
      )
    : 0;

  return (
    <section className="mt-6 rounded-2xl bg-white px-6 shadow-sm ring-1 ring-slate-200">
      <dl className="divide-y divide-slate-100 sm:grid sm:grid-cols-2 sm:gap-x-8">
        <TaskDetailField label="Time studied">{totalHours} hours</TaskDetailField>
        <TaskDetailField label="Notes">{task.notes || "No notes"}</TaskDetailField>
      </dl>
      {timeLogs.length > 0 && (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {timeLogs.map(({ timeLog, originalIndex }) => (
            <li
              className="flex items-center justify-between gap-4 py-3 text-sm text-slate-600"
              key={`${timeLog.date}-${timeLog.hours}-${originalIndex}`}
            >
              <time dateTime={timeLog.date}>{formatLogDate(timeLog.date)}</time>
              <span className="flex items-center gap-4">
                {timeLog.hours} hours
                {task.status !== "completed" && (
                  <button
                    aria-label={`Delete time log for ${formatLogDate(timeLog.date)}`}
                    className="font-semibold text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isSaving}
                    onClick={() => onDeleteLog(originalIndex)}
                    type="button"
                  >
                    Delete
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {!isFormVisible && error && (
        <p className="border-t border-slate-100 py-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="py-4">
        {task.status !== "completed" &&
          (!isFormVisible ? (
            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-lg bg-deep-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-bright-violet"
                onClick={() => setIsFormVisible(true)}
                type="button"
              >
                Log time
              </button>
              <button
                className="rounded-lg border border-deep-indigo px-4 py-2 text-sm font-semibold text-deep-indigo hover:bg-deep-indigo/5 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSaving}
                onClick={onComplete}
                type="button"
              >
                Complete Task
              </button>
            </div>
          ) : (
            <TimeStudiedForm
              error={error}
              isSaving={isSaving}
              key={`${task._id}-${task.notes || ""}`}
              onClose={() => setIsFormVisible(false)}
              onSubmit={onSubmit}
              task={task}
            />
          ))}
      </div>
    </section>
  );
};

export default TimeStudiedCard;
