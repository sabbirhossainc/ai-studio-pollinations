import { useContext } from "react";
import { PollinationsContext } from "../contexts";
import { ASPECT_PRESETS } from "../const";
import { sizeError } from "../helpers";

const SettingsPanel = () => {
  const { models, loading, error, settings, handleChange, handleClick } =
    useContext(PollinationsContext);

  // The model-list failure notification is raised by useModels when the load fails.
  let content;

  const widthError = sizeError("width", settings.width);
  const heightError = sizeError("height", settings.height);

  if (loading?.state) {
    content = (
      <option className="bg-zinc-900" value={loading.message}>
        {loading.message}
      </option>
    );
  }

  if (!loading?.state && !error) {
    // Shown by title, sent by name.
    content = models?.map((model) => (
      <option className="bg-zinc-900" value={model.name} key={model.name}>
        {model.title}
      </option>
    ));
  }

  return (
    <div className="border border-zinc-700/70 mb-6 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium">Advanced Settings</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="model" text="Model" />
          <select
            className="from-field"
            name="model"
            value={settings.model}
            onChange={handleChange}
          >
            {content}
          </select>
        </div>

        <div>
          <Label htmlFor="seed" text="Seed (for reproducible results)" />
          <input
            type="text"
            inputMode="numeric"
            id="seed"
            name="seed"
            value={settings.seed}
            className="from-field"
            placeholder="Random"
            onChange={handleChange}
          />
        </div>

        {/* Width and Height share one column of the panel. */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="width" text="Width" />
            <input
              type="number"
              id="width"
              name="width"
              value={settings.width}
              className="from-field"
              aria-invalid={widthError ? "true" : undefined}
              onChange={handleChange}
            />
            <FieldError text={widthError} />
          </div>

          <div>
            <Label htmlFor="height" text="Height" />
            <input
              type="number"
              id="height"
              name="height"
              value={settings.height}
              className="from-field"
              aria-invalid={heightError ? "true" : undefined}
              onChange={handleChange}
            />
            <FieldError text={heightError} />
          </div>
        </div>

        <div>
          <Label text="Aspect Ratio Presets" />
          <div className="flex flex-wrap gap-2">
            {ASPECT_PRESETS.map((preset) => (
              <AspectBtn
                key={preset.label}
                text={preset.label}
                onClick={() => handleClick(preset.label)}
                selected={settings.ratio === preset.label}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;

const Label = (props) => {
  return (
    <label {...props} className="block text-sm font-medium text-zinc-700 mb-1">
      {props.text}
    </label>
  );
};

// Shown below Width or Height when the typed value is outside the limits.
const FieldError = ({ text }) =>
  text ? (
    <p role="alert" className="mt-1 text-xs text-red-400">
      {text}
    </p>
  ) : null;

const AspectBtn = (props) => {
  return (
    <button
      {...props}
      className={`${
        props.selected ? "bg-zinc-800" : "bg-zinc-900/10"
      } px-3 py-3 text-xs hover:bg-zinc-800 rounded transition-colors`}
    >
      {props.text}
    </button>
  );
};
