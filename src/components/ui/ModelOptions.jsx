// The Model dropdown's options: "Fetching models..." while loading, none after a
// failed load, otherwise each model shown by title and sent by name.
const ModelOptions = ({ models, loading, error }) => {
  if (loading?.state) {
    return (
      <option className="bg-zinc-900" value={loading.message}>
        {loading.message}
      </option>
    );
  }
  if (error) return null;

  return models?.map((model) => (
    <option className="bg-zinc-900" value={model.name} key={model.name}>
      {model.title}
    </option>
  ));
};

export default ModelOptions;
