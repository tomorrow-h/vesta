import { useUiTranslations } from "@/i18n/ui";
import "./ProductPagination.css";

export default function ProductPagination({ page, totalPages, onPageChange }) {
  const tUi = useUiTranslations();
  if (totalPages <= 1) return null;

  const pages = Array.from(
    new Set([
      1,
      ...Array.from({ length: 5 }, (_, index) => page - 2 + index),
      totalPages,
    ]),
  )
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav className="product-pagination" aria-label={tUi("pagination")}>
      <button
        type="button"
        aria-label={tUi("previousPage")}
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹
      </button>

      {pages.map((number, index) => (
        <span key={number}>
          {index > 0 && number - pages[index - 1] > 1 && (
            <span aria-hidden="true">…</span>
          )}
          <button
            type="button"
            aria-label={tUi("pageNumber", { page: number })}
            aria-current={page === number ? "page" : undefined}
            className={page === number ? "active" : ""}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        </span>
      ))}

      <button
        type="button"
        aria-label={tUi("nextPage")}
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        ›
      </button>
    </nav>
  );
}
