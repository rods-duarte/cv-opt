import { Fragment } from "react";
import { Popover, PopoverButton, Transition, PopoverPanel } from "@headlessui/react";
import { MagnifyingGlassIcon, AdjustmentsHorizontalIcon } from "@heroicons/react/24/solid";
import Button from "../Button";
import DataGridFilter from "../DataGridFilter";
import { GridService } from "@/hooks/useDataGrid";

interface Props<T> {
    searchBar: GridService<T>["searchBar"];
    setSearchTerm: GridService<T>["setSearchTerm"];
    filters: GridService<T>["filters"];
    pendingFilters: GridService<T>["pendingFilters"];
    appliedFilters: GridService<T>["appliedFilters"];
    addFilter: GridService<T>["addFilter"];
    applyFilters: GridService<T>["applyFilters"];
    data: GridService<T>["data"];
}

export default function DataGridToolbar<T>({
    searchBar,
    setSearchTerm,
    filters,
    pendingFilters,
    appliedFilters,
    addFilter,
    applyFilters,
    data
}: Readonly<Props<T>>) {
    const hasFilters = Boolean(filters && filters.length > 0);
    if (!searchBar && !hasFilters) {
        return null;
    }

    return (
        <section className="mb-4 flex flex-col items-center justify-between gap-4 md:flex-row mt-2">
            {/* Campo de Busca */}
            {searchBar && (
                <div className="relative w-full md:max-w-md">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                        <MagnifyingGlassIcon className="h-4 w-4 text-neutral-500" />
                    </div>
                    <input
                        id="search-input"
                        type="search"
                        placeholder="Buscar por título, empresa..."
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full rounded-xl border border-neutral-800 bg-neutral-900/50 py-2.5 pl-11 pr-4 text-sm font-medium text-neutral-200 placeholder-neutral-500 outline-none transition-colors hover:border-neutral-700 focus:border-neutral-500 focus:bg-neutral-900 focus:ring-4 focus:ring-neutral-800/50"
                    />
                </div>
            )}

            {/* Botões de Filtro */}
            {filters && filters.length > 0 && (
                <div className="flex w-full items-center gap-3 md:w-auto">
                    <Popover className="relative w-full md:w-auto">
                        <PopoverButton as={Fragment}>
                            <Button className="w-full md:w-auto !bg-neutral-900/50 !text-neutral-300 !border !border-neutral-800 hover:!border-neutral-600 hover:!bg-neutral-800 hover:!text-white">
                                <AdjustmentsHorizontalIcon className="mr-2 h-4 w-4" />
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
                            <PopoverPanel className="absolute right-0 z-20 mt-2 w-screen max-w-sm transform px-4 sm:px-0">
                                <div className="overflow-hidden rounded-2xl border border-neutral-700/60 bg-neutral-900/95 shadow-2xl backdrop-blur-xl">
                                    <div className="p-5">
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

                    <Button onClick={applyFilters} className="w-full whitespace-nowrap md:w-auto">
                        Aplicar
                    </Button>
                </div>
            )}
        </section>
    );
}