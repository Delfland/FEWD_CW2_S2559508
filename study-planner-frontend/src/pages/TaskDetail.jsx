import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import LogoutButton from "../components/LogoutButton";
import { deleteTask, getTask, getTasks, updateTask } from "../services/api";
import DeleteTaskDialog from "../components/DeleteTaskDialog";
import TaskDetailsCard from "../components/TaskDetailsCard";
import TaskDetailsForm from "../components/TaskDetailsForm";
import TimeStudiedCard from "../components/TimeStudiedCard";
import AchievementToasts from "../components/AchievementToasts";

const toDateInputValue = (value) => {
  if (!value) return "";
  const dateValue =
    typeof value === "object" ? value.$$date ?? value.$date ?? value : value;
  const date = new Date(dateValue);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [errors, setErrors] = useState({
    task: "",
    edit: "",
    tags: "",
    study: "",
    delete: "",
  });
  const setError = (key, message) => {
    setErrors((currentErrors) => ({ ...currentErrors, [key]: message }));
  };
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draft, setDraft] = useState(null);
  const [existingModules, setExistingModules] = useState(["General"]);
  const [existingTags, setExistingTags] = useState([]);
  const [isSavingStudy, setIsSavingStudy] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);

  useEffect(() => {
    let active = true;

    const loadTask = async () => {
      try {
        const data = await getTask(id);
        if (active) setTask(data);
      } catch (err) {
        if (active) setError("task", err.message);
      }
    };

    const loadExistingTags = async () => {
      try {
        const tasks = await getTasks();
        if (active) {
          setExistingModules([
            ...new Set(
              [
                "General",
                ...tasks
                  .map((existingTask) => existingTask.module?.trim())
                  .filter(Boolean),
              ]
            ),
          ]);
          setExistingTags([
            ...new Map(
              tasks
                .flatMap((existingTask) => existingTask.tags || [])
                .map((tag) => [tag.toLowerCase(), tag])
            ).values(),
          ]);
        }
      } catch (err) {
        if (active) setError("tags", err.message);
      }
    };

    loadTask();
    loadExistingTags();

    return () => {
      active = false;
    };
  }, [id]);

  const startEditing = () => {
    setDraft({
      title: task.title || "",
      description: task.description || "",
      module: task.module || "",
      status: task.status || "not-started",
      priority: task.priority || "medium",
      deadline: toDateInputValue(task.deadline),
      estimatedHours: task.estimatedHours ?? 0,
      tags: task.tags || [],
    });
    setError("edit", "");
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setError("edit", "");
  };

  const saveChanges = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("edit", "");

    try {
      const updatedTask = await updateTask(id, {
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
        module: draft.module.trim(),
        deadline: draft.deadline || null,
        estimatedHours: Number(draft.estimatedHours),
      });
      setTask(updatedTask);
      setUnlockedAchievements(updatedTask.unlockedAchievements || []);
      setExistingModules((currentModules) => [
        ...new Set([...currentModules, updatedTask.module]),
      ]);
      setExistingTags((currentTags) => [
        ...new Map(
          [...currentTags, ...(updatedTask.tags || [])].map((tag) => [
            tag.toLowerCase(),
            tag,
          ])
        ).values(),
      ]);
      setIsEditing(false);
    } catch (err) {
      setError("edit", err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const updateDraft = (field, value) => {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
  };

  const saveStudyLog = async ({ timeLog, notes }) => {
    setIsSavingStudy(true);
    setError("study", "");

    try {
      const updates = { notes };
      if (timeLog) {
        updates.timeLogs = [...(task.timeLogs || []), timeLog];
        if (task.status === "not-started") {
          updates.status = "underway";
        }
      }

      const updatedTask = await updateTask(id, updates);
      setTask(updatedTask);
      return true;
    } catch (err) {
      setError("study", err.message);
      return false;
    } finally {
      setIsSavingStudy(false);
    }
  };

  const deleteStudyLog = async (timeLogIndex) => {
    setIsSavingStudy(true);
    setError("study", "");

    try {
      const timeLogs = task.timeLogs.filter((_, index) => index !== timeLogIndex);
      const updatedTask = await updateTask(id, { timeLogs });
      setTask(updatedTask);
    } catch (err) {
      setError("study", err.message);
    } finally {
      setIsSavingStudy(false);
    }
  };

  const completeTask = async () => {
    setIsSavingStudy(true);
    setError("study", "");

    try {
      const updatedTask = await updateTask(id, { status: "completed" });
      setTask(updatedTask);
      setUnlockedAchievements(updatedTask.unlockedAchievements || []);
    } catch (err) {
      setError("study", err.message);
    } finally {
      setIsSavingStudy(false);
    }
  };

  const handleDeleteTask = async () => {
    setIsConfirmingDelete(false);
    setIsDeleting(true);
    setError("delete", "");

    try {
      await deleteTask(id);
      navigate("/dashboard");
    } catch (err) {
      setError("delete", err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AchievementToasts
        achievements={unlockedAchievements}
        onDismiss={(achievementId) =>
          setUnlockedAchievements((current) =>
            current.filter((achievement) => achievement.id !== achievementId)
          )
        }
      />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              className="size-12 object-contain"
              src="/studyquest-shield-smooth.svg"
              alt=""
            />
            <div>
              <p className="text-xl font-bold tracking-tight text-deep-indigo">StudyQuest</p>
              <p className="text-xs text-slate-500">Turn learning into achievement</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Link className="text-sm font-semibold text-deep-indigo hover:text-bright-violet" to="/dashboard">
              Back to study plan
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        {errors.task ? (
          <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <p className="text-red-600" role="alert">{errors.task}</p>
            <button
              className="mt-5 font-semibold text-deep-indigo hover:text-bright-violet"
              onClick={() => navigate("/dashboard")}
            >
              Return to study plan
            </button>
          </section>
        ) : !task ? (
          <p className="text-slate-600" role="status">Loading task details...</p>
        ) : (
          <>
            <div className="mb-6">
              <div className="flex items-start justify-between gap-4">
                {!isEditing && (
                  <div>
                    <p className="text-sm font-medium text-deep-indigo">{task.module || "General"}</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                      {task.title || "Untitled Task"}
                    </h1>
                  </div>
                )}
                <button
                  className="shrink-0 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={isDeleting}
                  onClick={() => setIsConfirmingDelete(true)}
                  type="button"
                >
                  {isDeleting ? "Deleting..." : "Delete task"}
                </button>
              </div>
              {!isEditing && (
                <p className="mt-2 text-slate-600">{task.description || "No description provided."}</p>
              )}
              {errors.delete && (
                <p className="mt-3 text-sm text-red-600" role="alert">
                  {errors.delete}
                </p>
              )}
            </div>
            {isConfirmingDelete && (
              <DeleteTaskDialog
                onDeleteTask={handleDeleteTask}
                onKeepTask={() => setIsConfirmingDelete(false)}
              />
            )}

            <TaskDetailsCard
              isEditing={isEditing}
              onEdit={startEditing}
              task={task}
            >
              {isEditing && (
                <TaskDetailsForm
                  draft={draft}
                  error={errors.edit}
                  existingModules={existingModules}
                  existingTags={existingTags}
                  isSaving={isSaving}
                  onCancel={cancelEditing}
                  onChange={updateDraft}
                  onSubmit={saveChanges}
                  tagLoadError={errors.tags}
                />
              )}
            </TaskDetailsCard>

            <TimeStudiedCard
              error={errors.study}
              isSaving={isSavingStudy}
              onSubmit={saveStudyLog}
              onDeleteLog={deleteStudyLog}
              onComplete={completeTask}
              task={task}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default TaskDetail;
