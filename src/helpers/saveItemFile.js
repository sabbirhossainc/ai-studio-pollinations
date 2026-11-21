import fileExtension from "./fileExtension";
import imgDownloader from "./imgDownloader";

// Saves a result or Downloaded entry of any kind as `<alt><extension>`.
// Result items read the type from their blob; Downloaded entries carry `type`.
// Text has no object URL of its own, so a temporary one is made and revoked after the click.
const saveItemFile = (item) => {
  const kind = item?.kind ?? "image";
  const extension = fileExtension(item?.blob?.type ?? item?.type, kind);
  const filename = `${item?.alt}${extension}`;

  if (kind === "text") {
    const blob =
      item?.blob ?? new Blob([item?.text ?? ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    imgDownloader(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  imgDownloader(kind === "audio" ? item?.audio : item?.image, filename);
};

export default saveItemFile;
