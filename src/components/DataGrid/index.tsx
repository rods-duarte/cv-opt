import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import DataGridCell from "../DataGridCell";

interface Props<T> {
  data: T[];
  columns: { key: keyof T; label: string }[];
  searchTerm: string;
}

export default function DataGrid<T>({ data, columns, searchTerm }: Readonly<Props<T>>) {

  if (data?.length === 0) {
    return <div>No data available</div>;
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell key={String(col.key)}>{col.label}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {columns.map((col) => (
                <DataGridCell key={String(col.key)} value={String(row[col.key])} searchTerm={searchTerm} />
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
