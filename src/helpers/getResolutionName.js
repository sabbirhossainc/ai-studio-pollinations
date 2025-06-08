import {
  STANDARD_WIDESCREEN,
  SUPER_ULTRAWIDE,
  TRUE_SQUARE,
  WIDE_FORMAT,
} from "../const";

const getResolutionName = (resolution) => {
  switch (resolution) {
    case "1080x1080":
      return TRUE_SQUARE;
    case "1920x1080":
      return STANDARD_WIDESCREEN;
    case "4300x1000":
      return SUPER_ULTRAWIDE;
    case "2880x900":
      return WIDE_FORMAT;

    default:
      return null;
  }
};

export default getResolutionName;
