import type { ReactNode } from "react";

type AboutSectionProps = {
  title: string;
  children: ReactNode;
};

export default function AboutSection({ title, children }: AboutSectionProps) {
  return (
    <section className="rounded-3xl border-2 border-navy bg-white/85 p-4 shadow-[0_6px_0_0_#1e3a8a] sm:p-6">
      <h2 className="text-xl font-bold text-[var(--text-heading)] lg:text-2xl">{title}</h2>
      <div className="mt-4 text-sm leading-relaxed text-[var(--text-body)] lg:text-base">
        {children}
      </div>
    </section>
  );
}
