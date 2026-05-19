import React from "react";

interface Props {
  title: string;
  count: number | string;
  icon: React.ReactNode;
}

export default function Counter({ title, count, icon }: Readonly<Props>) {
  return (
    <div
      className="
        group flex h-[110px] w-full flex-col justify-center gap-3
        rounded-2xl border border-neutral-800/60 bg-neutral-900/30
        p-5 shadow-sm backdrop-blur-xl transition-all duration-300
        hover:border-neutral-700/80 hover:bg-neutral-900/50
      "
    >
      <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
        {title}
      </span>

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-neutral-800/50 p-2 text-neutral-400 shadow-inner transition-colors group-hover:text-neutral-200">
          {icon}
        </div>
        <span className="text-3xl font-bold tracking-tight text-neutral-100">
          {count}
        </span>
      </div>
    </div>
  );
}