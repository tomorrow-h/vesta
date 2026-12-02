import type { ReactNode } from "react";

interface ManagementPageProps {
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  statistics?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Shared frame for catalog and business lists. Keep feature logic in each page. */
export default function ManagementPage({
  title,
  description,
  actions,
  statistics,
  className = "",
  children,
}: ManagementPageProps) {
  return (
    <section
      className={`admin-business admin-management management-page ${className}`}
    >
      <header className="management-page__header">
        <div className="management-page__heading">
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="management-page__actions">{actions}</div>
      </header>
      {statistics && (
        <div className="management-page__statistics">{statistics}</div>
      )}
      {children}
    </section>
  );
}
