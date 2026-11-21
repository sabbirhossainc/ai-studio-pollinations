import capitalizeFirstLetter from "./capitalizeFirstLetter";
import formatResolution from "./formatResolution";
import getResolutionName from "./getResolutionName";
import generateImageURL from "./generateImageURL";
import fetchWithTimeout from "./fetchWithTimeout";
import addClasses from "./addClasses";
import imgDownloader from "./imgDownloader";
import sleep from "./sleep";
import mergeDownloads from "./mergeDownloads";
import fileExtension from "./fileExtension";
import keepRatio from "./keepRatio";
import { SIZE_MIN, SIZE_MAX, sizeError } from "./validateSize";
import { loadDownloads, saveDownload, deleteDownload } from "./downloadStore";

export {
  SIZE_MIN,
  SIZE_MAX,
  sizeError,
  fileExtension,
  keepRatio,
  mergeDownloads,
  loadDownloads,
  saveDownload,
  deleteDownload,
  capitalizeFirstLetter,
  formatResolution,
  getResolutionName,
  generateImageURL,
  fetchWithTimeout,
  imgDownloader,
  addClasses,
  sleep,
};
