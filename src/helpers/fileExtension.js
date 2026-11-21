// File extension for an item's MIME type. The image API returns JPEG, PNG, SVG or WebP
// depending on the model, the audio API MP3 by default, and text is always plain text.
// Anything unknown (or missing) falls back by kind: ".png", ".mp3" or ".txt".
const EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/svg+xml": ".svg",
  "image/webp": ".webp",
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/wave": ".wav",
  "audio/ogg": ".ogg",
  "audio/opus": ".opus",
  "audio/aac": ".aac",
  "audio/flac": ".flac",
  "text/plain": ".txt",
};

const FALLBACKS = { image: ".png", audio: ".mp3", text: ".txt" };

const fileExtension = (type, kind = "image") => {
  if (kind === "text") return ".txt";
  const mime = String(type ?? "").split(";")[0].trim().toLowerCase();
  const extension = EXTENSIONS[mime];
  // An audio item never gets an image extension, and the other way round.
  const matchesKind = extension && mime.startsWith(`${kind}/`);
  return matchesKind ? extension : FALLBACKS[kind] ?? FALLBACKS.image;
};

export default fileExtension;
