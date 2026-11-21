import MediaCardShell from "./ui/MediaCardShell";

// A spoken clip: the browser's own player (play, pause, seek) and the voice it used.
// Bottom padding keeps the download icon clear of the player.
const AudioCard = ({ item, onRemove }) => {
  return (
    <MediaCardShell item={item} onRemove={onRemove}>
      <div className="h-full flex flex-col justify-center gap-3 px-4 pt-8 pb-12">
        {item?.voice && (
          <p className="text-sm text-zinc-300 truncate">Voice: {item.voice}</p>
        )}
        <audio controls src={item?.audio} className="w-full" preload="metadata">
          Your browser can&apos;t play this clip.
        </audio>
      </div>
    </MediaCardShell>
  );
};

export default AudioCard;
