import {
  Box,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  Checkbox,
  Typography,
} from "@mui/material";
import { DateField } from "@mui/x-date-pickers/DateField";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from "dayjs";
import DatePickerValue from "../DatePickerValue";
import { useEffect, useState } from "react";

interface Props<T> {
  config: FilterOption<T>[];
  appliedFilters: Partial<Record<keyof T, any>>;
  pendingFilters: Partial<Record<keyof T, any>>;
  addFilter: (key: keyof T, value: any) => void;
}

interface BaseFilterOption<T> {
  columnKey: keyof T;
}

interface SelectFilterOption<T> extends BaseFilterOption<T> {
  type: "select";
  options: any[];
}

interface DateFilter<T> extends BaseFilterOption<T> {
  type: "date";
}

interface RangeFilter<T> extends BaseFilterOption<T> {
  type: "range";
}

type FilterOption<T> = SelectFilterOption<T> | DateFilter<T> | RangeFilter<T>;

export default function DataGridFilter<T>({
  config,
  pendingFilters,
  appliedFilters,
  addFilter,
}: Readonly<Props<T>>) {
  const SelectFilter = ({
    columnKey,
    options,
  }: {
    columnKey: keyof T;
    options: any[];
  }) => {
    return (
      <FormControl fullWidth size="small">
        <InputLabel>{String(columnKey)}</InputLabel>
        <Select
          multiple
          value={pendingFilters[columnKey] || []}
          onChange={(e) => {
            addFilter(columnKey, e.target.value);
          }}
          renderValue={(selected) => (selected as string[]).join(", ")}
          MenuProps={{
            disableScrollLock: true,
          }}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              <Checkbox checked={pendingFilters[columnKey]?.includes(option)} />
              <ListItemText primary={option} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  };

  const DateFilter = ({ columnKey }: { columnKey: keyof T }) => {
    const [startValue, setStartValue] = useState<Dayjs | null>(null);
    const [endValue, setEndValue] = useState<Dayjs | null>(null);

    useEffect(() => {
      const filter = pendingFilters[columnKey] || { startDate: null, endDate: null };
      let shouldUpdate = false;

      if (startValue?.isValid()) {
        filter.startDate = startValue;
        shouldUpdate = true;
      }

      if (endValue?.isValid()) {
        filter.endDate = endValue;
        shouldUpdate = true;
      }

      if (shouldUpdate) addFilter(columnKey, filter);
    }, [startValue, endValue]);

    return (
      <Box>
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="left"
          marginBlockEnd={1}
        >
          {String(columnKey)}
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
          <DatePicker
            label="start date"
            value={startValue}
            onChange={(newValue) => {
              setStartValue(newValue);
            }}
            format="DD/MM/YYYY"
          />
          <DatePicker
            label="end date"
            value={endValue}
            onChange={(newValue) => {
              setEndValue(newValue);
            }}
            format="DD/MM/YYYY"
            sx={{ maxHeight: 40 }}
          />
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {config.map((filter) => {
        switch (filter.type) {
          case "select":
            return (
              <SelectFilter
                key={filter.columnKey as string}
                columnKey={filter.columnKey}
                options={filter.options}
              />
            );
          case "date":
            return (
              <DateFilter
                key={filter.columnKey as string}
                columnKey={filter.columnKey}
              />
            );
          default:
            return null;
        }
      })}
    </Box>
  );
}
