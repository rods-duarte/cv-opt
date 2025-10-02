import { ColumnType, GridService } from "@/hooks/useDataGrid";
import DataGridCell from "../DataGridCell";

interface Props<T> {
  columns: GridService<T>["columns"];
  data: GridService<T>["data"];
  searchTerm: string;
}

export default function DataGridTable<T>({
  columns,
  data,
  searchTerm,
}: Readonly<Props<T>>) {
  if (data?.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center text-neutral-400">
        Nenhum dado disponível
      </div>
    );
  }

  return (
    <section className="overflow-scroll no-scrollbar rounded-lg border border-neutral-800 shadow-md mt-4">
      <table className="min-w-full divide-y divide-neutral-700">
        <thead className="bg-neutral-800">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-400"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-700 bg-neutral-900">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="transition-colors hover:bg-neutral-800/50"
            >
              {columns.map((col) => {
                let customStyle = "";
                const colorsMap: Record<string, string> = {
                  red: "bg-red-900",
                  green: "bg-green-900",
                  blue: "bg-blue-900",
                  yellow: "bg-yellow-600",
                  purple: "bg-purple-900",
                  gray: "bg-gray-900",
                };

                if (col.type === ColumnType.CHOICE) {
                  const color =
                    col.options.find((option) => option.value === row[col.key])
                      ?.color || "gray";
                  customStyle = `inline-block flex justify-center items-center text-sm font-medium rounded-full ${colorsMap[color]} px-3 py-1 text-white w-full text-center`;
                }

                if (col.type === ColumnType.DATE) {
                  const dateValue = new Date(String(row[col.key]));
                  const formattedDate = isNaN(dateValue.getTime())
                    ? "Invalid Date"
                    : dateValue.toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        timeZone: "UTC",
                      });

                  return (
                    <DataGridCell
                      key={String(col.key)}
                      value={formattedDate}
                      searchTerm={searchTerm}
                      className={`${customStyle}`}
                    />
                  );
                }
                return (
                  <DataGridCell
                    key={String(col.key)}
                    value={String(row[col.key])}
                    searchTerm={searchTerm}
                    className={customStyle}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
