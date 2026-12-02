interface CellTextProps {
  children: string | number;
}

/** Keep list rows readable; the full value remains in the DOM and hover title. */
export default function CellText({ children }: CellTextProps) {
  return (
    <span className="management-cell-text" title={String(children)}>
      {children}
    </span>
  );
}
