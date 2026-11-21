// Width and Height must each be a whole number from SIZE_MIN to SIZE_MAX.
// The API documents no limits for the free models, so these are the app's own.
const SIZE_MIN = 64;
const SIZE_MAX = 2048;

// Digits only: no sign, decimal point, exponent or spaces.
const isWholeNumberText = (value) => {
  const text = String(value ?? "");
  if (text.length === 0) return false;
  for (const ch of text) {
    if (ch < "0" || ch > "9") return false;
  }
  return true;
};

// "" when the value is valid, otherwise the message to show for that field.
const sizeError = (name, value) => {
  const label = name === "height" ? "Height" : "Width";
  const ok =
    isWholeNumberText(value) && Number(value) >= SIZE_MIN && Number(value) <= SIZE_MAX;
  return ok ? "" : `${label} must be a whole number from ${SIZE_MIN} to ${SIZE_MAX}.`;
};

export { SIZE_MIN, SIZE_MAX, sizeError };
