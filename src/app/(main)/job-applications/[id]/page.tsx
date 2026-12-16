"use client";

import jobApplicationService from "@/api/services/jobApplicationService";
import resumeService from "@/api/services/resumeService";
import Form from "@/components/Form";
import Spinner from "@/components/Spinner";
import withAuth from "@/components/withAuth";
import {
  APPLICATION_STATUS_MAP,
  APPLICATION_STATUS_OPTIONS,
  ApplicationStatus,
  normalizeApplicationStatus,
} from "@/constants/applicationStatus";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid";
import { useModal } from "@/contexts/modalContext";
import useForm, { FormField, FormStatus } from "@/hooks/useForm";
import {
  AIInsights,
  JobApplication,
  ExperienceItem,
  EducationItem,
  ProjectsItem,
  CoursesItem,
  SkillCategory,
  UpdateJobApplicationPayload,
} from "@/types/models";
import {
  SparklesIcon,
  ArrowDownTrayIcon,
  DocumentTextIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";

interface JobApplicationFields extends Omit<JobApplication, "resume"> {
  resume_name?: string;
  resume_email?: string;
  resume_phone?: string;
  resume_location?: string;
  resume_summary?: string;
  resume_github?: string;
  resume_skills?: SkillCategory[];
  resume_experience?: ExperienceItem[];
  resume_education?: EducationItem[];
  resume_courses?: CoursesItem[];
  resume_projects?: ProjectsItem[];
}

function flattenApplication(app: JobApplication): JobApplicationFields {
  return {
    ...app,
    status: normalizeApplicationStatus(app.status),
    resume_name: app.resume?.name || "",
    resume_email: app.resume?.email || "",
    resume_phone: app.resume?.phone || "",
    resume_location: app.resume?.location || "",
    resume_summary: app.resume?.summary || "",
    resume_github: app.resume?.github || "",
    resume_skills: app.resume?.skills || [],
    resume_experience: app.resume?.experience || [],
    resume_education: app.resume?.education || [],
    resume_courses: app.resume?.courses || [],
    resume_projects: app.resume?.projects || [],
  };
}

const experienceItemFields: FormField<ExperienceItem>[] = [
  {
    id: "title",
    label: "Job Title",
    type: "text",
    required: true,
    width: 6,
  },
  { id: "company", label: "Company", type: "text", required: true, width: 6 },
  {
    id: "period",
    label: "Period",
    type: "text",
    required: false,
    width: 6,
  },
  {
    id: "description",
    label: "Description",
    type: "longtext",
    required: true,
    width: 12,
  },
];

const educationItemFields: FormField<EducationItem>[] = [
  {
    id: "institution",
    label: "Institution",
    type: "text",
    required: true,
    width: 6,
  },
  { id: "degree", label: "Degree", type: "text", required: true, width: 6 },
  { id: "period", label: "Period", type: "text", required: true, width: 6 },
  {
    id: "description",
    label: "Description",
    type: "longtext",
    required: false,
    width: 12,
  },
];

const projectsItemFields: FormField<ProjectsItem>[] = [
  { id: "name", label: "Project Name", type: "text", required: true, width: 6 },
  {
    id: "description",
    label: "Description",
    type: "longtext",
    required: true,
    width: 12,
  },
  {
    id: "technologies",
    label: "Technologies Used",
    type: "tags",
    required: true,
    width: 6,
  },
  { id: "url", label: "Project URL", type: "text", required: false, width: 6 },
];

const coursesItemFields: FormField<CoursesItem>[] = [
  { id: "name", label: "Course Name", type: "text", required: true, width: 6 },
  {
    id: "institution",
    label: "Institution",
    type: "text",
    required: true,
    width: 6,
  },
  { id: "period", label: "Period", type: "text", required: true, width: 6 },
  {
    id: "description",
    label: "Description",
    type: "longtext",
    required: false,
    width: 12,
  },
];

function JobApplicationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<JobApplicationFields | null>(
    null,
  );
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null);

  const [activeTab, setActiveTab] = useState<"job" | "resume">("job");
  const [showReoptimizeModal, setShowReoptimizeModal] = useState(false);
  const [reoptimizeInstructions, setReoptimizeInstructions] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const { openErrorModal, openModal, openLoadingModal, closeModal } = useModal();

  const jobFields: FormField<JobApplicationFields>[] = [
    {
      id: "job_title",
      label: "Job Title",
      type: "text",
      required: true,
      width: 6,
      placeholder: "Ex: Software Engineer",
      sectionId: "job_info",
    },
    {
      id: "company_name",
      label: "Company",
      type: "text",
      required: true,
      width: 6,
      placeholder: "Ex: Company Name",
      sectionId: "job_info",
    },
    {
      id: "location",
      label: "Location",
      type: "location",
      required: false,
      width: 6,
      placeholder: "Ex: São Paulo, SP",
      sectionId: "job_info",
    },
    {
      id: "experience_level",
      label: "Experience Level",
      type: "text",
      required: false,
      width: 6,
      placeholder: "Ex: Junior, Mid, Senior",
      sectionId: "job_info",
    },
    {
      id: "required_skills",
      label: "Required Skills",
      type: "tags",
      required: false,
      width: 6,
      placeholder: "Ex: JavaScript, React, Node.js",
      sectionId: "job_info",
    },
    {
      id: "preferred_skills",
      label: "Preferred Skills",
      type: "tags",
      required: false,
      width: 6,
      placeholder: "Ex: TypeScript, GraphQL",
      sectionId: "job_info",
    },
    {
      id: "description",
      label: "Description",
      type: "longtext",
      required: false,
      width: 12,
      placeholder: "Ex: Add a description for this application...",
      sectionId: "job_info",
    },
  ];

  const resumeFields: FormField<JobApplicationFields>[] = [
    {
      id: "resume_name",
      label: "Nome completo",
      type: "text",
      required: true,
      width: 6,
      sectionId: "resume_info",
    },
    {
      id: "resume_email",
      label: "E-mail de Contato",
      type: "text",
      required: true,
      width: 6,
      sectionId: "resume_info",
    },
    {
      id: "resume_phone",
      label: "Telefone",
      type: "text",
      required: false,
      autoComplete: "tel",
      mask: "phone",
      width: 6,
      sectionId: "resume_info",
    },
    {
      id: "resume_location",
      label: "Localização",
      type: "location",
      required: false,
      width: 6,
      placeholder: "Ex: São Paulo, SP",
      sectionId: "resume_info",
    },
    {
      id: "resume_summary",
      label: "Resumo Profissional",
      type: "longtext",
      required: false,
      width: 12,
      sectionId: "resume_info",
    },
    {
      id: "resume_github",
      label: "GitHub Profile",
      type: "text",
      required: false,
      width: 12,
      sectionId: "resume_info",
    },
    {
      id: "resume_skills",
      label: "Skills do Currículo",
      type: "repeat",
      required: true,
      width: 12,
      sectionId: "resume_info",
      fields: [
        {
          id: "category",
          label: "Categoria",
          type: "text",
          required: true,
          width: 12,
        },
        { id: "list", label: "Skills", type: "tags", required: true, width: 12 },
      ],
    },
    {
      id: "resume_experience",
      label: "Experiências Profissionais",
      type: "repeat",
      required: false,
      width: 12,
      fields: experienceItemFields,
      itemLabel: "Experiência",
      sectionId: "resume_info",
    },
    {
      id: "resume_education",
      label: "Formação Acadêmica",
      type: "repeat",
      required: false,
      width: 12,
      fields: educationItemFields,
      itemLabel: "Formação",
      sectionId: "resume_info",
    },
    {
      id: "resume_courses",
      label: "Cursos e Certificações",
      type: "repeat",
      required: false,
      width: 12,
      fields: coursesItemFields,
      itemLabel: "Curso",
      sectionId: "resume_info",
    },
    {
      id: "resume_projects",
      label: "Projetos Relevantes",
      type: "repeat",
      required: false,
      width: 12,
      fields: projectsItemFields,
      itemLabel: "Projeto",
      sectionId: "resume_info",
    },
  ];

  const jobSection = {
    id: "job_info",
    title: "Detalhes da Oportunidade",
    description:
      "Mantenha os dados da vaga organizados para cruzar com seu currículo.",
  };
  const resumeSection = {
    id: "resume_info",
    title: "Currículo Adaptado",
    description:
      "Revise como a IA adaptou seu texto. Você pode alterar qualquer campo manualmente antes de baixar o PDF.",
  };

  // O Hook de Form controla AMBOS os campos de uma vez.
  const jobApplicationForm = useForm<JobApplicationFields>({
    fields: [...jobFields, ...resumeFields],
    sections: [jobSection, resumeSection],
    submitCallback: async (data) => {
      try {
        openLoadingModal();

        // Reconstrói o payload para envio (Des-achatamento)
        const payload: UpdateJobApplicationPayload = {
          job_title: data.job_title,
          company_name: data.company_name,
          status: data.status,
          location: data.location,
          experience_level: data.experience_level,
          required_skills: data.required_skills,
          preferred_skills: data.preferred_skills,
          description: data.description,
          resume: {
            name: data.resume_name || "",
            email: data.resume_email || undefined,
            phone: data.resume_phone,
            location: data.resume_location,
            summary: data.resume_summary,
            github: data.resume_github,
            skills: data.resume_skills || [],
            experience: data.resume_experience || [],
            education: data.resume_education || [],
            courses: data.resume_courses || [],
            projects: data.resume_projects || [],
          },
        };

        await jobApplicationService.updateJobApplication(id, payload);

        // Atualiza a referência inicial para bloquear o botão de Salvar novamente
        setInitialData(data);
        jobApplicationForm.setFormStatus(FormStatus.VIEW);

        openModal("Informações salvas com sucesso!");
      } catch (error) {
        console.error("Error updating job application:", error);
        const detail = axios.isAxiosError(error)
          ? error.response?.data?.detail
          : undefined;
        openErrorModal(detail || "Erro ao atualizar a candidatura");
      }
    },
  });

  useEffect(() => {
    jobApplicationService
      .getJobApplication(id)
      .then((response) => {
        const app: JobApplication = response.data;
        const flattenedData = flattenApplication(app);

        jobApplicationForm.setFormValues(flattenedData);
        setInitialData(flattenedData);
        setAiInsights(app.ai_insights || null);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching job application:", error);
        openErrorModal("Erro ao buscar a candidatura");
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formValueChanged = initialData
    ? JSON.stringify(jobApplicationForm.formValues) !==
      JSON.stringify(initialData)
    : false;

  const handleDownloadPdf = async () => {
    if (!initialData?.resume_id) {
      openErrorModal("Currículo não encontrado para esta candidatura.");
      return;
    }

    try {
      openLoadingModal();
      const response = await resumeService.getResumePrintHtml(initialData.resume_id);
      closeModal();

      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        openErrorModal("Permita pop-ups no navegador para abrir a visualização de impressão/PDF.");
        return;
      }

      printWindow.document.open();
      printWindow.document.write(response.data);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    } catch (error) {
      console.error("Error generating PDF view:", error);
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
      openErrorModal(detail || "Erro ao gerar visualização do currículo para PDF.");
    }
  };

  const handleDownloadDocx = async () => {
    if (!initialData?.resume_id) {
      openErrorModal("Currículo não encontrado para esta candidatura.");
      return;
    }

    try {
      openLoadingModal();
      const response = await resumeService.downloadResumeDocx(initialData.resume_id);
      closeModal();

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const slugifySegment = (value?: string | null, maxLen = 40) => {
        if (!value) return "";
        const ascii = value
          .trim()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const ignored = [
          "empresa nao especificada",
          "titulo nao especificado",
          "nao informado",
          "not specified",
        ];
        if (ignored.includes(ascii.toLowerCase())) return "";
        const cleaned = ascii.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
        if (cleaned.length <= maxLen) return cleaned;
        const cut = cleaned.slice(0, maxLen);
        const lastUnderscore = cut.lastIndexOf("_");
        return (lastUnderscore > 0 ? cut.slice(0, lastUnderscore) : cut).replace(/^_+|_+$/g, "");
      };

      const nameSeg = slugifySegment(initialData.resume_name, 40);
      const companySeg = slugifySegment(initialData.company_name, 30);
      const roleSeg = slugifySegment(initialData.job_title, 40);
      const extraSegments = [companySeg, roleSeg].filter(Boolean);
      const baseFilename = nameSeg
        ? [`CV_${nameSeg}`, ...extraSegments].join("_-_")
        : "Curriculo";

      link.href = url;
      link.download = `${baseFilename}.docx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading DOCX:", error);
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
      openErrorModal(detail || "Erro ao baixar o currículo em DOCX.");
    }
  };

  useEffect(() => {
    if (!showReoptimizeModal && !showDeleteModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowReoptimizeModal(false);
        setShowDeleteModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showReoptimizeModal, showDeleteModal]);

  const handleConfirmReoptimize = async () => {
    setShowReoptimizeModal(false);
    try {
      openLoadingModal();
      const response = await jobApplicationService.reoptimizeJobApplication(id, {
        instructions: reoptimizeInstructions.trim() || undefined,
      });
      const updatedApp: JobApplication = response.data;
      const flattened = flattenApplication(updatedApp);

      jobApplicationForm.setFormValues(flattened);
      jobApplicationForm.setFormStatus(FormStatus.VIEW);
      setInitialData(flattened);
      setAiInsights(updatedApp.ai_insights || null);
      setReoptimizeInstructions("");
      setActiveTab("resume");
      openModal("Currículo re-otimizado com sucesso!");
    } catch (error) {
      console.error("Error re-optimizing application:", error);
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
      openErrorModal(detail || "Erro ao re-otimizar o currículo. Tente novamente mais tarde.");
    }
  };

  const handleQuickStatusChange = async (newStatus: ApplicationStatus) => {
    const previousStatus = initialData?.status ?? ApplicationStatus.DRAFT;
    if (newStatus === previousStatus || isUpdatingStatus) return;

    setIsUpdatingStatus(true);
    jobApplicationForm.setValue("status", newStatus);
    setInitialData((prev) => (prev ? { ...prev, status: newStatus } : prev));

    try {
      await jobApplicationService.updateJobApplication(id, { status: newStatus });
    } catch (error) {
      console.error("Error updating status:", error);
      jobApplicationForm.setValue("status", previousStatus);
      setInitialData((prev) => (prev ? { ...prev, status: previousStatus } : prev));
      openErrorModal("Não foi possível atualizar o status da candidatura.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleConfirmDelete = async () => {
    setShowDeleteModal(false);
    try {
      openLoadingModal();
      await jobApplicationService.deleteJobApplication(id);
      closeModal();
      router.replace("/dashboard");
    } catch (error) {
      console.error("Error deleting job application:", error);
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
      openErrorModal(detail || "Erro ao excluir a candidatura.");
    }
  };

  const matchBadgeColor =
    aiInsights?.match_score !== null && aiInsights?.match_score !== undefined
      ? aiInsights.match_score >= 75
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
        : aiInsights.match_score >= 50
          ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
          : "bg-rose-500/15 text-rose-400 border-rose-500/30"
      : "";

  return (
    <div className="min-h-screen w-full bg-neutral-950 pb-20">
      <div className="w-full bg-neutral-900/50 border-b border-neutral-800 pt-24 pb-8 px-6 sm:px-12 mb-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex-1 animate-in fade-in slide-in-from-left-4 duration-500">
            {loading ? (
              <div className="h-10 w-64 bg-neutral-800 rounded-lg animate-pulse mb-3"></div>
            ) : (
              <h1 className="text-3xl sm:text-4xl font-bold text-neutral-100 tracking-tight">
                {initialData?.job_title || "Informações da Vaga"}
              </h1>
            )}

            {loading ? (
              <div className="h-5 w-48 bg-neutral-800 rounded-md animate-pulse mt-2"></div>
            ) : (
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <p className="text-sm sm:text-base text-neutral-400">
                  {initialData?.company_name
                    ? `Candidatura para ${initialData.company_name}`
                    : "Edite as informações base e do currículo."}
                </p>

                {(() => {
                  const currentStatus = initialData?.status ?? ApplicationStatus.DRAFT;
                  const activeOpt =
                    APPLICATION_STATUS_MAP[currentStatus] ||
                    APPLICATION_STATUS_OPTIONS[0];

                  return (
                    <Listbox
                      value={currentStatus}
                      onChange={(selected: ApplicationStatus) =>
                        void handleQuickStatusChange(selected)
                      }
                      disabled={isUpdatingStatus}
                    >
                      <ListboxButton
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition-opacity hover:opacity-85 outline-none focus:ring-2 focus:ring-neutral-600 cursor-pointer disabled:opacity-60 ${activeOpt.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${activeOpt.dotClass}`} />
                        <span>{activeOpt.label}</span>
                        <ChevronDownIcon className="h-3.5 w-3.5 opacity-75" />
                      </ListboxButton>

                      <ListboxOptions
                        anchor="bottom start"
                        modal={false}
                        className="z-40 mt-1.5 w-44 rounded-xl border border-neutral-800 bg-neutral-900 p-1.5 text-xs shadow-2xl focus:outline-none"
                      >
                        {APPLICATION_STATUS_OPTIONS.map((opt) => (
                          <ListboxOption
                            key={opt.value}
                            value={opt.value}
                            className="group/opt flex cursor-pointer select-none items-center justify-between rounded-lg px-3 py-2 text-neutral-200 transition-colors data-[focus]:bg-neutral-800 data-[focus]:text-white"
                          >
                            <span className="flex items-center gap-2 font-medium group-data-[selected]/opt:font-semibold">
                              <span className={`h-2 w-2 rounded-full ${opt.dotClass}`} />
                              {opt.label}
                            </span>
                            <CheckIcon className="invisible h-3.5 w-3.5 text-neutral-100 group-data-[selected]/opt:visible" />
                          </ListboxOption>
                        ))}
                      </ListboxOptions>
                    </Listbox>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Action Bar */}
          {!loading && (
            <div className="flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-right-4 duration-500">
              <button
                type="button"
                onClick={handleDownloadPdf}
                title="Baixar Currículo em PDF"
                className="flex items-center gap-2 rounded-xl bg-neutral-800 border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-neutral-200 transition-all hover:bg-neutral-700 hover:text-white active:scale-95 focus:ring-2 focus:ring-neutral-500 outline-none cursor-pointer"
              >
                <ArrowDownTrayIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Baixar PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadDocx}
                title="Baixar Currículo em DOCX"
                className="flex items-center gap-2 rounded-xl bg-neutral-800/70 border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-neutral-300 transition-all hover:bg-neutral-700 hover:text-white active:scale-95 focus:ring-2 focus:ring-neutral-500 outline-none cursor-pointer"
              >
                <DocumentTextIcon className="h-4 w-4" />
                <span className="hidden sm:inline">DOCX</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReoptimizeModal(true)}
                title="Refazer Otimização"
                className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-sky-400 active:scale-95 focus:ring-2 focus:ring-sky-400 outline-none cursor-pointer"
              >
                <SparklesIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Re-otimizar</span>
              </button>

              <div className="w-px h-8 bg-neutral-800 mx-1 hidden sm:block"></div>

              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                title="Excluir Candidatura"
                className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-500 transition-all hover:bg-red-500/20 hover:text-red-400 active:scale-95 focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AI Match Insights */}
      {!loading && aiInsights && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-6 animate-in fade-in duration-500">
          <div className="rounded-2xl border border-neutral-800/80 bg-neutral-900/40 p-5 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <SparklesIcon className="h-5 w-5 text-sky-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-200">
                  Análise de Match da IA
                </h2>
              </div>
              {aiInsights.match_score !== null && aiInsights.match_score !== undefined && (
                <span className={`inline-flex items-center rounded-xl border px-3 py-1 text-xs font-bold ${matchBadgeColor}`}>
                  Match estimado: {aiInsights.match_score}%
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiInsights.matched_skills.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                    Skills em destaque (Match)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {aiInsights.matched_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {aiInsights.missing_skills.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                    Gaps identificados na vaga
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {aiInsights.missing_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {aiInsights.tailoring_notes.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-800/70">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                  Principais ajustes feitos pela IA
                </p>
                <ul className="space-y-1 text-xs text-neutral-300 list-disc list-inside">
                  {aiInsights.tailoring_notes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      {!loading && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-4 animate-in fade-in duration-500">
          <div className="flex space-x-2 rounded-2xl bg-neutral-900/40 p-1.5 border border-neutral-800/60 backdrop-blur-xl">
            <button
              onClick={() => setActiveTab("job")}
              className={`flex-1 rounded-xl py-3 text-sm font-semibold transition-all outline-none ${
                activeTab === "job"
                  ? "bg-neutral-800 text-white shadow-sm"
                  : "text-neutral-500 hover:bg-neutral-800/50 hover:text-neutral-300 cursor-pointer"
              }`}
            >
              Detalhes da Vaga
            </button>
            <button
              onClick={() => setActiveTab("resume")}
              className={`flex-1 rounded-xl py-3 text-sm font-semibold transition-all outline-none ${
                activeTab === "resume"
                  ? "bg-neutral-800 text-white shadow-sm"
                  : "text-neutral-500 hover:bg-neutral-800/50 hover:text-neutral-300 cursor-pointer"
              }`}
            >
              Currículo Otimizado
            </button>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="max-w-5xl mx-auto flex flex-col items-center px-4 sm:px-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-32">
            <Spinner />
            <p className="text-sm font-medium text-neutral-400 tracking-widest uppercase">
              Carregando informações...
            </p>
          </div>
        ) : (
          <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
            <Form
              fields={activeTab === "job" ? jobFields : resumeFields}
              formConfig={jobApplicationForm}
              disabled={!formValueChanged}
              submitLabel="Salvar Alterações"
            />
          </div>
        )}
      </div>

      {/* Modal: Re-otimizar */}
      {showReoptimizeModal && (
        <div
          onClick={() => setShowReoptimizeModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reoptimize-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-7 shadow-[0_0_40px_rgba(0,0,0,0.6)] animate-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setShowReoptimizeModal(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-white cursor-pointer"
              aria-label="Fechar"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3.5 pr-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-200">
                <SparklesIcon className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="reoptimize-modal-title"
                  className="text-lg font-bold tracking-tight text-neutral-100"
                >
                  Re-otimizar Currículo
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-400">
                  A IA vai gerar uma nova versão usando seu perfil atual e os dados desta vaga.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="reoptimize-instructions"
                  className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
                >
                  Instruções adicionais (opcional)
                </label>
                <span className="text-[11px] tabular-nums text-neutral-500">
                  {reoptimizeInstructions.length}/1000
                </span>
              </div>
              <textarea
                id="reoptimize-instructions"
                value={reoptimizeInstructions}
                onChange={(e) => setReoptimizeInstructions(e.target.value)}
                maxLength={1000}
                placeholder="Ex: Destaque mais minha experiência em Python/FastAPI e projetos de arquitetura..."
                rows={4}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 p-3.5 text-sm text-neutral-100 placeholder-neutral-600 outline-none resize-none transition-all focus:border-neutral-600 focus:ring-4 focus:ring-neutral-800/60"
              />
              <p className="mt-2 text-xs text-neutral-500">
                A versão atual do currículo desta candidatura será substituída pela nova geração.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-neutral-800/80 pt-5">
              <button
                type="button"
                onClick={() => setShowReoptimizeModal(false)}
                className="rounded-xl border border-neutral-800 bg-transparent px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReoptimize}
                className="flex items-center gap-2 rounded-xl bg-neutral-100 px-5 py-2.5 text-sm font-semibold !text-neutral-900 transition-all hover:bg-white active:scale-[0.98] cursor-pointer"
              >
                <SparklesIcon className="h-4 w-4" />
                Re-otimizar agora
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Excluir Candidatura */}
      {showDeleteModal && (
        <div
          onClick={() => setShowDeleteModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-neutral-100 mb-2">
              Excluir candidatura?
            </h3>
            <p className="text-sm text-neutral-400 mb-6">
              Esta ação removerá permanentemente a candidatura{" "}
              <span className="font-semibold text-neutral-200">
                {initialData?.job_title || "selecionada"}
              </span>{" "}
              e o currículo otimizado associado.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-neutral-700 bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-neutral-200 hover:bg-neutral-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500"
              >
                <TrashIcon className="h-4 w-4" />
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default withAuth(JobApplicationPage);
