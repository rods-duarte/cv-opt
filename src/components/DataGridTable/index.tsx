import { ColumnType, GridService } from "@/hooks/useDataGrid";
import DataGridCell from "../DataGridCell";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid";

interface Props<T> {
  columns: GridService<T>["columns"];
  data: GridService<T>["data"];
  pageSize: number;
  searchTerm: string;
  onRowClick?: (row: T) => void;
}

const HEADER_HEIGHT = 45;
const SINGLE_LINE_ROW_HEIGHT = 56;
const MULTILINE_ROW_HEIGHT = 70;

const COLORS_MAP: Record<string, string> = {
  red: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
  green: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  blue: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
  yellow: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  purple: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  gray: "bg-neutral-800/50 text-neutral-400 border border-neutral-700",
};

const DOT_COLORS_MAP: Record<string, string> = {
  red: "bg-rose-400",
  green: "bg-emerald-400",
  blue: "bg-sky-400",
  yellow: "bg-amber-400",
  purple: "bg-purple-400",
  gray: "bg-neutral-400",
};

export default function DataGridTable<T>({
  columns,
  data,
  pageSize,
  searchTerm,
  onRowClick,
}: Readonly<Props<T>>) {
  const hasMultiline = columns.some(
    (col) => col.type === ColumnType.TEXT && col.multiline
  );
  const minHeight =
    HEADER_HEIGHT +
    pageSize * (hasMultiline ? MULTILINE_ROW_HEIGHT : SINGLE_LINE_ROW_HEIGHT);

  if (data?.length === 0) {
    return (
      <div
        style={{ minHeight }}
        className="mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border border-neutral-800 border-dashed bg-neutral-900/20 text-center"
      >
        <span className="text-sm font-medium text-neutral-500">
          Nenhum dado encontrado.
        </span>
      </div>
    );
  }

  return (
    <div
      style={{ minHeight }}
      className="mt-4 flex-1 overflow-x-auto custom-scrollbar"
    >
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-800 text-neutral-500">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                scope="col"
                className="whitespace-nowrap px-4 py-3.5 font-semibold text-xs uppercase tracking-widest"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-800/50 border-b border-neutral-800/50">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className={`transition-colors hover:bg-neutral-800/30 ${onRowClick ? "cursor-pointer" : ""}`}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {columns.map((col) => {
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
                const rawString =
                  rawValue === null || rawValue === undefined || rawValue === ""
                    ? ""
                    : String(rawValue);

                // Formatação de Tags de Status (Choice)
                if (col.type === ColumnType.CHOICE) {
                  const matchedOption = col.options.find(
                    (option) => option.value === rawString
                  );
                  const color = matchedOption?.color || "gray";
                  const labelText = matchedOption?.label || rawString || "-";
                  const badgeStyle = `inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${COLORS_MAP[color] || COLORS_MAP.gray}`;

                  if (col.onSelect) {
                    const handleSelect = col.onSelect;
                    return (
                      <td
                        key={String(col.key)}
                        className="whitespace-nowrap px-4 py-3.5 align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Listbox
                          value={rawString}
                          onChange={(selected) => {
                            if (selected !== rawString) {
                              void handleSelect(row, selected);
                            }
                          }}
                        >
                          <ListboxButton
                            className={`${badgeStyle} cursor-pointer transition-opacity hover:opacity-85 outline-none focus:ring-2 focus:ring-neutral-600`}
                          >
                            <span>{labelText}</span>
                            <ChevronDownIcon className="h-3.5 w-3.5 opacity-75" />
                          </ListboxButton>

                          <ListboxOptions
                            anchor="bottom start"
                            modal={false}
                            onClick={(e) => e.stopPropagation()}
                            className="z-40 mt-1.5 w-44 rounded-xl border border-neutral-800 bg-neutral-900 p-1.5 text-xs shadow-2xl focus:outline-none"
                          >
                            {col.options.map((option) => (
                              <ListboxOption
                                key={option.value}
                                value={option.value}
                                className="group/opt flex cursor-pointer select-none items-center justify-between rounded-lg px-3 py-2 text-neutral-200 transition-colors data-[focus]:bg-neutral-800 data-[focus]:text-white"
                              >
                                <span className="flex items-center gap-2 font-medium group-data-[selected]/opt:font-semibold">
                                  <span
                                    className={`h-2 w-2 rounded-full ${DOT_COLORS_MAP[option.color] || DOT_COLORS_MAP.gray}`}
                                  />
                                  {option.label || option.value}
                                </span>
                                <CheckIcon className="invisible h-3.5 w-3.5 text-neutral-100 group-data-[selected]/opt:visible" />
                              </ListboxOption>
                            ))}
                          </ListboxOptions>
                        </Listbox>
                      </td>
                    );
                  }

                  return (
                    <DataGridCell
                      key={String(col.key)}
                      value={labelText}
                      searchTerm={searchTerm}
                      className={badgeStyle}
                    />
                  );
                }

                const textValue =
                  col.type === ColumnType.TEXT && col.renderValue
                    ? col.renderValue(row)
                    : rawString;

                return (
                  <DataGridCell
                    key={String(col.key)}
                    value={textValue || "-"}
                    searchTerm={searchTerm}
                    multiline={col.type === ColumnType.TEXT && Boolean(col.multiline)}
                    truncate={col.type === ColumnType.TEXT && Boolean(col.truncate)}
                    maxWidth={
                      col.type === ColumnType.TEXT ? col.maxWidth : undefined
                    }
                    className={
                      col.type === ColumnType.TEXT && col.multiline
                        ? "text-xs text-neutral-400"
                        : "text-neutral-300"
                    }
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
