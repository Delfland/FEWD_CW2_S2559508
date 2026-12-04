import { useId, useState } from "react";

const CategoryTagInput = ({
  existingTags = [],
  onChange,
  tagLoadError,
  tags,
}) => {
  const [newTag, setNewTag] = useState("");
  const listId = useId();

  const addTag = (tagToAdd = newTag) => {
    const tag = tagToAdd.trim();
    if (
      !tag ||
      tags.some(
        (existingTag) => existingTag.toLowerCase() === tag.toLowerCase()
      )
    ) {
      return;
    }

    onChange([...tags, tag]);
    setNewTag("");
  };

  const matchingTags = newTag.trim()
    ? existingTags.filter(
        (tag) =>
          tag.toLowerCase().includes(newTag.trim().toLowerCase()) &&
          !tags.some(
            (selectedTag) => selectedTag.toLowerCase() === tag.toLowerCase()
          )
      )
    : [];
  const hasExactMatch = existingTags.some(
    (tag) => tag.toLowerCase() === newTag.trim().toLowerCase()
  );

  const handleTagKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag(matchingTags[0] || newTag);
    }
  };

  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm font-medium text-slate-700">Category tags (optional)</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {tags.map((tag, index) => (
          <span
            className="inline-flex items-center gap-2 rounded-full bg-bright-violet/10 px-3 py-1 text-sm font-medium text-bright-violet"
            key={`${tag}-${index}`}
          >
            {tag}
            <button
              aria-label={`Remove ${tag} category`}
              className="font-bold hover:text-deep-indigo"
              onClick={() =>
                onChange(tags.filter((_, tagIndex) => tagIndex !== index))
              }
              type="button"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="relative mt-3">
        <div className="flex gap-2">
          <input
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={matchingTags.length > 0}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 focus:border-deep-indigo focus:outline-none focus:ring-4 focus:ring-deep-indigo/10"
            onChange={(event) => setNewTag(event.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Search or add a category"
            role="combobox"
            value={newTag}
          />
          {newTag.trim() && !hasExactMatch && matchingTags.length === 0 && (
            <button
              className="shrink-0 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => addTag()}
              type="button"
            >
              Add new
            </button>
          )}
        </div>
        {matchingTags.length > 0 && (
          <ul
            className="absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
            id={listId}
            role="listbox"
          >
            {matchingTags.map((tag) => (
              <li key={tag} role="option" aria-selected="false">
                <button
                  className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  onClick={() => addTag(tag)}
                  type="button"
                >
                  {tag}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {tagLoadError && (
        <p className="mt-2 text-sm text-red-600" role="status">
          Existing categories could not be loaded: {tagLoadError}
        </p>
      )}
    </fieldset>
  );
};

export default CategoryTagInput;
