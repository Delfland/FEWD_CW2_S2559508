import { useState } from "react";

const getToday = () => {
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60 * 1000
  );

  return localDate.toISOString().slice(0, 10);
};

const TimeStudiedForm = ({ task, isSaving, error, onSubmit, onClose }) => {
  const [date, setDate] = useState(getToday);
  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState(task.notes || "");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const timeLog =
      hours === "" ? null : { date, hours: Number(hours) };
    const saved = await onSubmit({ timeLog, notes });

    if (saved && timeLog) {
      setDate(getToday());
      setHours("");
    }
  };

  return (
    <form className="border-t border-slate-100 py-5" onSubmit={handleSubmit}>
      <h2 className="font-semibold text-slate-900">Log study time</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Date
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            max={getToday()}
            onChange={(event) => setDate(event.target.value)}
            required={hours !== ""}
            type="date"
            value={date}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Hours
          <div className="mt-2 flex items-center gap-2">
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
              min="1"
              onChange={(event) => setHours(event.target.value)}
              placeholder="0"
              step="1"
              type="number"
              value={hours}
            />
            <span className="text-slate-600">hours</span>
          </div>
        </label>

        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Notes
          <textarea
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            onChange={(event) => setNotes(event.target.value)}
            rows="3"
            value={notes}
          />
        </label>
      </div>

      {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

      <div className="mt-5 flex justify-end gap-3">
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSaving}
          onClick={onClose}
          type="button"
        >
          Close
        </button>
        <button
          className="rounded-lg bg-deep-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-bright-violet disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSaving}
          type="submit"
        >
          {isSaving ? "Saving..." : hours === "" ? "Save Log" : "Save study log"}
        </button>
      </div>
    </form>
  );
};

export default TimeStudiedForm;
