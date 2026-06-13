"use client";

import { useAuth } from "@/contexts/authContext";
import {
  DocumentTextIcon,
  ClockIcon,
  CheckBadgeIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

import Counter from "@/components/Counter";
import DataGrid from "@/components/DataGrid";
import { FilterOption } from "@/components/DataGridFilter";
import useDataGrid, { Column, ColumnType } from "@/hooks/useDataGrid";
import Link from "next/link";
import { useEffect, useState } from "react";
import jobApplicationService from "@/api/services/jobApplicationService";
import withAuth from "@/components/withAuth";

interface JobApplication {
  id: number;
  resume_id: number;
  user_id: number;
  company_name: string | null;
  job_title: string | null;
  required_skills: string[] | null;
  preferred_skills: string[] | null;
  location: string | null;
  experience_level: string | null;
  employment_type: string | null;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  resume: Resume;
}

interface Resume {
  id: number;
  title: string;
  company: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
  fileUrl: string;
  fileName: string;
}

const columns: Column<JobApplication>[] = [
  { key: "id", label: "ID", type: ColumnType.TEXT },
  { key: "job_title", label: "Título", type: ColumnType.TEXT },
  { key: "company_name", label: "Empresa", type: ColumnType.TEXT },
  { key: "description", label: "Descrição", type: ColumnType.TEXT },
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
  { key: "created_at", label: "Criado em", type: ColumnType.DATE },
  { key: "updated_at", label: "Atualizado em", type: ColumnType.DATE },
];

const filters: FilterOption<JobApplication>[] = [
  { columnKey: "company_name", type: "select" },
  { columnKey: "status", type: "select" },
  { columnKey: "created_at", type: "date" },
];

function Dashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const grid = useDataGrid({ initialData: applications, columns, filters });

  useEffect(() => {
    jobApplicationService
      .getJobApplications()
      .then((response) => {
        const formattedData = response.data.map((app: any) => ({
          ...app,
          status: app.status || "ongoing",
        }));
        console.log("🚀 ~ Dashboard ~ formattedData:", formattedData)

        setApplications(formattedData);

        grid.setData(formattedData);
        console.log(`Aplicações recebidas: ${JSON.stringify(formattedData)}`);
      })
      .catch((error) => {
        console.error("Erro ao buscar aplicações: ", error);
      });
  }, []);

  return (
    <main className="min-h-screen w-full bg-neutral-950 px-4 pt-24 pb-20">
      <div className="mx-auto w-full max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-100">
              Dashboard
            </h1>
            <p className="mt-1 text-sm font-light text-neutral-400">
              Bem-vindo(a) de volta,{" "}
              <span className="font-medium text-neutral-300">
                {user?.email || "Visitante"}
              </span>
            </p>
          </div>

          <Link
            href="/create"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-100 px-5 py-2.5 text-sm font-semibold !text-neutral-900 transition-all hover:bg-white active:scale-95 sm:w-auto"
          >
            <PlusIcon className="h-4 w-4 transition-transform group-hover:rotate-90" />
            Novo Currículo
          </Link>
        </header>

        <section className="mb-8">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-neutral-500">
            Visão Geral
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Counter
              title={"Total de Currículos"}
              count={applications.length}
              icon={<DocumentTextIcon className="h-6 w-6 text-neutral-400" />}
            />
            <Counter
              title={"Análises em Andamento"}
              count={1}
              icon={<ClockIcon className="h-6 w-6 text-neutral-400" />}
            />
            <Counter
              title={"Taxa de Sucesso"}
              count="20%"
              icon={<CheckBadgeIcon className="h-6 w-6 text-neutral-400" />}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-800/60 bg-neutral-900/40 p-1 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col rounded-xl bg-neutral-950/50 p-5 sm:p-7">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-neutral-200">
                Aplicações Recentes
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Gerencie suas canditaturas.
              </p>
            </div>

            <div className="w-full overflow-hidden">
              <DataGrid gridService={grid} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default withAuth(Dashboard);
