import { useCreatePage } from "../hooks";
import Label from "./ui/Label";
import ModelOptions from "./ui/ModelOptions";

// Advanced Settings of the Create Audio page: Model, Voice (the selected model's voices)
// and Seed. Choosing another model selects that model's first voice.
const AudioSettingsPanel = () => {
  const { models, loading, error, settings, handleChange } = useCreatePage("audio");

  const voices =
    loading?.state || error
      ? []
      : models?.find((model) => model.name === settings.model)?.voices ?? [];

  return (
    <div className="border border-zinc-700/70 mb-4 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium">Advanced Settings</h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="audio-model" text="Model" />
          <select
            className="from-field"
            id="audio-model"
            name="model"
            value={settings.model}
            onChange={handleChange}
          >
            <ModelOptions models={models} loading={loading} error={error} />
          </select>
        </div>

        <div>
          <Label htmlFor="audio-voice" text="Voice" />
          <select
            className="from-field"
            id="audio-voice"
            name="voice"
            value={settings.voice}
            onChange={handleChange}
          >
            {voices.map((voice) => (
              <option className="bg-zinc-900" value={voice} key={voice}>
                {voice}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label htmlFor="audio-seed" text="Seed (for reproducible results)" />
          <input
            type="text"
            inputMode="numeric"
            id="audio-seed"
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

export default AudioSettingsPanel;
