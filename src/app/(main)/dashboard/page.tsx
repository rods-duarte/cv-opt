"use client";

import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

import DataGrid from "@/components/DataGrid";
import Spinner from "@/components/Spinner";
import { FilterOption } from "@/components/DataGridFilter";
import {
  APPLICATION_STATUS_OPTIONS,
  ApplicationStatus,
  isApplicationStatus,
  normalizeApplicationStatus,
} from "@/constants/applicationStatus";
import useDataGrid, { Column, ColumnType } from "@/hooks/useDataGrid";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import jobApplicationService from "@/api/services/jobApplicationService";
import withAuth from "@/components/withAuth";
import { JobApplication } from "@/types/models";
import { useRouter } from "next/navigation";

const filters: FilterOption<JobApplication>[] = [
  { columnKey: "company_name", label: "Empresa", placeholder: "Todas as empresas", type: "select" },
  { columnKey: "created_at", label: "Criado em", type: "date" },
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function getDaysWithoutUpdate(app: JobApplication): number {
  const referenceDate = app.updated_at || app.created_at;
  if (!referenceDate) return 0;
  const diff = Date.now() - new Date(referenceDate).getTime();
  return Math.max(0, Math.floor(diff / MS_PER_DAY));
}

const tabs: {
  label: string;
  status?: ApplicationStatus;
  heading: string;
  subtitle: string;
  filter: (app: JobApplication) => boolean;
}[] = [
  {
    label: "Todas",
    heading: "Todas as Candidaturas",
    subtitle: "Clique no status para atualizar em 1 clique ou na linha para editar detalhes.",
    filter: () => true,
  },
  {
    label: "Rascunhos",
    status: ApplicationStatus.DRAFT,
    heading: "Rascunhos",
    subtitle: "Currículos otimizados prontos para revisão e download antes do envio.",
    filter: (app) => app.status === ApplicationStatus.DRAFT,
  },
  {
    label: "Enviadas",
    status: ApplicationStatus.SENT,
    heading: "Candidaturas Enviadas",
    subtitle: "Vagas para as quais você já aplicou e está aguardando retorno.",
    filter: (app) => app.status === ApplicationStatus.SENT,
  },
  {
    label: "Entrevistas",
    status: ApplicationStatus.ONGOING,
    heading: "Em Entrevista",
    subtitle: "Processos seletivos em andamento com etapas de entrevista ou teste.",
    filter: (app) => app.status === ApplicationStatus.ONGOING,
  },
  {
    label: "Aprovadas",
    status: ApplicationStatus.COMPLETED,
    heading: "Candidaturas Aprovadas",
    subtitle: "Processos concluídos com aprovação ou proposta recebida.",
    filter: (app) => app.status === ApplicationStatus.COMPLETED,
  },
  {
    label: "Encerradas",
    status: ApplicationStatus.FAILED,
    heading: "Candidaturas Encerradas",
    subtitle: "Histórico de vagas finalizadas ou arquivadas.",
    filter: (app) => app.status === ApplicationStatus.FAILED,
  },
];

const tab_active =
  "relative z-10 inline-flex shrink-0 items-center gap-2 rounded-t-xl border border-neutral-800 border-b-neutral-900 bg-neutral-900 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-100 transition-colors cursor-pointer";
const tab_inactive =
  "inline-flex shrink-0 items-center gap-2 rounded-t-xl border border-transparent border-b-0 bg-transparent px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 transition-colors hover:bg-neutral-900/40 hover:text-neutral-200 cursor-pointer";

function Dashboard() {
  const { user } = useAuth();
  const { openErrorModal } = useModal();
  const router = useRouter();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const tableSectionRef = useRef<HTMLElement>(null);

  const filteredApplications = useMemo(
    () => applications.filter(tabs[activeTab].filter),
    [applications, activeTab]
  );

  const urgentApplications = useMemo(() => {
    return applications
      .filter((app) => {
        const days = getDaysWithoutUpdate(app);
        if (app.status === ApplicationStatus.DRAFT && days >= 3) return true;
        if (app.status === ApplicationStatus.SENT && days >= 10) return true;
        if (app.status === ApplicationStatus.ONGOING && days >= 7) return true;
        return false;
      })
      .sort((a, b) => getDaysWithoutUpdate(b) - getDaysWithoutUpdate(a));
  }, [applications]);

  const handleStatusChange = useCallback(
    async (application: JobApplication, newStatus: ApplicationStatus) => {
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
                    status: normalizeApplicationStatus(updatedApp.status || newStatus),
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

  const renderApplicationName = useCallback((row: JobApplication) => {
    const company = row.company_name?.trim();
    const title = row.job_title?.trim();
    if (company && title) return `${company} - ${title}`;
    return company || title || "-";
  }, []);

  const statusColumn = useMemo<Column<JobApplication>>(
    () => ({
      key: "status",
      label: "Status",
      type: ColumnType.CHOICE,
      options: APPLICATION_STATUS_OPTIONS.map(({ value, label, color }) => ({
        value,
        label,
        color,
      })),
      onSelect: (row, selected) => {
        if (isApplicationStatus(selected)) {
          return handleStatusChange(row, selected);
        }
      },
    }),
    [handleStatusChange]
  );

  const columns = useMemo<Column<JobApplication>[]>(
    () => [
      {
        key: "job_title",
        label: "Vaga",
        type: ColumnType.TEXT,
        truncate: true,
        maxWidth: 240,
        renderValue: renderApplicationName,
      },
      statusColumn,
      { key: "description", label: "Descrição", type: ColumnType.TEXT, multiline: true },
      { key: "created_at", label: "Criado em", type: ColumnType.DATE },
      { key: "updated_at", label: "Atualizado em", type: ColumnType.DATE },
    ],
    [renderApplicationName, statusColumn]
  );

  const urgentColumns = useMemo<Column<JobApplication>[]>(
    () => [
      {
        key: "job_title",
        label: "Vaga",
        type: ColumnType.TEXT,
        truncate: true,
        maxWidth: 210,
        renderValue: renderApplicationName,
      },
      statusColumn,
      {
        key: "updated_at",
        label: "Parada há",
        type: ColumnType.TEXT,
        renderValue: (row) => {
          const days = getDaysWithoutUpdate(row);
          return days === 1 ? "1 dia" : `${days} dias`;
        },
      },
    ],
    [renderApplicationName, statusColumn]
  );

  const handleRowClick = useCallback(
    (row: JobApplication) => router.push(`/job-applications/${row.id}`),
    [router]
  );

  const grid = useDataGrid({
    initialData: filteredApplications,
    columns,
    filters,
    onRowClick: handleRowClick,
  });

  const urgentGrid = useDataGrid({
    initialData: urgentApplications,
    initialPageSize: 4,
    columns: urgentColumns,
    onRowClick: handleRowClick,
    searchBar: false,
  });

  useEffect(() => {
    setIsLoading(true);
    jobApplicationService
      .getJobApplications()
      .then((response) => {
        const formattedData: JobApplication[] = response.data.map(
          (app: JobApplication) => ({
            ...app,
            status: normalizeApplicationStatus(app.status),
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

  const tabCounts = useMemo(
    () => tabs.map((tab) => applications.filter(tab.filter).length),
    [applications]
  );

  const funnelStats = useMemo(() => {
    const total = applications.length;
    const submitted = applications.filter((app) => app.status !== ApplicationStatus.DRAFT);
    const interviewsOrApproved = submitted.filter(
      (app) =>
        app.status === ApplicationStatus.ONGOING ||
        app.status === ApplicationStatus.COMPLETED
    ).length;
    const interviewRate =
      submitted.length > 0
        ? `${Math.round((interviewsOrApproved / submitted.length) * 100)}%`
        : "0%";

    const sevenDaysAgo = Date.now() - 7 * MS_PER_DAY;
    const createdLast7Days = applications.filter(
      (app) => app.created_at && new Date(app.created_at).getTime() >= sevenDaysAgo
    ).length;

    const breakdown = APPLICATION_STATUS_OPTIONS.map((opt) => {
      const count = applications.filter((app) => app.status === opt.value).length;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...opt, count, percent };
    });

    return { total, interviewRate, createdLast7Days, breakdown };
  }, [applications]);

  const handleSelectStatusTab = (status: ApplicationStatus) => {
    const targetIndex = tabs.findIndex((t) => t.status === status);
    if (targetIndex !== -1) {
      setActiveTab(targetIndex);
      grid.handlePageChange(1);
      tableSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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

        {/* Overview Panels: Precisam de Atenção + Funil & Ritmo */}
        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Panel: Precisam de Atenção */}
          <div className="flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-neutral-200">
                    Precisam de Atenção
                  </h2>
                  {!isLoading && urgentApplications.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-400">
                      <ExclamationTriangleIcon className="h-3.5 w-3.5" />
                      {urgentApplications.length}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  Candidaturas paradas há mais tempo que o recomendado. Mande um follow-up ou atualize o status para manter o controle :)
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-1 flex-col overflow-hidden">
              {isLoading ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12">
                  <Spinner className="h-7 w-7" />
                </div>
              ) : urgentApplications.length === 0 ? (
                <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-800 bg-neutral-950/40 px-6 py-12 text-center">
                  <CheckCircleIcon className="mb-2.5 h-7 w-7 text-emerald-400/80" />
                  <p className="text-sm font-medium text-neutral-200">
                    Tudo em dia!
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Nenhuma candidatura parada acima do prazo no momento.
                  </p>
                </div>
              ) : (
                <DataGrid gridService={urgentGrid} />
              )}
            </div>
          </div>

          {/* Right Panel: Stats */}
          <div className="flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-7 shadow-2xl">
            <div>
              <h2 className="text-lg font-semibold text-neutral-200">
                Estatísticas
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Visão geral do funil de candidaturas e ritmo de envio.
              </p>

              {/* Top 3 Compact Metrics */}
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Total
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-100">
                    {isLoading ? "—" : funnelStats.total}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Taxa Entrevista
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-100">
                    {isLoading ? "—" : funnelStats.interviewRate}
                  </p>
                </div>

                <div className="rounded-xl border border-neutral-800/80 bg-neutral-950/60 p-3.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                    Últimos 7d
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-100">
                    {isLoading ? "—" : funnelStats.createdLast7Days}
                  </p>
                </div>
              </div>

              {/* Proportional Funnel Bar */}
              <div className="mt-6">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                  <span>Distribuição por status</span>
                  <span className="normal-case text-neutral-600">Clique para filtrar</span>
                </div>

                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-neutral-800/80">
                  {funnelStats.total > 0 ? (
                    funnelStats.breakdown
                      .filter((item) => item.count > 0)
                      .map((item) => (
                        <div
                          key={item.value}
                          style={{ width: `${(item.count / funnelStats.total) * 100}%` }}
                          title={`${item.label}: ${item.count} (${item.percent}%)`}
                          className={`${item.dotClass} opacity-80 transition-all duration-300`}
                        />
                      ))
                  ) : (
                    <div className="h-full w-full bg-neutral-800/60" />
                  )}
                </div>

                {/* Clickable Status Breakdown Rows */}
                <div className="mt-4 space-y-1.5">
                  {funnelStats.breakdown.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleSelectStatusTab(item.value)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-neutral-800/60 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-neutral-300">
                        <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                        <span className="font-medium">{item.label}</span>
                      </span>
                      <span className="flex items-center gap-3 tabular-nums">
                        <span className="font-semibold text-neutral-100">{item.count}</span>
                        <span className="w-9 text-right text-neutral-500">{item.percent}%</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tabbed Applications Table */}
        <section ref={tableSectionRef} className="relative scroll-mt-24">
          <div className="flex w-full items-end gap-1 overflow-x-auto no-scrollbar -mb-px">
            {tabs.map((tab, index) => {
              const isActive = index === activeTab;
              return (
                <button
                  key={tab.label}
                  type="button"
                  className={isActive ? tab_active : tab_inactive}
                  onClick={() => {
                    setActiveTab(index);
                    grid.handlePageChange(1);
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-neutral-800 text-neutral-200"
                        : "bg-neutral-900 text-neutral-500"
                    }`}
                  >
                    {tabCounts[index]}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className={`flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-7 shadow-2xl ${
              activeTab === 0 ? "rounded-tl-none" : ""
            }`}
          >
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-neutral-200">
                {tabs[activeTab].heading}
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                {tabs[activeTab].subtitle}
              </p>
            </div>

            <div className="w-full">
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
