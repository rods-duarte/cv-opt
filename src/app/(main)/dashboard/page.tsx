"use client";

import { useAuth } from "@/contexts/authContext";
import { Fragment } from "react";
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
import DataGridFilter, { FilterOption } from "@/components/DataGridFilter";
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

const filters: FilterOption<Resume>[] = [
  {
    columnKey: "company",
    type: "select",
  },
  {
    columnKey: "status",
    type: "select",
  },
  { columnKey: "createdAt", type: "date" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const grid = useDataGrid({ initialData: resumes, columns, filters });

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

      {/* Tabela de Dados */}
      <section className="mt-4">
        <DataGrid gridService={grid} />
      </section>
    </main>
  );
}
