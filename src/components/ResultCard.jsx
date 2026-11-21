import AudioCard from "./AudioCard";
import ImageCard from "./ImageCard";
import TextCard from "./TextCard";

const CARDS = { image: ImageCard, audio: AudioCard, text: TextCard };

// Picks the card for an item's kind; items without one (older downloads) are images.
const ResultCard = ({ item, onRemove }) => {
  const Card = CARDS[item?.kind] ?? ImageCard;
  return <Card item={item} onRemove={onRemove} />;
};

export default ResultCard;
