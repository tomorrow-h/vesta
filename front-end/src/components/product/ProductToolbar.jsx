import { useUiTranslations } from "@/i18n/ui";
import "./ProductToolbar.css";

export default function ProductToolbar({
    search,
    onSearchChange,
    sort,
    onSortChange,
    view,
    onViewChange,
    total,
    onToggleFilters,
}) {
    const tUi = useUiTranslations();
    return (
        <div className="product-toolbar">

            <div className="toolbar-result">
                {tUi("found")}{" "}<strong>{total}</strong> {tUi("products2")}</div>

            <div className="toolbar-actions">

                <button
                    type="button"
                    className="mobile-filter-button"
                    onClick={onToggleFilters}
                >
                    {tUi("filters2")}</button>

                <div className="toolbar-search">
                    <input
                        type="search"
                        placeholder={tUi("searchByProductNameOrSku")}
                        value={search}
                        onChange={(e) =>
                            onSearchChange(e.target.value)
                        }
                    />
                    <span>⌕</span>
                </div>

                <select
                    value={sort}
                    onChange={(e) => onSortChange(e.target.value)}
                    aria-label={tUi("sortProducts")}
                >
                    <option value="newest">{tUi("newestFirst")}</option>
                    <option value="price-asc">{tUi("priceLowToHigh")}</option>
                    <option value="price-desc">{tUi("priceHighToLow")}</option>
                    <option value="name-asc">{tUi("nameAZ")}</option>
                    <option value="name-desc">{tUi("nameZA")}</option>
                </select>

                <div className="view-switch">
                    <button
                        type="button"
                        className={view === "grid" ? "active" : ""}
                        onClick={() => onViewChange("grid")}
                        aria-label={tUi("gridView")}
                    >
                        ▦
                    </button>

                    <button
                        type="button"
                        className={view === "list" ? "active" : ""}
                        onClick={() => onViewChange("list")}
                        aria-label={tUi("listView")}
                    >
                        ☰
                    </button>
                </div>
            </div>
        </div>
    );
}