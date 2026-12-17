"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  CalendarDaysIcon,
  ChartPieIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  KeyIcon,
  PlusIcon,
  SparklesIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

import { useAuth } from "@/contexts/authContext";
import {
  APPLICATION_STATUS_MAP,
  ApplicationStatus,
  normalizeApplicationStatus,
} from "@/constants/applicationStatus";
import jobApplicationService from "@/api/services/jobApplicationService";
import profileService from "@/api/services/profileService";
import aiService from "@/api/services/aiService";
import { hasGeminiApiKey } from "@/utils/aiSettings";
import { JobApplication } from "@/types/models";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Cadastre seu perfil base",
    description:
      "Preencha suas experiências, projetos, formação e skills uma única vez para servir como fonte confiável.",
    icon: UserCircleIcon,
  },
  {
    step: "02",
    title: "Cole a descrição da vaga",
    description:
      "A IA extrai requisitos e palavras-chave de ATS, analisa seu match e reescreve seu currículo sem inventar dados.",
    icon: SparklesIcon,
  },
  {
    step: "03",
    title: "Revise e exporte",
    description:
      "Edite qualquer campo manualmente, peça re-otimizações com instruções extras e baixe pronto em PDF ou DOCX.",
    icon: DocumentArrowDownIcon,
  },
];

function formatDate(dateString?: string | null): string {
  if (!dateString) return "-";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [hasProfile, setHasProfile] = useState<boolean>(true);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  useEffect(() => {
    if (!user) {
      setApplications([]);
      setHasProfile(true);
      setHasApiKey(true);
      return;
    }

    let cancelled = false;
    setIsLoadingData(true);

    const localKeyExists = hasGeminiApiKey();

    Promise.allSettled([
      jobApplicationService.getJobApplications(),
      profileService.getUserProfile(),
      localKeyExists ? Promise.resolve(null) : aiService.getStatus(),
    ])
      .then(([appsResult, profileResult, aiStatusResult]) => {
        if (cancelled) return;

        if (appsResult.status === "fulfilled" && Array.isArray(appsResult.value.data)) {
          setApplications(appsResult.value.data);
        }

        if (profileResult.status === "fulfilled") {
          setHasProfile(Boolean(profileResult.value.data));
        } else {
          setHasProfile(false);
        }

        if (localKeyExists) {
          setHasApiKey(true);
        } else if (aiStatusResult.status === "fulfilled" && aiStatusResult.value) {
          setHasApiKey(Boolean(aiStatusResult.value.data.has_server_key));
        } else {
          setHasApiKey(false);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingData(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const recentApplications = applications.slice(0, 6);
  const activeCount = applications.filter(
    (app) =>
      app.status === ApplicationStatus.SENT ||
      app.status === ApplicationStatus.ONGOING
  ).length;
  const completedCount = applications.filter(
    (app) => app.status === ApplicationStatus.COMPLETED
  ).length;

  return (
    <div className="min-h-screen w-full bg-neutral-950 px-4 pt-24 pb-24 sm:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-14">
        {/* Hero Section */}
        <section className="flex flex-col items-center pt-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900/70 px-4 py-1.5 text-xs font-medium tracking-wide text-neutral-400">
            <SparklesIcon className="h-3.5 w-3.5 text-neutral-400" />
            Otimização inteligente para ATS
          </div>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-neutral-100 sm:text-5xl lg:text-6xl">
            Otimize seu currículo para a{" "}
            <span className="text-neutral-400">próxima vaga</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-neutral-400 sm:text-lg">
            Adapte seu currículo para cada candidatura destacando suas experiências mais relevantes.
            Cada vaga é única — seu CV também deveria ser.
          </p>

          <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            {authLoading ? (
              <div className="h-12 w-56 animate-pulse rounded-xl bg-neutral-800/80" />
            ) : user ? (
              <>
                <Link
                  href="/create"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-100 px-6 py-3.5 text-sm font-semibold !text-neutral-900 transition-all hover:bg-white active:scale-[0.98] sm:w-auto"
                >
                  <SparklesIcon className="h-4 w-4" />
                  Criar novo currículo otimizado
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/dashboard"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/60 px-6 py-3.5 text-sm font-semibold text-neutral-300 transition-all hover:border-neutral-600 hover:bg-neutral-800/80 hover:text-white sm:w-auto"
                >
                  <ChartPieIcon className="h-4 w-4 text-neutral-400" />
                  Ir para o Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-100 px-7 py-3.5 text-sm font-semibold !text-neutral-900 transition-all hover:bg-white active:scale-[0.98] sm:w-auto"
                >
                  Começar gratuitamente
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/signin"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/60 px-7 py-3.5 text-sm font-semibold text-neutral-300 transition-all hover:border-neutral-600 hover:bg-neutral-800/80 hover:text-white sm:w-auto"
                >
                  Já tenho uma conta
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Setup reminders for logged-in users missing profile or Gemini API key */}
        {!authLoading && user && !isLoadingData && (!hasProfile || !hasApiKey) && (
          <section className="space-y-3 animate-in fade-in duration-500">
            {!hasProfile && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-neutral-300">
                    <ExclamationTriangleIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-100">
                      Complete seu perfil base antes de criar candidaturas
                    </h2>
                    <p className="mt-1 text-xs text-neutral-400">
                      A IA utiliza suas experiências, projetos e competências cadastradas no perfil para gerar currículos sob medida.
                    </p>
                  </div>
                </div>
                <Link
                  href="/user"
                  className="shrink-0 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:bg-neutral-700 hover:text-white"
                >
                  Configurar perfil
                </Link>
              </div>
            )}

            {!hasApiKey && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-neutral-300">
                    <KeyIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-neutral-100">
                      Configure sua chave da API Gemini para usar a IA
                    </h2>
                    <p className="mt-1 text-xs text-neutral-400">
                      Sua chave gratuita do Google AI Studio fica salva apenas no navegador e é usada somente nas otimizações.
                    </p>
                  </div>
                </div>
                <Link
                  href="/config"
                  className="shrink-0 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:bg-neutral-700 hover:text-white"
                >
                  Configurar chave
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Main Content: Active Applications (authenticated) OR How it works (guest) */}
        {!authLoading && user ? (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Quick Summary Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-2xl border border-neutral-800/70 bg-neutral-900/40 p-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Total de Candidaturas
                  </p>
                  <p className="mt-1 text-2xl font-bold text-neutral-100">
                    {isLoadingData ? "—" : applications.length}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-800/60 p-2.5 text-neutral-400">
                  <BriefcaseIcon className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-neutral-800/70 bg-neutral-900/40 p-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Ativas / Enviadas
                  </p>
                  <p className="mt-1 text-2xl font-bold text-neutral-100">
                    {isLoadingData ? "—" : activeCount}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-800/60 p-2.5 text-neutral-400">
                  <ClockIcon className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-neutral-800/70 bg-neutral-900/40 p-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    Concluídas
                  </p>
                  <p className="mt-1 text-2xl font-bold text-neutral-100">
                    {isLoadingData ? "—" : completedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-neutral-800/60 p-2.5 text-neutral-400">
                  <CheckCircleIcon className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Recent Applications Header */}
            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-neutral-100">
                  Suas Candidaturas Recentes
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Acompanhe suas vagas, revise o currículo adaptado e baixe quando precisar.
                </p>
              </div>
              {applications.length > 0 && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 transition-colors hover:text-neutral-100"
                >
                  Ver todas no Dashboard
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              )}
            </div>

            {/* Applications Grid / Skeleton / Empty State */}
            {isLoadingData ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-48 animate-pulse rounded-2xl border border-neutral-800/60 bg-neutral-900/40 p-5"
                  />
                ))}
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/20 px-6 py-16 text-center">
                <div className="mb-4 rounded-2xl bg-neutral-900 p-4 text-neutral-500 border border-neutral-800">
                  <SparklesIcon className="h-7 w-7" />
                </div>
                <h3 className="text-base font-semibold text-neutral-200">
                  Nenhuma candidatura criada ainda
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-neutral-500">
                  Cole a descrição da sua primeira vaga e deixe a IA gerar um currículo otimizado sob medida para você.
                </p>
                <Link
                  href="/create"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-100 px-5 py-2.5 text-sm font-semibold !text-neutral-900 transition-all hover:bg-white active:scale-95"
                >
                  <PlusIcon className="h-4 w-4" />
                  Criar primeira candidatura
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {recentApplications.map((app) => {
                  const normalizedStatus = normalizeApplicationStatus(app.status);
                  const matchedStatus = APPLICATION_STATUS_MAP[normalizedStatus];
                  const statusConfig = {
                    label: matchedStatus.label,
                    className: matchedStatus.badgeClass,
                  };
                  const skills = app.required_skills || [];

                  return (
                    <Link
                      key={app.id}
                      href={`/job-applications/${app.id}`}
                      className="group flex flex-col justify-between rounded-2xl border border-neutral-800/70 bg-neutral-900/40 p-5 transition-all duration-200 hover:border-neutral-600/80 hover:bg-neutral-900/70"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${statusConfig.className}`}
                          >
                            {statusConfig.label}
                          </span>
                          <ArrowUpRightIcon className="h-4 w-4 text-neutral-600 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-200" />
                        </div>

                        <h3 className="mt-3 line-clamp-1 text-base font-semibold text-neutral-100 group-hover:text-white">
                          {app.job_title || "Título não informado"}
                        </h3>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
                          <BuildingOffice2Icon className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                          <span className="truncate">
                            {app.company_name || "Empresa não informada"}
                          </span>
                        </div>

                        {app.description && (
                          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                            {app.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 space-y-3 border-t border-neutral-800/70 pt-3.5">
                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md bg-neutral-800/80 px-2 py-0.5 text-[11px] font-medium text-neutral-300"
                              >
                                {skill}
                              </span>
                            ))}
                            {skills.length > 3 && (
                              <span className="rounded-md bg-neutral-800/50 px-2 py-0.5 text-[11px] font-medium text-neutral-500">
                                +{skills.length - 3}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-neutral-500">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDaysIcon className="h-3.5 w-3.5" />
                            {formatDate(app.created_at)}
                          </span>
                          {app.experience_level && app.experience_level !== "Não especificado" && (
                            <span className="font-medium text-neutral-400">
                              {app.experience_level}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        ) : !authLoading ? (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="text-center">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Como funciona
              </h2>
              <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-100">
                Do perfil base ao currículo pronto em 3 passos
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map(({ step, title, description, icon: Icon }) => (
                <div
                  key={step}
                  className="flex flex-col rounded-2xl border border-neutral-800/70 bg-neutral-900/40 p-6 backdrop-blur-xl transition-colors hover:border-neutral-700"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-neutral-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-neutral-600">
                      {step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-neutral-100">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
