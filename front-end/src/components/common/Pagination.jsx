import { useTranslations } from '../../admin/tailadmin/i18n/hooks';
import './pagination.css';

const Pagination = ({
	currentPage = 1,
	totalPages = 0,
	hasPreviousPage,
	hasNextPage,
	onPageChange,
	maxVisiblePages = 5,
}) => {
	const t = useTranslations('site.common');
	const page = Number(currentPage) || 1;
	const total = Number(totalPages) || 0;

	if (total <= 1) {
		return null;
	}

	const canGoPrevious =
              hasPreviousPage ?? page > 1;

	const canGoNext =
              hasNextPage ?? page < total;

	const getVisiblePages = () => {
		const visiblePages = Math.min(maxVisiblePages, total);
		/* Relative index of current page in pagination window */
		const relativeIndex = Math.floor(visiblePages / 2);

		/*
		 * Start = page - relativeIndex
		 * But we have to make sure it is at least 1 and at most total - visiblePages + 1.
		 * Thus, not to overflow the pagination window.
		 */
		const start = Math.min(
			Math.max(1, page - relativeIndex),
			total - visiblePages + 1
		);

		const pages = new Array(visiblePages);
		for (let i = 0; i < visiblePages; i++) {
			pages[i] = start + i;
		}
		return pages;
	};

	const handlePageChange = (nextPage) => {
		if (
			nextPage < 1 ||
				nextPage > total ||
				nextPage === page
		) {
			return;
		}

		onPageChange?.(nextPage);
	};

	const pages = getVisiblePages();

	return (
		<nav className="pagination" aria-label={t("paginationNav")}>
			<button
				type="button"
				className="pagination__button pagination__arrow"
				onClick={() => handlePageChange(page - 1)}
				disabled={!canGoPrevious}
				aria-label={t("previousPage")}
			>
				‹
			</button>

			{pages[0] > 1 && (
				<>
					<button
						type="button"
						className="pagination__button"
						onClick={() => handlePageChange(1)}
					>
						1
					</button>

					{pages[0] > 2 && (
						<span className="pagination__ellipsis">
							...
						</span>
					)}
				</>
			)}

			{pages.map((pageNumber) => (
				<button
					key={pageNumber}
					type="button"
					className={`pagination__button ${
                        pageNumber === page
                            ? 'pagination__button--active'
                            : ''
                    }`}
					onClick={() => handlePageChange(pageNumber)}
					aria-current={
						pageNumber === page ? 'page' : undefined
					}
				>
					{pageNumber}
				</button>
			))}

			{pages[pages.length - 1] < total && (
				<>
					{pages[pages.length - 1] < total - 1 && (
						<span className="pagination__ellipsis">
							...
						</span>
					)}

					<button
						type="button"
						className="pagination__button"
						onClick={() => handlePageChange(total)}
					>
						{total}
					</button>
				</>
			)}

			<button
				type="button"
				className="pagination__button pagination__arrow"
				onClick={() => handlePageChange(page + 1)}
				disabled={!canGoNext}
				aria-label={t("nextPage")}
			>
				›
			</button>
		</nav>
	);
};

export default Pagination;
