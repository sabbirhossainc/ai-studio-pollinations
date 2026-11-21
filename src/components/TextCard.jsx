import MediaCardShell from "./ui/MediaCardShell";

// A text answer, shown as plain text: React escapes it, so markup in the answer is shown
// as written and never rendered (never use dangerouslySetInnerHTML here).
// Long answers scroll inside the card; bottom padding keeps the download icon clear.
const TextCard = ({ item, onRemove }) => {
  return (
    <MediaCardShell item={item} onRemove={onRemove}>
      <div className="h-full overflow-y-auto whitespace-pre-wrap break-words px-4 pt-9 pb-10 text-sm text-zinc-200 cursor-text">
        {item?.text}
      </div>
    </MediaCardShell>
  );
};

export default TextCard;
