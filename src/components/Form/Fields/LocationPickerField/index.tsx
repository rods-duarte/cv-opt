"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from "@headlessui/react";
import {
  CheckIcon,
  ChevronUpDownIcon,
  MapPinIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";

interface LocationPickerFieldProps {
  formId: string;
  id: string;
  label: string;
  value: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
  onChange: (name: string, value: string) => void;
  canEdit: boolean;
}

interface IbgeMunicipio {
  nome: string;
  microrregiao?: {
    mesorregiao?: {
      UF?: {
        sigla?: string;
      };
    };
  } | null;
  "regiao-imediata"?: {
    "regiao-intermediaria"?: {
      UF?: {
        sigla?: string;
      };
    };
  } | null;
}

const IBGE_API_URL =
  "https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome";
const STORAGE_KEY = "ibge_municipios_v1";
const MAX_RESULTS = 30;
const EXTRA_LOCATIONS = ["Remoto"];

let memoryCache: string[] | null = null;
let inflightPromise: Promise<string[]> | null = null;

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

async function loadLocations(): Promise<string[]> {
  if (memoryCache) return memoryCache;

  try {
    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Ignore invalid cache
  }

  if (inflightPromise) return inflightPromise;

  inflightPromise = fetch(IBGE_API_URL)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const municipios: IbgeMunicipio[] = await response.json();
      const formatted = municipios
        .map((m) => {
          const uf =
            m.microrregiao?.mesorregiao?.UF?.sigla ||
            m["regiao-imediata"]?.["regiao-intermediaria"]?.UF?.sigla;
          return uf ? `${m.nome}, ${uf}` : m.nome;
        })
        .filter(Boolean);

      const unique = Array.from(new Set([...EXTRA_LOCATIONS, ...formatted]));
      memoryCache = unique;

      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
      } catch {
        // Ignore storage errors
      }

      return unique;
    })
    .catch((err) => {
      console.error("Error fetching municipios from IBGE API:", err);
      return EXTRA_LOCATIONS;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export default function LocationPickerField({
  formId,
  id,
  label,
  value = "",
  required,
  placeholder,
  error,
  onChange,
  canEdit,
}: Readonly<LocationPickerFieldProps>) {
  const htmlId = `${formId}-${id}`;
  const hasError = !!error;

  const [locations, setLocations] = useState<string[]>(
    () => memoryCache || EXTRA_LOCATIONS,
  );
  const [isLoading, setIsLoading] = useState<boolean>(!memoryCache);
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    if (memoryCache) {
      setLocations(memoryCache);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    loadLocations().then((list) => {
      if (!cancelled) {
        setLocations(list);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const indexedLocations = useMemo(
    () =>
      locations.map((loc) => ({ label: loc, normalized: normalizeText(loc) })),
    [locations],
  );

  const filteredLocations = useMemo(() => {
    const normalizedQuery = normalizeText(query);
    if (!normalizedQuery) {
      return indexedLocations.slice(0, MAX_RESULTS).map((item) => item.label);
    }

    const startsWithMatches: string[] = [];
    const includesMatches: string[] = [];

    for (const item of indexedLocations) {
      if (item.normalized.startsWith(normalizedQuery)) {
        startsWithMatches.push(item.label);
      } else if (item.normalized.includes(normalizedQuery)) {
        includesMatches.push(item.label);
      }
      if (startsWithMatches.length >= MAX_RESULTS) break;
    }

    return [...startsWithMatches, ...includesMatches].slice(0, MAX_RESULTS);
  }, [indexedLocations, query]);

  const trimmedQuery = query.trim();
  const hasExactMatch = useMemo(() => {
    if (!trimmedQuery) return true;
    const norm = normalizeText(trimmedQuery);
    return filteredLocations.some((loc) => normalizeText(loc) === norm);
  }, [filteredLocations, trimmedQuery]);

  return (
    <div className="flex flex-col w-full group">
      <label
        htmlFor={htmlId}
        className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-sky-400"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <Combobox
        value={value || ""}
        onChange={(selected) => {
          onChange(id, selected ?? "");
          setQuery("");
        }}
        onClose={() => setQuery("")}
        disabled={!canEdit}
      >
        <div className="relative">
          <MapPinIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
          />

          <ComboboxInput
            id={htmlId}
            aria-invalid={hasError}
            autoComplete="off"
            placeholder={placeholder || "Ex: São Paulo, SP"}
            displayValue={(selected: string) => selected || ""}
            onChange={(e) => setQuery(e.target.value)}
            className={`w-full h-11 pl-10 pr-16 rounded-xl bg-neutral-900 text-neutral-100 placeholder-neutral-600 border text-sm font-medium transition-all duration-200 outline-none focus:ring-4 ${
              hasError
                ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/10 text-red-200"
                : "border-neutral-800 hover:border-neutral-700 focus:border-sky-500 focus:ring-sky-500/10"
            } ${!canEdit ? "cursor-not-allowed opacity-80" : ""}`}
          />

          <div className="absolute inset-y-0 right-2 flex items-center gap-0.5">
            {canEdit && value && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(id, "");
                  setQuery("");
                }}
                aria-label="Limpar localidade"
                className="rounded-md p-1 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-200 cursor-pointer"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
            <ComboboxButton
              aria-label="Abrir lista de localidades"
              className="rounded-md p-1 text-neutral-500 transition-colors hover:text-neutral-200 disabled:cursor-not-allowed"
            >
              <ChevronUpDownIcon className="h-4 w-4" aria-hidden="true" />
            </ComboboxButton>
          </div>

          <ComboboxOptions
            modal={false}
            className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-neutral-800 bg-neutral-900 py-1.5 text-sm shadow-2xl focus:outline-none custom-scrollbar empty:invisible"
          >
            {isLoading && filteredLocations.length === 0 && (
              <div className="px-4 py-2.5 text-xs text-neutral-500">
                Carregando cidades...
              </div>
            )}

            {filteredLocations.map((loc) => (
              <ComboboxOption
                key={loc}
                value={loc}
                className="group/opt relative flex cursor-pointer select-none items-center justify-between px-4 py-2.5 text-neutral-200 data-[focus]:bg-neutral-800 data-[focus]:text-white"
              >
                <span className="truncate font-normal group-data-[selected]/opt:font-semibold">
                  {loc}
                </span>
                <CheckIcon
                  aria-hidden="true"
                  className="invisible h-4 w-4 shrink-0 text-sky-400 group-data-[selected]/opt:visible"
                />
              </ComboboxOption>
            ))}

            {trimmedQuery.length > 0 && !hasExactMatch && (
              <ComboboxOption
                value={trimmedQuery}
                className="relative flex cursor-pointer select-none items-center gap-2 border-t border-neutral-800/80 px-4 py-2.5 text-neutral-300 data-[focus]:bg-neutral-800 data-[focus]:text-white"
              >
                <span className="text-xs text-neutral-500">Usar:</span>
                <span className="truncate font-medium">
                  &ldquo;{trimmedQuery}&rdquo;
                </span>
              </ComboboxOption>
            )}
          </ComboboxOptions>
        </div>
      </Combobox>

      {hasError && (
        <span className="text-xs font-medium text-red-400 mt-1.5 ml-1 animate-fadeIn">
          {error}
        </span>
      )}
    </div>
  );
}
