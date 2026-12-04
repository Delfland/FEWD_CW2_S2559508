import { useEffect, useRef } from "react";

const DeleteTaskDialog = ({ onKeepTask, onDeleteTask }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      aria-describedby="delete-task-description"
      aria-labelledby="delete-task-title"
      className="fixed left-1/2 top-1/2 m-0 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl p-0 shadow-xl backdrop:bg-slate-900/50"
      onCancel={(event) => {
        event.preventDefault();
        onKeepTask();
      }}
      ref={dialogRef}
    >
      <div className="p-6">
        <h2 className="text-lg font-semibold text-slate-900" id="delete-task-title">
          Delete task?
        </h2>
        <p className="mt-2 text-sm text-slate-600" id="delete-task-description">
          Are you sure you want to permanently delete this task?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            autoFocus
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={onKeepTask}
            type="button"
          >
            Keep task
          </button>
          <button
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            onClick={onDeleteTask}
            type="button"
          >
            Delete task
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default DeleteTaskDialog;
