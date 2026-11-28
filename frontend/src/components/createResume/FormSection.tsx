import type { ReactNode } from "react";

interface Props {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function FormSection({ title, hint, children }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(26,75,140,0.04)] sm:p-5 md:p-6">
      <div className="mb-5">
        <h2 className="text-xl">{title}</h2>
        {hint && <p className="mt-1 text-sm leading-relaxed text-text/65">{hint}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
