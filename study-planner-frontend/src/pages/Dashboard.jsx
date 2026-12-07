import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/authContext";
import { createTask, deleteTask, getAchievements, getTasks } from "../services/api";
import TaskList from "../components/TaskList";
import Filters from "../components/Filters";
import AchievementsPanel from "../components/AchievementsPanel";
import LogoutButton from "../components/LogoutButton";

const Dashboard = () => {
  const { isAuthenticated } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [achievementError, setAchievementError] = useState("");
  const [filters, setFilters] = useState({
    module: "",
    category: "",
    status: "",
    priority: "",
    search: "",
    deadline: "",
  });
  const activeTaskCount = tasks.filter((task) => task.status !== "completed").length;

  const handleCreateTask = async (task) => {
    const newTask = await createTask(task);
    setTasks((currentTasks) => [newTask, ...currentTasks]);
  };

  const handleDeleteTask = async (id) => {
    await deleteTask(id);
    setTasks((currentTasks) => currentTasks.filter((task) => task._id !== id));
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getTasks();
        console.log("Tasks received from API:", data);
        setTasks(data);
      } catch (err) {
        console.error("Error loading tasks:", err);
      }

      try {
        const unlockedAchievements = await getAchievements();
        setAchievements(unlockedAchievements);
        setAchievementError("");
      } catch (err) {
        console.error("Error loading achievements:", err);
        setAchievementError(err.message);
      }
    };

    if (isAuthenticated) {
      loadDashboard();
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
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
            <span className="rounded-full bg-success-green/10 px-3 py-1 text-sm font-medium text-success-green">
              {activeTaskCount} active tasks
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Your study plan
        </h1>
        <p className="mt-2 text-slate-600">
          Keep your momentum going, one task at a time.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_13rem]">
          <div className="min-w-0">
            <Filters filters={filters} onChange={setFilters} tasks={tasks} />
            <section className="mt-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <TaskList
                filters={filters}
                onCreateTask={handleCreateTask}
                onDeleteTask={handleDeleteTask}
                tasks={tasks}
              />
            </section>
          </div>
          <div className="md:sticky md:top-6 md:self-start">
            <AchievementsPanel
              achievements={achievements}
              error={achievementError}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
