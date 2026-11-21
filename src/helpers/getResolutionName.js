import { ASPECT_PRESETS } from "../const";

// The label of the preset whose size is exactly "WIDTHxHEIGHT", or null when none matches.
const getResolutionName = (resolution) =>
  ASPECT_PRESETS.find((preset) => `${preset.width}x${preset.height}` === resolution)?.label ?? null;

export default getResolutionName;
