import type { CSSProperties, ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/admin/tailadmin/components/ui/table";

export interface ContentColumn {
  key: string;
  label: ReactNode;
  className?: string;
}

/**
 * Shared TailAdmin table frame for content lists (news, comments, contacts...).
 * Renders loading / empty rows so every page behaves the same way.
 */
export default function ContentTable({
  columns,
  loading,
  loadingText,
  isEmpty,
  emptyTitle,
  emptyText,
  minWidth = 860,
  children,
}: {
  columns: ContentColumn[];
  loading?: boolean;
  loadingText?: ReactNode;
  isEmpty?: boolean;
  emptyTitle?: ReactNode;
  emptyText?: ReactNode;
  minWidth?: number;
  children?: ReactNode;
}) {
  const state = loading ? "loading" : isEmpty ? "empty" : null;
  return (
    <div
      className="content-table-wrapper"
      style={{ "--content-table-min": `${minWidth}px` } as CSSProperties}
    >
      <Table className="content-table">
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.key} isHeader className={column.className}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {state ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <div className="content-table__state">
                  {state === "loading" ? (
                    <span className="content-table__spinner" aria-hidden />
                  ) : (
                    <span className="content-table__icon" aria-hidden>
                      ▦
                    </span>
                  )}
                  <strong>{state === "loading" ? loadingText : emptyTitle}</strong>
                  {state === "empty" && emptyText && <p>{emptyText}</p>}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            children
          )}
        </TableBody>
      </Table>
    </div>
  );
}
