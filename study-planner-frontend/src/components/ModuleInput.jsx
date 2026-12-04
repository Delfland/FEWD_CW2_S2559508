import { useState } from "react";

const ModuleInput = ({ existingModules, value, onChange }) => {
  const [isAddingModule, setIsAddingModule] = useState(false);
  const modules = [...new Set([...existingModules, value].filter(Boolean))];

  const handleSelect = (event) => {
    const selectedModule = event.target.value;
    const addingModule = selectedModule === "";
    setIsAddingModule(addingModule);
    onChange(addingModule ? "" : selectedModule);
  };

  return (
    <label className="text-sm font-medium text-slate-700">
      Module
      <select
        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
        onChange={handleSelect}
        required={!isAddingModule}
        value={isAddingModule ? "" : value}
      >
        {modules.map((module) => (
          <option key={module} value={module}>{module}</option>
        ))}
        <option value="">Add a new module...</option>
      </select>
      {isAddingModule && (
        <input
          autoFocus
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
          onChange={(event) => onChange(event.target.value)}
          placeholder="Enter a new module"
          required
          value={value}
        />
      )}
    </label>
  );
};

export default ModuleInput;
