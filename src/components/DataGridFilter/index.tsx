import { Listbox, Transition, ListboxOptions, ListboxOption, ListboxButton } from "@headlessui/react";
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/20/solid";
import { Fragment } from "react";

interface Props<T> {
  config: FilterOption<T>[];
  appliedFilters: Partial<Record<keyof T, any>>;
  pendingFilters: Partial<Record<keyof T, any>>;
  addFilter: (key: keyof T, value: any) => void;
  data: T[];
}

interface BaseFilterOption<T> {
  columnKey: keyof T;
}

interface SelectFilterOption<T> extends BaseFilterOption<T> {
  type: "select";
}

interface DateFilter<T> extends BaseFilterOption<T> {
  type: "date";
}

interface RangeFilter<T> extends BaseFilterOption<T> {
  type: "range";
}

export type FilterOption<T> = SelectFilterOption<T> | DateFilter<T> | RangeFilter<T>;

export default function DataGridFilter<T>({
  config,
  pendingFilters,
  addFilter,
  data
}: Readonly<Props<T>>) {
  const SelectFilter = ({
    columnKey,
    options,
  }: {
    columnKey: keyof T;
    options: any[];
  }) => {
    const selectedOptions = pendingFilters[columnKey] || [];

    return (
      <div className="w-full">
        <Listbox
          value={selectedOptions}
          onChange={(value) => addFilter(columnKey, value)}
          multiple 
        >
          <div className="relative">
            <span className="mb-1 block text-sm font-medium text-neutral-400">
              {String(columnKey)}
            </span>
            <ListboxButton className="relative w-full cursor-default rounded-lg border border-neutral-700 bg-neutral-900 py-2 pl-3 pr-10 text-left text-white shadow-md transition-colors hover:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-500">
              <span className="block truncate">
                {selectedOptions.length > 0
                  ? selectedOptions.join(", ")
                  : "Todos"}
              </span>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                <ChevronUpDownIcon
                  className="h-5 w-5 text-gray-400"
                  aria-hidden="true"
                />
              </span>
            </ListboxButton>
            
            <Transition
              as={Fragment}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <ListboxOptions className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-neutral-700 bg-neutral-800 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                {options.map((option) => (
                  <ListboxOption
                    key={option}
                    value={option}
                    className={({ active }) =>
                      `relative cursor-default select-none py-2 pl-10 pr-4 ${
                        active ? "bg-sky-600 text-white" : "text-neutral-200"
                      }`
                    }
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? "font-medium" : "font-normal"
                          }`}
                        >
                          {option}
                        </span>
                        {selected ? (
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sky-400">
                            <CheckIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                        ) : null}
                      </>
                    )}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </Transition>
          </div>
        </Listbox>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {config.map((filter) => {
        switch (filter.type) {
          case "select": {
            const options = [...new Set(data.map((item) => item[filter.columnKey]))].filter(Boolean) as any[];
            
            return (
              <SelectFilter
                key={filter.columnKey as string}
                columnKey={filter.columnKey}
                options={options}
              />
            );
          }
          case "date":
            return (
              <div key={filter.columnKey as string} className="w-full rounded-lg border border-dashed border-neutral-700 bg-neutral-900/50 p-4 text-center text-neutral-500">
                <p className="font-medium">Filtro de Data: {String(filter.columnKey)}</p>
                <p className="text-sm">Implemente um componente de date picker aqui.</p>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}