import { Box, FormControl, InputLabel, ListItemText, MenuItem, Select, Checkbox } from "@mui/material";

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
    type: 'select';
    options: any[];
}

interface DateFilter<T> extends BaseFilterOption<T> {
  type: 'date';
}

interface RangeFilter<T> extends BaseFilterOption<T> {
  type: 'range';
}

type FilterOption<T> = SelectFilterOption<T> | DateFilter<T> | RangeFilter<T>;

export default function DataGridFilter<T>({ config, pendingFilters, appliedFilters, addFilter }: Readonly<Props<T>>) {


    const SelectFilter = ({ columnKey, options }: { columnKey: keyof T; options: any[] }) => {
        return (
            <FormControl fullWidth size="small">
                <InputLabel>{String(columnKey)}</InputLabel>
                <Select
                    multiple
                    value={pendingFilters[columnKey] || []}
                    onChange={(e) => {
                        addFilter(columnKey, e.target.value)
                    }}
                    renderValue={(selected) => (selected as string[]).join(', ')}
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
        )
    }

    return (
        <Box>
            {config.map((filter) => {
                switch (filter.type) {
                    case 'select':
                        return (
                            <SelectFilter
                                key={filter.columnKey as string}
                                columnKey={filter.columnKey}
                                options={filter.options}
                            />
                        );
                    default:
                        return null;
                }
            })}
        </Box>
    )
}
