import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  achievementIcons,
  highestAchievementLevels,
} from "../utils/achievements";

const AchievementsPanel = ({ achievements, error }) => {
  const visibleAchievements = highestAchievementLevels(achievements);

  return (
    <aside className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-slate-900">Achievements</h2>
      {error ? (
        <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>
      ) : visibleAchievements.length ? (
        <ul className="mt-4 space-y-3">
          {visibleAchievements.map((achievement) => (
            <li key={achievement.id}>
              <div
                className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-3"
                title={achievement.description}
              >
                <FontAwesomeIcon
                  aria-hidden="true"
                  className="size-5"
                  icon={achievementIcons[achievement.icon]}
                  style={{ color: achievement.color }}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {achievement.name}
                  </p>
                  <p className="text-xs text-slate-500">{achievement.level}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-600">
          Complete tasks to unlock achievements.
        </p>
      )}
    </aside>
  );
};

export default AchievementsPanel;
