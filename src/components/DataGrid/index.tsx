import { GridService } from "@/hooks/useDataGrid";
import DataGridToolbar from "../DataGridToolbar";
import DataGridTable from "../DataGridTable";

interface Props<T> {
  gridService: GridService<T>;
}

export default function DataGrid<T>({ gridService }: Readonly<Props<T>>) {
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
    onRowClick
  } = gridService;

  return (
    <div>
      {/* Filter Section */}
      <DataGridToolbar
        setSearchTerm={setSearchTerm}
        filters={filters}
        pendingFilters={pendingFilters}
        appliedFilters={appliedFilters}
        addFilter={addFilter}
        applyFilters={applyFilters}
        data={data}
      />

      {/* Data Grid Section */}
      <DataGridTable columns={columns} data={data} searchTerm={searchTerm} onRowClick={onRowClick} />
    </div>
  );
}
