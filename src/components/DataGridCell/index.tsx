import { TableCell } from "@mui/material";
import theme from "@/app/theme";

interface Props {
  value: string;
  searchTerm?: string;
}

export default function DataGridCell({ value, searchTerm }: Readonly<Props>) {
  if (!searchTerm) {
    return <TableCell>{value}</TableCell>;
  }

  const parts = [];

  const regex = new RegExp(searchTerm, "gi");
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
        style={{ backgroundColor: theme.palette.secondary.main }}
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

  return <TableCell>{parts}</TableCell>;
}
