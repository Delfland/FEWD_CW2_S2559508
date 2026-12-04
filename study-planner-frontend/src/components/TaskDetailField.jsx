const TaskDetailField = ({ label, children }) => (
  <div className="py-4">
    <dt className="text-sm font-medium text-slate-500">{label}</dt>
    <dd className="mt-1 break-words text-slate-900">{children}</dd>
  </div>
);

export default TaskDetailField;
