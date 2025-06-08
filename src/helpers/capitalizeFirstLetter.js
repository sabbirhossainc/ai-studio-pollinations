import React from "react";

const capitalizeFirstLetter = (text) => {
  let formattedText;

  const firstLetter = text.slice(0, 1).toUpperCase();

  formattedText = firstLetter + text.slice(1)

  return formattedText;
};

export default capitalizeFirstLetter;
