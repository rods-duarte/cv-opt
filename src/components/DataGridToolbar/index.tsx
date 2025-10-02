import { Fragment } from "react";
import { Popover, PopoverButton, Transition, PopoverPanel } from "@headlessui/react";
import { MagnifyingGlassIcon, AdjustmentsHorizontalIcon } from "@heroicons/react/24/solid";
import Button from "../Button";
import DataGridFilter from "../DataGridFilter";
import { GridService } from "@/hooks/useDataGrid";

interface Props<T> {
    setSearchTerm: GridService<T>["setSearchTerm"];
    filters: GridService<T>["filters"];
    pendingFilters: GridService<T>["pendingFilters"];
    appliedFilters: GridService<T>["appliedFilters"];
    addFilter: GridService<T>["addFilter"];
    applyFilters: GridService<T>["applyFilters"];
    data: GridService<T>["data"];
}

export default function DataGridToolbar<T>({
    setSearchTerm,
    filters,
    pendingFilters,
    appliedFilters,
    addFilter,
    applyFilters,
    data
}: Readonly<Props<T>>) {
    return (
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
                      <PopoverButton as={Fragment}>
                        <Button className="hover:bg-red-500">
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
                          <div className="rounded-lg border border-neutral-700 shadow-lg ring-1 ring-black ring-opacity-5">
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
                    </Popover>
        
                    <Button onClick={applyFilters} className="whitespace-nowrap">
                      Aplicar Filtros
                    </Button>
                  </div>
                )}
              </section>
    )
}