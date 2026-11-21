// Aspect-ratio presets: the single source for their labels and sizes.
// Sizes are strings, like the values typed into the Width and Height inputs.
const ASPECT_PRESETS = [
  { label: "1:1", width: "1080", height: "1080" },
  { label: "16:9", width: "1920", height: "1080" },
  { label: "4:3", width: "1440", height: "1080" },
  { label: "3:2", width: "1620", height: "1080" },
];

// Seed input on every create page: empty (random) or a whole number of up to 9 digits.
const SEED_PATTERN = /^\d{0,9}$/;

// Shown when a page is submitted with no model selected (its model list didn't load).
const NO_MODEL_MESSAGE =
  "No model available. The model list didn't load, so reload the page to try again.";

export { ASPECT_PRESETS, SEED_PATTERN, NO_MODEL_MESSAGE };
