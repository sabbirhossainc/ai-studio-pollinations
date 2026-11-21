// Picks the most cost-effective model as a dropdown's default (the list order is kept).
// Each mapped model carries `price` (a comparable cost for its kind, or null when the list
// gives none), `community` and `health`. The default is the lowest price among official
// (non-community) models, preferring healthy ones, with list order breaking ties. Community
// models are user-hosted and often list no price, so they are never the default. With no
// priced official model, the first model is the default.

// A price field from the model list ("0.004") as a number, or null.
const toPrice = (value) => {
  if (value == null || value === "") return null;
  const price = Number(value);
  return Number.isFinite(price) ? price : null;
};

const healthRank = (model) => (model.health === "healthy" ? 0 : 1);

const pickDefaultModel = (models) => {
  const candidates = (models ?? []).filter((m) => m.price != null && !m.community);
  if (candidates.length === 0) return models?.at(0);

  return candidates.reduce((best, model) => {
    const byHealth = healthRank(model) - healthRank(best);
    if (byHealth !== 0) return byHealth < 0 ? model : best;
    return model.price < best.price ? model : best;
  });
};

// A speech model's default voice: its first US English voice (some models list other
// languages first), otherwise its first voice, or none.
const defaultVoice = (voices) =>
  voices?.find((voice) => /^en-US-/.test(voice)) ?? voices?.at(0) ?? "";

export { toPrice, pickDefaultModel, defaultVoice };
