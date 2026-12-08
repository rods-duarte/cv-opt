import clsx from "clsx";

interface Props {
  value: string;
  searchTerm?: string;
  className?: string;
}

export default function DataGridCell({ value, searchTerm, className }: Readonly<Props>) {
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
    <td className={`whitespace-nowrap px-6 py-4`}>
      <div className={clsx(className)}>
        {cellContent()}
      </div>
    </td>
  );
}