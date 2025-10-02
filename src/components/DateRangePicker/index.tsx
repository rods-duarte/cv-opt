"use client";

import { Fragment, useState } from "react";
import { DateRange, DayPicker } from "react-day-picker";
import dayjs from "dayjs";
import {
  Popover,
  PopoverButton,
  Transition,
  PopoverPanel,
} from "@headlessui/react";
import {
  CalendarIcon,
} from "@heroicons/react/24/solid";

interface Props {
  label: string;
  onChange: (range: DateRange | undefined) => void;
  initialRange?: DateRange;
}

export default function DateRangePicker({
  label,
  onChange,
  initialRange,
}: Readonly<Props>) {
  const [range, setRange] = useState<DateRange | undefined>(initialRange);

  const customClassNames = {
    button_next:
      "hover:bg-neutral-700 p-1 rounded-full cursor-pointer transition-colors",
    button_previous:
      "hover:bg-neutral-700 p-1 rounded-full cursor-pointer transition-colors",
    chevron: "fill-white",
    range_start:
      "bg-red-500 text-white border-none rounded-l-full hover:bg-red-600",
    range_end: "bg-red-500 text-white border-none rounded-r-full",
    range_middle: "bg-gray-500 border-none",
    day_button: "border-none cursor-pointer",
    today: "text-blue-500",
  };

  const handleRangeSelect = (newRange: DateRange | undefined) => {
    setRange(newRange);
    onChange(newRange);
  };

  let displayValue = "Selecione o intervalo";
  if (range?.from) {
    if (range.to) {
      displayValue = `${dayjs(range.from).format("DD/MM/YY")} - ${dayjs(
        range.to
      ).format("DD/MM/YY")}`;
    } else {
      displayValue = dayjs(range.from).format("DD/MM/YY");
    }
  }

  return (
    <div className="w-full">
      <span className="mb-1 block text-sm font-medium text-neutral-400">
        {label}
      </span>
      <Popover className="relative">
        <PopoverButton className="relative w-full cursor-default rounded-lg border border-neutral-700 bg-neutral-900 py-2 pl-3 pr-10 text-left text-white shadow-md transition-colors hover:border-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-500">
          <span className="block truncate">{displayValue}</span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
            <CalendarIcon
              className="h-5 w-5 text-gray-400"
              aria-hidden="true"
            />
          </span>
        </PopoverButton>
        <Transition as={Fragment}>
          <PopoverPanel className="absolute z-20 bottom-full left-0 mb-2 rounded-md border border-neutral-700 bg-neutral-800 shadow-lg">
            <DayPicker
              mode="range"
              selected={range}
              onSelect={handleRangeSelect}
              numberOfMonths={1}
              pagedNavigation
              className="p-2"
              classNames={customClassNames}
            />
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  );
}
