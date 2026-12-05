import type { ReactNode } from "react";

interface ProfileCardProps {
  id: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function ProfileCard({
  id,
  title,
  children,
  action,
  className = "",
}: ProfileCardProps) {
  return (
    <section
      aria-labelledby={id}
      className={`flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6 lg:p-7 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-xl font-semibold text-ink">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
