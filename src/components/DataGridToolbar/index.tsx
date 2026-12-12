import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";
import dayjs from "dayjs";
import DataGridFilter, { resolveFilterLabel } from "../DataGridFilter";
import {
  FilterValue,
  GridService,
  isActiveFilterValue,
  isDateRangeValue,
} from "@/hooks/useDataGrid";

interface Props<T> {
  searchBar: GridService<T>["searchBar"];
  searchTerm: GridService<T>["searchTerm"];
  setSearchTerm: GridService<T>["setSearchTerm"];
  columns: GridService<T>["columns"];
  filters: GridService<T>["filters"];
  pendingFilters: GridService<T>["pendingFilters"];
  appliedFilters: GridService<T>["appliedFilters"];
  addFilter: GridService<T>["addFilter"];
  applyFilters: GridService<T>["applyFilters"];
  clearFilters: GridService<T>["clearFilters"];
  removeFilter: GridService<T>["removeFilter"];
  resetPendingFilters: GridService<T>["resetPendingFilters"];
  data: GridService<T>["rawData"];
}

function formatFilterChipValue(value: FilterValue): string {
  if (Array.isArray(value)) {
    if (value.length <= 2) return value.join(", ");
    return `${value[0]} +${value.length - 1}`;
  }
  if (isDateRangeValue(value)) {
    if (value.from && value.to) {
      return `${dayjs(value.from).format("DD/MM/YY")} – ${dayjs(value.to).format("DD/MM/YY")}`;
    }
    if (value.from) return `A partir de ${dayjs(value.from).format("DD/MM/YY")}`;
    if (value.to) return `Até ${dayjs(value.to).format("DD/MM/YY")}`;
  }
  return String(value ?? "");
}

export default function DataGridToolbar<T>({
  searchBar,
  searchTerm,
  setSearchTerm,
  columns,
  filters,
  pendingFilters,
  appliedFilters,
  addFilter,
  applyFilters,
  clearFilters,
  removeFilter,
  resetPendingFilters,
  data,
}: Readonly<Props<T>>) {
  const hasFilters = Boolean(filters && filters.length > 0);
  if (!searchBar && !hasFilters) {
    return null;
  }

  const activeFilterEntries = (
    Object.entries(appliedFilters) as [keyof T, FilterValue][]
  ).filter(([, value]) => isActiveFilterValue(value));

  const pendingCount = (
    Object.values(pendingFilters) as FilterValue[]
  ).filter(isActiveFilterValue).length;

  const activeCount = activeFilterEntries.length;

  return (
    <section className="mb-4 mt-2 space-y-3">
      <div className="flex flex-col items-stretch justify-between gap-3 md:flex-row md:items-center">
        {/* Campo de Busca */}
        {searchBar && (
          <div className="relative w-full md:max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <MagnifyingGlassIcon className="h-4 w-4 text-neutral-500" />
            </div>
            <input
              id="search-input"
              type="text"
              value={searchTerm}
              placeholder="Buscar por título, empresa..."
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full rounded-xl border border-neutral-800 bg-neutral-950/60 py-2.5 pl-10 pr-9 text-sm font-medium text-neutral-200 placeholder-neutral-500 outline-none transition-colors hover:border-neutral-700 focus:border-neutral-500 focus:bg-neutral-950 focus:ring-2 focus:ring-neutral-800"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setSearchTerm("")}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-500 transition-colors hover:text-neutral-200 cursor-pointer"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Popover de Filtros */}
        {hasFilters && filters && (
          <div className="flex w-full items-center justify-end gap-2 md:w-auto">
            <Popover className="relative w-full md:w-auto">
              <PopoverButton
                className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none md:w-auto ${
                  activeCount > 0
                    ? "border-neutral-600 bg-neutral-800/80 text-neutral-100 hover:bg-neutral-800"
                    : "border-neutral-800 bg-neutral-950/60 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-800/60 hover:text-white"
                }`}
              >
                <AdjustmentsHorizontalIcon className="h-4 w-4" />
                <span>Filtros</span>
                {activeCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-neutral-100 px-1.5 text-[11px] font-bold tabular-nums text-neutral-900">
                    {activeCount}
                  </span>
                )}
              </PopoverButton>

              <PopoverPanel
                anchor={{ to: "bottom end", gap: 8, padding: 12 }}
                modal={false}
                transition
                className="z-40 w-[min(calc(100vw-2rem),340px)] custom-scrollbar rounded-2xl border border-neutral-800 bg-neutral-900 shadow-2xl transition duration-150 ease-out data-[closed]:scale-95 data-[closed]:opacity-0 focus:outline-none"
              >
                {({ close }) => (
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between border-b border-neutral-800/80 px-5 py-3.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-200">
                        Filtros
                      </span>
                      {(pendingCount > 0 || activeCount > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            clearFilters();
                            close();
                          }}
                          className="text-xs font-medium text-neutral-400 transition-colors hover:text-neutral-100 cursor-pointer"
                        >
                          Limpar tudo
                        </button>
                      )}
                    </div>

                    <div className="p-5">
                      <DataGridFilter
                        config={filters}
                        columns={columns}
                        pendingFilters={pendingFilters}
                        addFilter={addFilter}
                        data={data}
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-neutral-800/80 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          resetPendingFilters();
                          close();
                        }}
                        className="rounded-xl border border-neutral-800 bg-transparent px-3.5 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-neutral-700 hover:bg-neutral-800/60 hover:text-neutral-200 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyFilters();
                          close();
                        }}
                        className="rounded-xl bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-900 transition-colors hover:bg-white cursor-pointer"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                )}
              </PopoverPanel>
            </Popover>
          </div>
        )}
      </div>

      {/* Chips de filtros ativos */}
      {activeCount > 0 && filters && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilterEntries.map(([key, value]) => {
            const filterConfig = filters.find((f) => f.columnKey === key);
            const label = filterConfig
              ? resolveFilterLabel(filterConfig, columns)
              : String(key);

            return (
              <span
                key={String(key)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1 text-xs text-neutral-300"
              >
                <span className="text-neutral-500">{label}:</span>
                <span className="font-medium text-neutral-100">
                  {formatFilterChipValue(value)}
                </span>
                <button
                  type="button"
                  aria-label={`Remover filtro ${label}`}
                  onClick={() => removeFilter(key)}
                  className="ml-0.5 rounded p-0.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-100 cursor-pointer"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </span>
            );
          })}

          <button
            type="button"
            onClick={clearFilters}
            className="px-1.5 py-1 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-200 cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      )}
    </section>
  );
}
