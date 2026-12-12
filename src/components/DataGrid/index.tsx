import { GridService } from "@/hooks/useDataGrid";
import DataGridToolbar from "../DataGridToolbar";
import DataGridTable from "../DataGridTable";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";

interface Props<T> {
  gridService: GridService<T>;
}

export default function DataGrid<T>({ gridService }: Readonly<Props<T>>) {
  const {
    data,
    rawData,
    totalItems,
    page,
    pageSize,
    handlePageChange,
    searchTerm,
    pendingFilters,
    appliedFilters,
    addFilter,
    setSearchTerm,
    applyFilters,
    clearFilters,
    removeFilter,
    resetPendingFilters,
    columns,
    filters,
    onRowClick,
    searchBar,
  } = gridService;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex h-full flex-col">
      <DataGridToolbar
        searchBar={searchBar}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        columns={columns}
        filters={filters}
        pendingFilters={pendingFilters}
        appliedFilters={appliedFilters}
        addFilter={addFilter}
        applyFilters={applyFilters}
        clearFilters={clearFilters}
        removeFilter={removeFilter}
        resetPendingFilters={resetPendingFilters}
        data={rawData}
      />

      <DataGridTable
        columns={columns}
        data={data}
        pageSize={pageSize}
        searchTerm={searchTerm}
        onRowClick={onRowClick}
      />

      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800/70 pt-4 text-xs text-neutral-400">
          <span className="tabular-nums">
            Mostrando <span className="font-medium text-neutral-200">{startItem} – {endItem}</span> de{" "}
            <span className="font-medium text-neutral-200">{totalItems}</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900/60 px-2.5 py-1.5 font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Anterior
            </button>
            <span className="px-2 tabular-nums text-neutral-500">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-800 bg-neutral-900/60 px-2.5 py-1.5 font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              Próxima
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
