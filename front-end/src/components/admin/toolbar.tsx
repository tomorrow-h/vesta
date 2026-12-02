import type { ReactNode } from "react";

/** Filter bar inside a content Card; columns adapt to the number of fields. */
export default function Toolbar({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`admin-toolbar content-toolbar ${className}`}>{children}</div>
  );
}
