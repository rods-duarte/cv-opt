interface Props {
  title: string;
  count: number | string;
  icon: React.ReactNode;
}

export default function Counter({ title, count, icon }: Readonly<Props>) {
  return (
    <div
      className="
        flex h-[100px] w-full flex-col justify-center gap-2
        rounded-lg border border-neutral-800 bg-neutral-900/50
        p-4 shadow-lg backdrop-blur-[25px]
      "
    >
      <span className="text-sm text-neutral-400">{title}</span>

      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[26px] font-bold text-neutral-100">{count}</span>
      </div>
    </div>
  );
}