import MediaCardShell from "./ui/MediaCardShell";

// A text answer, shown as plain text: React escapes it, so markup in the answer is shown
// as written and never rendered (never use dangerouslySetInnerHTML here).
// Text cards are full width (one per row, also on the Downloaded page) and grow with the
// answer up to 28rem, then scroll inside; bottom padding keeps the download icon clear.
const TextCard = ({ item, onRemove }) => {
  return (
    <MediaCardShell
      item={item}
      onRemove={onRemove}
      className="col-span-full"
      contentClass="w-full min-h-48 max-h-[28rem] flex flex-col"
    >
      <div className="flex-1 min-h-0 overflow-y-auto whitespace-pre-wrap break-words px-4 pt-9 pb-10 text-sm text-zinc-200 cursor-text">
        {item?.text}
      </div>
    </MediaCardShell>
  );
};

export default TextCard;
