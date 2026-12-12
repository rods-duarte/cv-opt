import { FilterOption } from "@/components/DataGridFilter";
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import dayjs from "dayjs";

export type DateRangeFilterValue = { from?: Date; to?: Date };
export type FilterValue =
  | string[]
  | DateRangeFilterValue
  | string
  | number
  | null
  | undefined;
export type FiltersMap<T> = Partial<Record<keyof T, FilterValue>>;

interface DataGridConfig<T> {
  initialPage?: number;
  initialPageSize?: number;
  initialData: T[];
  columns: Column<T>[];
  filters?: FilterOption<T>[];
  searchBar?: boolean;
  onRowClick?: (row: T) => void;
}

export interface GridService<T> {
  data: T[];
  rawData: T[];
  totalItems: number;
  loading: boolean;
  page: number;
  pageSize: number;
  columns: Column<T>[];
  filters?: FilterOption<T>[];
  searchBar?: boolean;
  handlePageChange: (newPage: number) => void;
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  appliedFilters: FiltersMap<T>;
  pendingFilters: FiltersMap<T>;
  setData: Dispatch<SetStateAction<T[]>>;
  applyFilters: () => void;
  clearFilters: () => void;
  removeFilter: (key: keyof T) => void;
  resetPendingFilters: () => void;
  addFilter: (key: keyof T, value: FilterValue) => void;
  onRowClick?: (row: T) => void;
}

export enum ColumnType {
  TEXT = "text",
  DATE = "date",
  CHOICE = "choice",
}

export interface BaseColumn<T> {
  key: keyof T;
  label: string;
}

export interface ChoiceOption {
  value: string;
  label?: string;
  color: string;
}

export interface ChoiceColumn<T> extends BaseColumn<T> {
  options: ChoiceOption[];
  type: ColumnType.CHOICE;
  onSelect?: (row: T, newValue: string) => void | Promise<void>;
}

export interface DateColumn<T> extends BaseColumn<T> {
  type: ColumnType.DATE;
}

export interface TextColumn<T> extends BaseColumn<T> {
  type: ColumnType.TEXT;
  multiline?: boolean;
  truncate?: boolean;
  maxWidth?: number;
  renderValue?: (row: T) => string;
}

export type Column<T> = TextColumn<T> | DateColumn<T> | ChoiceColumn<T>;

export function isDateRangeValue(value: FilterValue): value is DateRangeFilterValue {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    ("from" in value || "to" in value)
  );
}

export function isActiveFilterValue(value: FilterValue): boolean {
  if (value === null || value === undefined || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  if (isDateRangeValue(value)) return Boolean(value.from || value.to);
  return true;
}

export default function useDataGrid<T>({
  initialPage = 1,
  initialPageSize = 10,
  searchBar = true,
  initialData,
  columns,
  filters,
  onRowClick,
}: DataGridConfig<T>) {
  const [data, setData] = useState<T[]>(initialData);
  const [page, setPage] = useState<number>(initialPage);
  const loading = false;
  const pageSize = initialPageSize;

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [appliedFilters, setAppliedFilters] = useState<FiltersMap<T>>({});
  const [pendingFilters, setPendingFilters] = useState<FiltersMap<T>>({});

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const filteredData = useMemo(() => {
    let result = [...data];

    if (searchTerm) {
      const normalizedSearch = searchTerm.toLowerCase();
      result = result.filter((item) =>
        Object.values(item as object).some((value) =>
          String(value ?? "").toLowerCase().includes(normalizedSearch)
        )
      );
    }

    (Object.entries(appliedFilters) as [keyof T, FilterValue][]).forEach(
      ([key, value]) => {
        if (!isActiveFilterValue(value)) return;

        if (isDateRangeValue(value)) {
          const fromDate = value.from ? dayjs(value.from).startOf("day") : null;
          const toDate = value.to ? dayjs(value.to).endOf("day") : null;

          result = result.filter((item) => {
            const itemDateValue = item[key];
            if (!itemDateValue) return false;

            const itemDate = dayjs(String(itemDateValue));
            if (!itemDate.isValid()) return false;

            const isAfterFrom = fromDate
              ? itemDate.isAfter(fromDate) || itemDate.isSame(fromDate, "day")
              : true;
            const isBeforeTo = toDate
              ? itemDate.isBefore(toDate) || itemDate.isSame(toDate, "day")
              : true;

            return isAfterFrom && isBeforeTo;
          });
        } else if (Array.isArray(value)) {
          result = result.filter((item) =>
            value.includes(String(item[key] ?? ""))
          );
        } else {
          result = result.filter((item) => item[key] === value);
        }
      }
    );

    return result;
  }, [data, searchTerm, appliedFilters]);

  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, appliedFilters]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(filteredData.length / pageSize));
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [filteredData.length, page, pageSize]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const applyFilters = useCallback(() => {
    setAppliedFilters(pendingFilters);
  }, [pendingFilters]);

  const clearFilters = useCallback(() => {
    setPendingFilters({});
    setAppliedFilters({});
  }, []);

  const removeFilter = useCallback((key: keyof T) => {
    setPendingFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setAppliedFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const resetPendingFilters = useCallback(() => {
    setPendingFilters(appliedFilters);
  }, [appliedFilters]);

  const addFilter = useCallback((key: keyof T, value: FilterValue) => {
    const normalizedValue = isActiveFilterValue(value) ? value : null;

    setPendingFilters((prev) => {
      const next = { ...prev };
      if (normalizedValue === null) {
        delete next[key];
      } else {
        next[key] = normalizedValue;
      }
      return next;
    });
  }, []);

  const gridService = useMemo<GridService<T>>(
    () => ({
      data: paginatedData,
      rawData: data,
      totalItems: filteredData.length,
      searchBar,
      setData,
      loading,
      page,
      pageSize,
      handlePageChange,
      searchTerm,
      setSearchTerm,
      appliedFilters,
      pendingFilters,
      applyFilters,
      clearFilters,
      removeFilter,
      resetPendingFilters,
      addFilter,
      columns,
      filters,
      onRowClick,
    }),
    [
      paginatedData,
      data,
      filteredData.length,
      searchBar,
      loading,
      page,
      pageSize,
      handlePageChange,
      searchTerm,
      appliedFilters,
      pendingFilters,
      applyFilters,
      clearFilters,
      removeFilter,
      resetPendingFilters,
      addFilter,
      columns,
      filters,
      onRowClick,
    ]
  );

  return gridService;
}
