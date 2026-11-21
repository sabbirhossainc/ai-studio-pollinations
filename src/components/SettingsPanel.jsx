import { useContext } from "react";
import { PollinationsContext } from "../contexts";
import { capitalizeFirstLetter } from "../helpers";
import { toast } from "react-toastify";
import {
  STANDARD_WIDESCREEN,
  SUPER_ULTRAWIDE,
  TRUE_SQUARE,
  WIDE_FORMAT,
} from "../const";

const SettingsPanel = () => {
  const { models, loading, error, settings, handleChange, handleClick } =
    useContext(PollinationsContext);

  if (error) {
    toast.error(error?.message, {
      toastId: error?.message,
    });
  }

  let content;

  if (loading?.state) {
    content = (
      <option className="bg-zinc-900" value={loading.message}>
        {loading.message}
      </option>
    );
  }

  if (!loading?.state && !error) {
    content = models?.map((model, index) => (
      <option className="bg-zinc-900" value={model} key={index}>
        {capitalizeFirstLetter(model)}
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

        <div>
          <Label htmlFor="width" text="Width" />
          <input
            type="number"
            name="width"
            value={settings.width}
            className="from-field"
            onChange={handleChange}
          />
        </div>

        <div>
          <Label htmlFor="height" text="Height" />
          <input
            type="number"
            name="height"
            value={settings.height}
            className="from-field"
            onChange={handleChange}
          />
        </div>

        <div>
          <Label text="Aspect Ratio Presets" />
          <div className="flex flex-wrap gap-2">
            <AspectBtn
              text={TRUE_SQUARE}
              onClick={() => handleClick(TRUE_SQUARE)}
              selected={settings.ratio === TRUE_SQUARE}
            />
            <AspectBtn
              text={STANDARD_WIDESCREEN}
              onClick={() => handleClick(STANDARD_WIDESCREEN)}
              selected={settings.ratio === STANDARD_WIDESCREEN}
            />
            <AspectBtn
              text={SUPER_ULTRAWIDE}
              onClick={() => handleClick(SUPER_ULTRAWIDE)}
              selected={settings.ratio === SUPER_ULTRAWIDE}
            />
            <AspectBtn
              text={WIDE_FORMAT}
              onClick={() => handleClick(WIDE_FORMAT)}
              selected={settings.ratio === WIDE_FORMAT}
            />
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
