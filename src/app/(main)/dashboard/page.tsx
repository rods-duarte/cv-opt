"use client";

import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import {
  DocumentTextIcon,
  ClockIcon,
  CheckBadgeIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

import Counter from "@/components/Counter";
import DataGrid from "@/components/DataGrid";
import Spinner from "@/components/Spinner";
import { FilterOption } from "@/components/DataGridFilter";
import { APPLICATION_STATUS_OPTIONS } from "@/constants/applicationStatus";
import useDataGrid, { Column, ColumnType } from "@/hooks/useDataGrid";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import jobApplicationService from "@/api/services/jobApplicationService";
import withAuth from "@/components/withAuth";
import { JobApplication } from "@/types/models";
import { useRouter } from "next/navigation";

const filters: FilterOption<JobApplication>[] = [
  { columnKey: "company_name", type: "select" },
  { columnKey: "status", type: "select" },
  { columnKey: "created_at", type: "date" },
];

function Dashboard() {
  const { user } = useAuth();
  const { openErrorModal } = useModal();
  const router = useRouter();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleStatusChange = useCallback(
    async (application: JobApplication, newStatus: string) => {
      const previousStatus = application.status;

      // Optimistic update
      setApplications((prev) =>
        prev.map((item) =>
          item.id === application.id ? { ...item, status: newStatus } : item
        )
      );

      try {
        const response = await jobApplicationService.updateJobApplication(
          String(application.id),
          { status: newStatus }
        );
        const updatedApp: JobApplication | undefined = response.data;
        if (updatedApp) {
          setApplications((prev) =>
            prev.map((item) =>
              item.id === application.id
                ? {
                    ...item,
                    status: updatedApp.status || newStatus,
                    updated_at: updatedApp.updated_at ?? item.updated_at,
                  }
                : item
            )
          );
        }
      } catch (error) {
        console.error("Erro ao atualizar status:", error);
        // Revert optimistic update
        setApplications((prev) =>
          prev.map((item) =>
            item.id === application.id ? { ...item, status: previousStatus } : item
          )
        );
        openErrorModal("Não foi possível atualizar o status da candidatura.");
      }
    },
    [openErrorModal]
  );

  const columns = useMemo<Column<JobApplication>[]>(
    () => [
      {
        key: "job_title",
        label: "Vaga",
        type: ColumnType.TEXT,
        renderValue: (row) => {
          const company = row.company_name?.trim();
          const title = row.job_title?.trim();
          if (company && title) return `${company} - ${title}`;
          return company || title || "-";
        },
      },
      {
        key: "status",
        label: "Status",
        type: ColumnType.CHOICE,
        options: APPLICATION_STATUS_OPTIONS.map(({ value, label, color }) => ({
          value,
          label,
          color,
        })),
        onSelect: handleStatusChange,
      },
      { key: "description", label: "Descrição", type: ColumnType.TEXT, multiline: true },
      { key: "created_at", label: "Criado em", type: ColumnType.DATE },
      { key: "updated_at", label: "Atualizado em", type: ColumnType.DATE },
    ],
    [handleStatusChange]
  );

  const handleRowClick = useCallback(
    (row: JobApplication) => router.push(`/job-applications/${row.id}`),
    [router]
  );

  const grid = useDataGrid({
    initialData: applications,
    columns,
    filters,
    onRowClick: handleRowClick,
  });

  useEffect(() => {
    setIsLoading(true);
    jobApplicationService
      .getJobApplications()
      .then((response) => {
        const formattedData: JobApplication[] = response.data.map(
          (app: JobApplication) => ({
            ...app,
            status: app.status || "draft",
          })
        );

        setApplications(formattedData);
      })
      .catch((error) => {
        console.error("Erro ao buscar aplicações: ", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const activeCount = useMemo(
    () =>
      applications.filter(
        (app) => app.status === "sent" || app.status === "ongoing"
      ).length,
    [applications]
  );

  const successRate = useMemo(() => {
    if (applications.length === 0) return "0%";
    const completedCount = applications.filter(
      (app) => app.status === "completed"
    ).length;
    return `${Math.round((completedCount / applications.length) * 100)}%`;
  }, [applications]);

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
              title={"Em Processo"}
              count={activeCount}
              icon={<ClockIcon className="h-6 w-6 text-neutral-400" />}
            />
            <Counter
              title={"Taxa de Sucesso"}
              count={successRate}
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
                Clique no status para atualizar em 1 clique ou na linha para editar detalhes.
              </p>
            </div>

            <div className="w-full overflow-hidden">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center gap-4 py-16">
                  <Spinner />
                  <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                    Carregando candidaturas...
                  </p>
                </div>
              ) : (
                <DataGrid gridService={grid} />
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default withAuth(Dashboard);
