import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { DateRange } from "react-day-picker";
import DateRangePicker from "../DateRangePicker";
import type {
  Column,
  FiltersMap,
  FilterValue,
} from "@/hooks/useDataGrid";
import { isDateRangeValue } from "@/hooks/useDataGrid";

interface BaseFilterOption<T> {
  columnKey: keyof T;
  label?: string;
  placeholder?: string;
}

interface SelectFilterOption<T> extends BaseFilterOption<T> {
  type: "select";
}

interface DateFilter<T> extends BaseFilterOption<T> {
  type: "date";
}

interface RangeFilter<T> extends BaseFilterOption<T> {
  type: "range";
}

export type FilterOption<T> =
  | SelectFilterOption<T>
  | DateFilter<T>
  | RangeFilter<T>;

interface Props<T> {
  config: FilterOption<T>[];
  columns?: Column<T>[];
  pendingFilters: FiltersMap<T>;
  addFilter: (key: keyof T, value: FilterValue) => void;
  data: T[];
}

interface SelectFilterProps {
  label: string;
  placeholder?: string;
  options: string[];
  selectedOptions: string[];
  onChange: (value: string[]) => void;
}

function SelectFilter({
  label,
  placeholder = "Todos",
  options,
  selectedOptions,
  onChange,
}: Readonly<SelectFilterProps>) {
  const hasSelection = selectedOptions.length > 0;

  let displayText = placeholder;
  if (selectedOptions.length === 1) {
    displayText = selectedOptions[0];
  } else if (selectedOptions.length === 2) {
    displayText = selectedOptions.join(", ");
  } else if (selectedOptions.length > 2) {
    displayText = `${selectedOptions[0]} +${selectedOptions.length - 1}`;
  }

  return (
    <div className="w-full">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
        {label}
      </span>
      <Listbox value={selectedOptions} onChange={onChange} multiple>
        <div className="relative">
          <ListboxButton
            className={`relative flex w-full cursor-pointer items-center justify-between rounded-xl border border-neutral-800 bg-neutral-950/70 py-2.5 pl-3.5 text-left text-xs font-medium transition-colors hover:border-neutral-700 focus:border-neutral-500 focus:outline-none ${
              hasSelection ? "pr-14 text-neutral-100" : "pr-10 text-neutral-500"
            }`}
          >
            <span className="block truncate">{displayText}</span>
          </ListboxButton>

          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center gap-1 pr-2.5">
            {hasSelection && (
              <button
                type="button"
                aria-label={`Limpar ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange([]);
                }}
                className="pointer-events-auto rounded-md p-0.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-200 cursor-pointer"
              >
                <XMarkIcon className="h-3.5 w-3.5" />
              </button>
            )}
            <ChevronUpDownIcon
              className="h-4 w-4 text-neutral-500"
              aria-hidden="true"
            />
          </div>

          <ListboxOptions
            anchor={{ to: "bottom start", gap: 6, padding: 8 }}
            modal={false}
            transition
            className="z-50 max-h-60 w-[var(--button-width)] overflow-auto custom-scrollbar rounded-xl border border-neutral-800 bg-neutral-900 p-1 text-xs shadow-2xl transition duration-100 ease-out data-[closed]:scale-95 data-[closed]:opacity-0 focus:outline-none"
          >
            {options.length === 0 ? (
              <div className="px-3 py-2.5 text-center text-neutral-500">
                Nenhuma opção disponível
              </div>
            ) : (
              options.map((option) => (
                <ListboxOption
                  key={option}
                  value={option}
                  className="group/opt flex cursor-pointer select-none items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-neutral-300 transition-colors data-[focus]:bg-neutral-800 data-[focus]:text-white"
                >
                  <span className="block truncate font-normal group-data-[selected]/opt:font-semibold group-data-[selected]/opt:text-white">
                    {option}
                  </span>
                  <CheckIcon
                    className="invisible h-3.5 w-3.5 shrink-0 text-neutral-100 group-data-[selected]/opt:visible"
                    aria-hidden="true"
                  />
                </ListboxOption>
              ))
            )}
          </ListboxOptions>
        </div>
      </Listbox>
    </div>
  );
}

export function resolveFilterLabel<T>(
  filter: FilterOption<T>,
  columns?: Column<T>[]
): string {
  if (filter.label) return filter.label;
  const matchedCol = columns?.find((c) => c.key === filter.columnKey);
  if (matchedCol?.label) return matchedCol.label;
  return String(filter.columnKey);
}

export default function DataGridFilter<T>({
  config,
  columns,
  pendingFilters,
  addFilter,
  data,
}: Readonly<Props<T>>) {
  return (
    <div className="flex flex-col gap-4">
      {config.map((filter) => {
        const label = resolveFilterLabel(filter, columns);

        switch (filter.type) {
          case "select": {
            const options = [
              ...new Set(
                data
                  .map((item) => item[filter.columnKey])
                  .filter((val) => val !== null && val !== undefined && String(val).trim() !== "")
                  .map((val) => String(val))
              ),
            ].sort((a, b) => a.localeCompare(b, "pt-BR"));

            const current = pendingFilters[filter.columnKey];
            const selectedOptions = Array.isArray(current) ? current : [];

            return (
              <SelectFilter
                key={String(filter.columnKey)}
                label={label}
                placeholder={filter.placeholder}
                options={options}
                selectedOptions={selectedOptions}
                onChange={(value) => addFilter(filter.columnKey, value)}
              />
            );
          }

          case "date": {
            const current = pendingFilters[filter.columnKey];
            const dateValue: DateRange | undefined = isDateRangeValue(current)
              ? { from: current.from, to: current.to }
              : undefined;

            return (
              <DateRangePicker
                key={String(filter.columnKey)}
                label={label}
                placeholder={filter.placeholder}
                value={dateValue}
                onChange={(range) =>
                  addFilter(
                    filter.columnKey,
                    range ? { from: range.from, to: range.to } : null
                  )
                }
              />
            );
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
