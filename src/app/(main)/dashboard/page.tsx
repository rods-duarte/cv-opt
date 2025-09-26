"use client";

import { useAuth } from "@/contexts/authContext";
import { useState, Fragment } from "react";
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";

import {
  DocumentDuplicateIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
} from "@heroicons/react/24/outline";

import Counter from "@/components/Counter";
import DataGrid from "@/components/DataGrid";
import Button from "@/components/Button";
import DataGridFilter from "@/components/DataGridFilter";
import useDataGrid, { Column, ColumnType } from "@/hooks/useDataGrid";

interface Resume {
  id: number;
  title: string;
  company: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  fileUrl: string;
  fileName: string;
}

const columns: Column<Resume>[] = [
  { key: "id", label: "ID", type: ColumnType.TEXT },
  { key: "title", label: "Title", type: ColumnType.TEXT },
  { key: "company", label: "Company", type: ColumnType.TEXT },
  { key: "description", label: "Description", type: ColumnType.TEXT },
  {
    key: "status",
    label: "Status",
    type: ColumnType.CHOICE,
    options: [
      { value: "ongoing", color: "yellow" },
      { value: "completed", color: "green" },
      { value: "failed", color: "red" },
    ],
  },
  { key: "createdAt", label: "Created At", type: ColumnType.DATE },
  { key: "updatedAt", label: "Updated At", type: ColumnType.DATE },
  { key: "fileName", label: "File Name", type: ColumnType.TEXT },
  { key: "fileUrl", label: "File URL", type: ColumnType.TEXT },
];
const resumes: Resume[] = [
  {
    id: 1,
    title: "Software Engineer Resume",
    company: "Tech Company",
    description: "A resume tailored for software engineering positions.",
    status: "ongoing",
    createdAt: "2023-10-01",
    updatedAt: "2023-10-05",
    fileUrl: "https://example.com/resume1.pdf",
    fileName: "resume1.pdf",
  },
  {
    id: 2,
    title: "Data Scientist Resume",
    company: "Tech Company",
    description: "A resume tailored for data science positions.",
    status: "completed",
    createdAt: "2023-09-15",
    updatedAt: "2023-09-20",
    fileUrl: "https://example.com/resume2.pdf",
    fileName: "resume2.pdf",
  },
  {
    id: 3,
    title: "Product Manager Resume",
    company: "Product Inc",
    description: "A resume tailored for product management positions.",
    status: "failed",
    createdAt: "2023-08-10",
    updatedAt: "2023-08-15",
    fileUrl: "https://example.com/resume3.pdf",
    fileName: "resume3.pdf",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const {
    setSearchTerm,
    data,
    searchTerm,
    pendingFilters,
    appliedFilters,
    addFilter,
    applyFilters,
  } = useDataGrid({ initialData: resumes, columns });

  return (
    <main className="w-full px-4 pt-20 pb-8 text-white">
      <div>
        <h1 className="text-3xl font-semibold text-neutral-100">Dashboard</h1>
        <p className="mt-1 text-neutral-400">
          Bem-vindo de volta, {user?.email || "Visitante"}!
        </p>
      </div>

      {/* Seção de Contadores */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Counter
          title={"Total de Currículos"}
          count={resumes.length}
          icon={<DocumentDuplicateIcon className="h-6 w-6 text-sky-400" />}
        />
        <Counter
          title={"Análises em Andamento"}
          count={1}
          icon={<ArrowPathIcon className="h-6 w-6 text-yellow-400" />}
        />
        <Counter
          title={"Taxa de Sucesso"}
          count="20%"
          icon={<CheckCircleIcon className="h-6 w-6 text-green-400" />}
        />
      </section>

      {/* Barra de Ferramentas: Busca e Filtros */}
      <section className="mt-6 flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Campo de Busca */}
        <div className="relative w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon className="h-5 w-5 text-neutral-400" />
          </div>
          <input
            id="search-input"
            type="search"
            placeholder="Buscar por título, empresa..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full rounded-full border border-neutral-700 bg-neutral-800 p-2.5 pl-10 text-white placeholder-neutral-500 focus:border-sky-500 focus:ring-sky-500"
          />
        </div>

        {/* Botões de Filtro */}
        <div className="flex items-center gap-2">
          <Popover className="relative">
            {({ open }) => (
              <>
                <PopoverButton as={Fragment}>
                  <Button>
                    <AdjustmentsHorizontalIcon className="mr-2 h-5 w-5" />
                    Filtros
                  </Button>
                </PopoverButton>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="opacity-0 translate-y-1"
                  enterTo="opacity-100 translate-y-0"
                  leave="transition ease-in duration-150"
                  leaveFrom="opacity-100 translate-y-0"
                  leaveTo="opacity-0 translate-y-1"
                >
                  <PopoverPanel className="absolute right-0 z-10 mt-2 w-screen max-w-sm transform px-4 sm:px-0">
                    <div className="overflow-hidden rounded-lg border border-neutral-700 shadow-lg ring-1 ring-black ring-opacity-5">
                      <div className="relative bg-neutral-800/80 p-4 backdrop-blur-lg">
                        <DataGridFilter
                          config={[
                            {
                              columnKey: "company",
                              type: "select",
                              options: [
                                ...new Set(resumes.map((item) => item.company)),
                              ],
                            },
                            {
                              columnKey: "status",
                              type: "select",
                              options: [
                                ...new Set(resumes.map((item) => item.status)),
                              ],
                            },
                            { columnKey: "createdAt", type: "date" },
                          ]}
                          pendingFilters={pendingFilters}
                          appliedFilters={appliedFilters}
                          addFilter={addFilter}
                        />
                      </div>
                    </div>
                  </PopoverPanel>
                </Transition>
              </>
            )}
          </Popover>

          <Button onClick={applyFilters} className="whitespace-nowrap">Aplicar Filtros</Button>
        </div>
      </section>

      {/* Tabela de Dados */}
      <section className="mt-4">
        <DataGrid data={data} columns={columns} searchTerm={searchTerm} />
      </section>
    </main>
  );
}
