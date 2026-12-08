import { ColumnType, GridService } from "@/hooks/useDataGrid";
import DataGridCell from "../DataGridCell";

interface Props<T> {
  columns: GridService<T>["columns"];
  data: GridService<T>["data"];
  searchTerm: string;
  onRowClick?: (row: T) => void;
}

export default function DataGridTable<T>({
  columns,
  data,
  searchTerm,
  onRowClick
}: Readonly<Props<T>>) {
  if (data?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-800 border-dashed bg-neutral-900/20 py-16 text-center">
        <span className="text-sm font-medium text-neutral-500">Nenhum dado encontrado.</span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto custom-scrollbar mt-4">
      <table className="min-w-full text-left text-sm whitespace-nowrap">
        <thead>
          <tr className="border-b border-neutral-800 text-neutral-500">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                scope="col"
                className="px-6 py-4 font-semibold text-xs uppercase tracking-widest"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        {/* Corpo da Tabela */}
        <tbody className="divide-y divide-neutral-800/50">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={`transition-colors hover:bg-neutral-800/30 ${onRowClick ? "cursor-pointer" : ""}`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((col) => {
                let customStyle = "text-neutral-300"; // Cor padrão do texto

                const colorsMap: Record<string, string> = {
                  red: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
                  green: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                  blue: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
                  yellow: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                  purple: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
                  gray: "bg-neutral-800/50 text-neutral-400 border border-neutral-700",
                };

                // Formatação de Tags de Status
                if (col.type === ColumnType.CHOICE) {
                  const color = col.options.find((option) => option.value === row[col.key])?.color || "gray";
                  customStyle = `inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${colorsMap[color]}`;
                }

                // Formatação de Data
                if (col.type === ColumnType.DATE) {
                  const rawDate = row[col.key];
                  if (!rawDate) {
                    return (
                      <DataGridCell
                        key={String(col.key)}
                        value="-"
                        searchTerm={searchTerm}
                        className="text-neutral-500 font-medium"
                      />
                    );
                  }
                  const dateValue = new Date(String(rawDate));
                  const formattedDate = isNaN(dateValue.getTime())
                    ? "-"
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
                      className="text-neutral-400 font-medium"
                    />
                  );
                }

                const rawValue = row[col.key];
                const displayValue =
                  rawValue === null || rawValue === undefined || rawValue === ""
                    ? "-"
                    : String(rawValue);

                return (
                  <DataGridCell
                    key={String(col.key)}
                    value={displayValue}
                    searchTerm={searchTerm}
                    className={customStyle}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}