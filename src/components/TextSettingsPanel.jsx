import { useCreatePage } from "../hooks";
import Label from "./ui/Label";
import ModelOptions from "./ui/ModelOptions";

// Advanced Settings of the Create Text page: Model and Seed.
const TextSettingsPanel = () => {
  const { models, loading, error, settings, handleChange } = useCreatePage("text");

  return (
    <div className="border border-zinc-700/70 mb-4 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium">Advanced Settings</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="text-model" text="Model" />
          <select
            className="from-field"
            id="text-model"
            name="model"
            value={settings.model}
            onChange={handleChange}
          >
            <ModelOptions models={models} loading={loading} error={error} />
          </select>
        </div>

        <div>
          <Label htmlFor="text-seed" text="Seed (for reproducible results)" />
          <input
            type="text"
            inputMode="numeric"
            id="text-seed"
            name="seed"
            value={settings.seed}
            className="from-field"
            placeholder="Random"
            onChange={handleChange}
          />
        </div>
      </div>
    </div>
  );
};

export default TextSettingsPanel;
