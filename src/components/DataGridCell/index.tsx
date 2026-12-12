import clsx from "clsx";

interface Props {
  value: string;
  searchTerm?: string;
  className?: string;
  multiline?: boolean;
  truncate?: boolean;
  maxWidth?: number;
}

export default function DataGridCell({
  value,
  searchTerm,
  className,
  multiline = false,
  truncate = false,
  maxWidth,
}: Readonly<Props>) {
  const cellContent = () => {
    if (!searchTerm) {
      return value;
    }

    const parts = [];
    const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escapedSearchTerm, "gi");
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(value)) !== null) {
      parts.push(
        <span key={match.index + "before"}>
          {value.substring(lastIndex, match.index)}
        </span>
      );

      parts.push(
        <span
          key={match.index + "match"}
          className="rounded-sm bg-yellow-500 px-1 text-black" // Estilo de realce
        >
          {match[0]}
        </span>
      );

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < value.length) {
      parts.push(
        <span key={lastIndex + "end"}>{value.substring(lastIndex)}</span>
      );
    }

    return parts;
  };

  return (
    <td
      style={multiline && maxWidth ? { maxWidth } : undefined}
      className={clsx(
        "px-4 py-3.5 align-middle",
        multiline
          ? clsx("whitespace-normal", !maxWidth && "min-w-[260px] max-w-md")
          : "whitespace-nowrap"
      )}
    >
      <div
        title={(multiline || truncate) && value !== "-" ? value : undefined}
        style={truncate ? { maxWidth: maxWidth ?? 240 } : undefined}
        className={clsx(
          multiline && "line-clamp-2 leading-relaxed",
          truncate && "truncate",
          className
        )}
      >
        {cellContent()}
      </div>
    </td>
  );
}