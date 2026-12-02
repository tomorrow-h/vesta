import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/admin/tailadmin/components/ui/pagination";

export default function Pagination({
  currentPage = 1,
  totalPages = 0,
  hasPreviousPage,
  hasNextPage,
  onPageChange,
  maxVisiblePages = 5,
}: {
  currentPage?: number;
  totalPages?: number;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
  onPageChange?: (page: number) => void;
  maxVisiblePages?: number;
}) {
  const page = Number(currentPage) || 1;
  const total = Number(totalPages) || 0;
  if (total <= 1) return null;
  const count = Math.max(1, maxVisiblePages);
  const start = Math.max(
    1,
    Math.min(page - Math.floor(count / 2), total - count + 1),
  );
  const end = Math.min(total, start + count - 1);
  const link = (target: number) => (
    <PaginationItem key={target}>
      <PaginationLink
        href="#"
        isActive={target === page}
        onClick={(event) => {
          event.preventDefault();
          if (target !== page) onPageChange?.(target);
        }}
      >
        {target}
      </PaginationLink>
    </PaginationItem>
  );
  return (
    <PaginationRoot>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            size="icon"
            disabled={!(hasPreviousPage ?? page > 1)}
            onClick={(event) => {
              event.preventDefault();
              onPageChange?.(page - 1);
            }}
          />
        </PaginationItem>
        {start > 1 && link(1)}
        {start > 2 && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {Array.from({ length: end - start + 1 }, (_, index) =>
          link(start + index),
        )}
        {end < total - 1 && (
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {end < total && link(total)}
        <PaginationItem>
          <PaginationNext
            href="#"
            size="icon"
            disabled={!(hasNextPage ?? page < total)}
            onClick={(event) => {
              event.preventDefault();
              onPageChange?.(page + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
}
