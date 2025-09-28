import { ColumnType, GridService } from "@/hooks/useDataGrid";
import DataGridCell from "../DataGridCell";
import {
  Popover,
  PopoverButton,
  Transition,
  PopoverPanel,
} from "@headlessui/react";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
} from "@heroicons/react/24/solid";
import { Fragment } from "react";
import DataGridFilter from "../DataGridFilter";
import Button from "../Button";

interface Props<T> {
  gridService: GridService<T>;
}

export default function DataGrid<T>({
  gridService,
}: Readonly<Props<T>>) {
  const {
    data,
    searchTerm,
    pendingFilters,
    appliedFilters,
    addFilter,
    setSearchTerm,
    applyFilters,
    columns,
    filters,
  } = gridService;

  if (data?.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center text-neutral-400">
        Nenhum dado disponível
      </div>
    );
  }

  return (
    <div>
      {/* Filter Section */}
      <section className="mt-6 flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Campo de Busca */}
        <div className="relative w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="h-5 w-5 text-neutral-400" />
          </div>
          <input
            id="search-input"
            type="search"
            placeholder="Buscar por título, empresa..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-full border border-neutral-700 bg-neutral-800 p-2.5 pl-10 text-white placeholder-neutral-500 focus:border-sky-500 focus:ring-sky-500"
          />
        </div>

        {/* Botões de Filtro */}
        {filters && filters.length > 0 && (
          <div className="flex items-center gap-2">
            <Popover className="relative">
              {({ open }) => (
                <>
                  <PopoverButton as={Fragment}>
                    <Button>
                      <AdjustmentsHorizontalIcon className="mr-2 h-5 w-5" />
                      Filtros
                    </Button>
                  </PopoverButton>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <PopoverPanel className="absolute right-0 z-10 mt-2 w-screen max-w-sm transform px-4 sm:px-0">
                      <div className="overflow-hidden rounded-lg border border-neutral-700 shadow-lg ring-1 ring-black ring-opacity-5">
                        <div className="relative bg-neutral-800/80 p-4 backdrop-blur-lg">
                          <DataGridFilter
                            config={filters}
                            pendingFilters={pendingFilters}
                            appliedFilters={appliedFilters}
                            addFilter={addFilter}
                            data={data}
                          />
                        </div>
                      </div>
                    </PopoverPanel>
                  </Transition>
                </>
              )}
            </Popover>

            <Button onClick={applyFilters} className="whitespace-nowrap">
              Aplicar Filtros
            </Button>
          </div>
        )}
      </section>

      {/* Data Grid Section */}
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
                      col.options.find(
                        (option) => option.value === row[col.key]
                      )?.color || "gray";
                    customStyle = `inline-block flex justify-center items-center text-sm font-medium rounded-full ${colorsMap[color]} px-3 py-1 text-white w-full text-center`;
                  }

                  if (col.type === ColumnType.DATE) {
                    const dateValue = new Date(String(row[col.key]));
                    const formattedDate = isNaN(dateValue.getTime())
                      ? "Invalid Date"
                      : dateValue.toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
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
    </div>
  );
}
