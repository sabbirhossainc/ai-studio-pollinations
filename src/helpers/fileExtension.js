// File extension for an image's MIME type. The image API returns JPEG, PNG or SVG
// depending on the model; anything unknown (or missing) falls back to ".png".
const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/svg+xml": ".svg",
  "image/webp": ".webp",
};

const fileExtension = (type) => {
  const mime = String(type ?? "").split(";")[0].trim().toLowerCase();
  return EXTENSIONS[mime] ?? ".png";
};

export default fileExtension;
