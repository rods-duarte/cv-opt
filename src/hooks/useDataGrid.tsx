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

interface DataGridConfig<T> {
  initialPage?: number;
  initialPageSize?: number;
  initialData: T[];
  columns: Column<T>[];
  filters?: FilterOption<T>[];
}

export interface GridService<T> {
  data: T[];
  loading: boolean;
  page: number;
  pageSize: number;
  columns: Column<T>[];
  filters?: FilterOption<T>[];
  fetchData: (
    fetchCallback: (page: number, pageSize: number) => Promise<T[]>
  ) => Promise<void>;
  handlePageChange: (newPage: number) => void;
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  appliedFilters: Partial<T>;
  pendingFilters: Partial<T>;
  applyFilters: () => void;
  addFilter: (key: keyof T, value: any) => void;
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

export interface ChoiceColumn<T> extends BaseColumn<T> {
  options: { value: any; color: string }[];
  type: ColumnType.CHOICE;
}

export interface DateColumn<T> extends BaseColumn<T> {
  type: ColumnType.DATE;
}

export interface TextColumn<T> extends BaseColumn<T> {
  type: ColumnType.TEXT;
}

export type Column<T> = TextColumn<T> | DateColumn<T> | ChoiceColumn<T>;

export default function useDataGrid<T>({
  initialPage = 1,
  initialPageSize = 10,
  initialData,
  columns,
  filters,
}: DataGridConfig<T>) {
  const [data, setData] = useState<T[]>(initialData);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(initialPage);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);

  const [searchTerm, setSearchTerm] = useState<string>("");
  const [appliedFilters, setAppliedFilters] = useState<Partial<T>>({});
  const [pendingFilters, setPendingFilters] = useState<Partial<T>>({});

  useEffect(() => {
    console.log("🚀 ~ useDataGrid ~ pendingFilters:", pendingFilters);
  }, [pendingFilters]);

  useEffect(() => {
    console.log("🚀 ~ useDataGrid ~ appliedFilters:", appliedFilters);
  }, [appliedFilters]);

  const filteredData = useMemo(() => {
    let result = [...data];

    if (searchTerm) {
      result = result.filter((item) => {
        return Object.values(item as object).some((value) =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    console.log("🚀 ~ useDataGrid ~ appliedFilters:", appliedFilters);
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (value) {
        // Type guard for range filter objects
        if (
          typeof value === "object" &&
          value !== null &&
          ("from" in value || "to" in value)
        ) {
          const { from, to } = value as { from?: Date; to?: Date };

          const fromDate = from ? dayjs(from).startOf("day") : null;
          console.log("🚀 ~ useDataGrid ~ fromDate:", fromDate)
          const toDate = to ? dayjs(to).endOf("day") : null;
          console.log("🚀 ~ useDataGrid ~ toDate:", toDate)

          result = result.filter((item) => {
            const itemDateValue = item[key as keyof T];
            console.log("🚀 ~ useDataGrid ~ itemDateValue:", itemDateValue)
            if (!itemDateValue) return false; 

            const itemDate = dayjs(String(itemDateValue));
            console.log("🚀 ~ useDataGrid ~ itemDate:", itemDate)
            if (!itemDate.isValid()) return false; 

            const isAfterFrom = fromDate ? itemDate.isAfter(fromDate)|| itemDate.isSame(fromDate, 'day') : true;
            const isBeforeTo = toDate ? itemDate.isBefore(toDate)|| itemDate.isSame(toDate, 'day') : true;

            return isAfterFrom && isBeforeTo;
          });
        } else if (Array.isArray(value)) {
          result = result.filter((item) =>
            value.includes(item[key as keyof T])
          );
        } else {
          result = result.filter((item) => item[key as keyof T] === value);
        }
      }
    });

    return result;
  }, [data, searchTerm, appliedFilters]);

  const fetchData = useCallback(
    async (fetchCallback: (page: number, pageSize: number) => Promise<T[]>) => {
      setLoading(true);
      try {
        const result = await fetchCallback(page, pageSize);
        setData(result);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize]
  );

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const applyFilters = useCallback(() => {
    console.log("Applying filters:", pendingFilters);
    setAppliedFilters(pendingFilters);
  }, [pendingFilters]);

  const addFilter = useCallback((key: keyof T, value: any) => {
    if (Array.isArray(value) && value.length === 0) {
      value = null;
    }

    setPendingFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const gridService = useMemo<GridService<T>>(
    () => ({
      data: filteredData,
      loading,
      page,
      pageSize,
      fetchData,
      handlePageChange,
      searchTerm,
      setSearchTerm,
      appliedFilters,
      pendingFilters,
      applyFilters,
      addFilter,
      columns,
      filters,
    }),
    [
      filteredData,
      loading,
      page,
      pageSize,
      fetchData,
      handlePageChange,
      searchTerm,
      setSearchTerm,
      appliedFilters,
      pendingFilters,
      applyFilters,
      addFilter,
    ]
  );

  return gridService;
}
