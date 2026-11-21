// The Advanced Settings field label (same look as SettingsPanel's).
const Label = (props) => {
  return (
    <label {...props} className="block text-sm font-medium text-zinc-700 mb-1">
      {props.text}
    </label>
  );
};

export default Label;
