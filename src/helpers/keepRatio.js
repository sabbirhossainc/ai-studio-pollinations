// The other side of a preset-locked size: typing `value` into `changed` ("width" or "height")
// returns the other field as a string, keeping the preset's own width:height ratio and
// rounding to the nearest whole pixel. Returns null when `value` is not a whole number > 0,
// meaning "leave the other field as it is".
const keepRatio = (preset, changed, value) => {
  const text = String(value ?? "");
  if (text.length === 0) return null;
  for (const ch of text) {
    if (ch < "0" || ch > "9") return null;
  }
  const typed = Number(text);
  if (!(typed > 0)) return null;

  const pw = Number(preset.width);
  const ph = Number(preset.height);
  const other = changed === "height" ? (typed * pw) / ph : (typed * ph) / pw;
  return String(Math.round(other));
};

export default keepRatio;
