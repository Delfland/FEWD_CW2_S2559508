export const getTaskCompletionPercentage = (task) => {
  const estimatedHours = Number(task.estimatedHours);
  if (!Number.isFinite(estimatedHours) || estimatedHours <= 0) return 0;

  const totalLoggedHours = Array.isArray(task.timeLogs)
    ? task.timeLogs.reduce((total, timeLog) => total + Number(timeLog.hours), 0)
    : 0;

  return Math.round((totalLoggedHours / estimatedHours) * 100);
};
