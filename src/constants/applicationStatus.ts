export type ApplicationStatus = "draft" | "sent" | "ongoing" | "completed" | "failed";

export interface ApplicationStatusOption {
  value: ApplicationStatus;
  label: string;
  color: "gray" | "blue" | "yellow" | "green" | "red";
  dotClass: string;
  badgeClass: string;
}

export const APPLICATION_STATUS_OPTIONS: ApplicationStatusOption[] = [
  {
    value: "draft",
    label: "Rascunho",
    color: "gray",
    dotClass: "bg-neutral-400",
    badgeClass: "bg-neutral-800/70 text-neutral-300 border-neutral-700",
  },
  {
    value: "sent",
    label: "Enviada",
    color: "blue",
    dotClass: "bg-sky-400",
    badgeClass: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  },
  {
    value: "ongoing",
    label: "Entrevista",
    color: "yellow",
    dotClass: "bg-amber-400",
    badgeClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },
  {
    value: "completed",
    label: "Aprovada",
    color: "green",
    dotClass: "bg-emerald-400",
    badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  {
    value: "failed",
    label: "Encerrada",
    color: "red",
    dotClass: "bg-rose-400",
    badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  },
];

export const APPLICATION_STATUS_MAP: Record<string, ApplicationStatusOption> =
  Object.fromEntries(APPLICATION_STATUS_OPTIONS.map((opt) => [opt.value, opt]));
