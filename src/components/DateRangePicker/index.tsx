"use client";

import { DateRange, DayPicker } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import dayjs from "dayjs";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { CalendarIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface Props {
  label: string;
  value?: DateRange;
  onChange: (range: DateRange | undefined) => void;
  placeholder?: string;
}

export default function DateRangePicker({
  label,
  value,
  onChange,
  placeholder = "Selecione o período",
}: Readonly<Props>) {
  const hasValue = Boolean(value?.from || value?.to);

  let displayValue = placeholder;
  if (value?.from) {
    displayValue = value.to
      ? `${dayjs(value.from).format("DD/MM/YY")} – ${dayjs(value.to).format("DD/MM/YY")}`
      : dayjs(value.from).format("DD/MM/YY");
  }

  const selectLastDays = (days: number) => {
    const to = new Date();
    const from = dayjs(to).subtract(days - 1, "day").toDate();
    onChange({ from, to });
  };

  return (
    <div className="w-full">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
        {label}
      </span>
      <Popover className="relative">
        <div className="relative">
          <PopoverButton
            className={`relative flex w-full cursor-pointer items-center justify-between rounded-xl border border-neutral-800 bg-neutral-950/70 py-2.5 pl-3.5 text-left text-xs font-medium transition-colors hover:border-neutral-700 focus:border-neutral-500 focus:outline-none ${
              hasValue ? "pr-14 text-neutral-100" : "pr-10 text-neutral-500"
            }`}
          >
            <span className="block truncate">{displayValue}</span>
          </PopoverButton>

          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center gap-1 pr-2.5">
            {hasValue && (
              <button
                type="button"
                aria-label={`Limpar ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(undefined);
                }}
                className="pointer-events-auto rounded-md p-0.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-200 cursor-pointer"
              >
                <XMarkIcon className="h-3.5 w-3.5" />
              </button>
            )}
            <CalendarIcon
              className="h-4 w-4 text-neutral-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <PopoverPanel
          anchor={{ to: "bottom start", gap: 8, padding: 12 }}
          modal={false}
          transition
          className="z-50 custom-scrollbar rounded-2xl border border-neutral-800 bg-neutral-900 p-3 shadow-2xl transition duration-150 ease-out data-[closed]:scale-95 data-[closed]:opacity-0 focus:outline-none"
        >
          {({ close }) => (
            <div>
              <DayPicker
                mode="range"
                locale={ptBR}
                selected={value}
                onSelect={onChange}
                numberOfMonths={1}
                pagedNavigation
                className="phi-day-picker"
              />

              <div className="mt-2 flex items-center justify-between gap-2 border-t border-neutral-800/80 pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      selectLastDays(7);
                      close();
                    }}
                    className="rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1 text-[11px] font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white cursor-pointer"
                  >
                    7 dias
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      selectLastDays(30);
                      close();
                    }}
                    className="rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1 text-[11px] font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white cursor-pointer"
                  >
                    30 dias
                  </button>
                </div>

                {hasValue && (
                  <button
                    type="button"
                    onClick={() => onChange(undefined)}
                    className="rounded-lg px-2 py-1 text-[11px] font-medium text-neutral-400 transition-colors hover:text-neutral-100 cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>
          )}
        </PopoverPanel>
      </Popover>
    </div>
  );
}
