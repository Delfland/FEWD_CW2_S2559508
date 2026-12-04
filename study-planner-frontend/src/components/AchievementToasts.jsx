import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { achievementIcons } from "../utils/achievements";

const AchievementToasts = ({ achievements, onDismiss }) => {
  if (!achievements.length) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
      {achievements.map((achievement) => (
        <section
          aria-live="polite"
          className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-lg ring-1 ring-slate-200"
          key={achievement.id}
          role="status"
        >
          <FontAwesomeIcon
            aria-hidden="true"
            className="mt-1 size-6 shrink-0"
            icon={achievementIcons[achievement.icon]}
            style={{ color: achievement.color }}
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-slate-900">Achievement unlocked</h2>
            <p className="mt-1 text-sm text-slate-600">
              You unlocked {achievement.name}, {achievement.level} level, for{" "}
              {achievement.description}.
            </p>
          </div>
          <button
            aria-label={`Dismiss ${achievement.name} achievement notification`}
            className="text-slate-400 hover:text-slate-700"
            onClick={() => onDismiss(achievement.id)}
            type="button"
          >
            ×
          </button>
        </section>
      ))}
    </div>
  );
};

export default AchievementToasts;
