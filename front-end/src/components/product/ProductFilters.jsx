import { useUiTranslations } from "@/i18n/ui";
import "./ProductFilters.css";

export default function ProductFilters({
    categories,
    filters,
    onChange,
    onReset,
}) {
    const tUi = useUiTranslations();
    const update = (key, value) => {
        onChange({
            ...filters,
            [key]: value,
        });
    };

    return (
        <aside className="product-filters">

            <div className="filter-heading">
                <h3>{tUi("productFilters")}</h3>

                <button onClick={onReset}>
                    {tUi("clearAll")}</button>
            </div>

            {/* Category */}
            <section className="filter-section">
                <h4>{tUi("productCategories")}</h4>

                <label className="filter-option">
                    <input
                        type="radio"
                        name="category"
                        checked={!filters.category}
                        onChange={() => update("category", "")}
                    />
                    <span>{tUi("allProducts")}</span>
                </label>

                {categories.map((category) => (
                    <label
                        key={category.id}
                        className="filter-option"
                    >
                        <input
                            type="radio"
                            name="category"
                            checked={
                                String(filters.category) ===
                                String(category.id)
                            }
                            onChange={() =>
                                update("category", category.id)
                            }
                        />

                        <span>{category.name}</span>
                        <small>{category.count}</small>
                    </label>
                ))}
            </section>

            {/* Price */}
            <section className="filter-section">
                <h4>{tUi("priceRange")}</h4>

                {[
                    { label: tUi("allPrices"), min: "", max: "" },
                    { label: tUi("under2Million"), min: 0, max: 2000000 },
                    { label: tUi("25Million"), min: 2000000, max: 5000000 },
                    { label: tUi("510Million"), min: 5000000, max: 10000000 },
                    { label: tUi("1020Million"), min: 10000000, max: 20000000 },
                    { label: tUi("over20Million"), min: 20000000, max: "" },
                ].map((item) => {
                    const selected =
                        String(filters.minPrice) === String(item.min) &&
                        String(filters.maxPrice) === String(item.max);

                    return (
                        <label
                            key={item.label}
                            className="filter-option"
                        >
                            <input
                                type="radio"
                                name="price"
                                checked={selected}
                                onChange={() => {
                                    onChange({
                                        ...filters,
                                        minPrice: item.min,
                                        maxPrice: item.max,
                                    });
                                }}
                            />
                            <span>{item.label}</span>
                        </label>
                    );
                })}

                <div className="price-custom">
                    <input
                        type="number"
                        min="0"
                        placeholder={tUi("from")}
                        value={filters.minPrice}
                        onChange={(e) =>
                            update("minPrice", e.target.value)
                        }
                    />

                    <span>-</span>

                    <input
                        type="number"
                        min="0"
                        placeholder={tUi("to")}
                        value={filters.maxPrice}
                        onChange={(e) =>
                            update("maxPrice", e.target.value)
                        }
                    />
                </div>
            </section>

            {/* Availability */}
            <section className="filter-section">
                <h4>{tUi("availability2")}</h4>

                <label className="filter-option">
                    <input
                        type="radio"
                        name="stock"
                        checked={filters.stock === "all"}
                        onChange={() => update("stock", "all")}
                    />
                    <span>{tUi("all")}</span>
                </label>

                <label className="filter-option">
                    <input
                        type="radio"
                        name="stock"
                        checked={filters.stock === "available"}
                        onChange={() =>
                            update("stock", "available")
                        }
                    />
                    <span>{tUi("inStock")}</span>
                </label>

                <label className="filter-option">
                    <input
                        type="radio"
                        name="stock"
                        checked={filters.stock === "out"}
                        onChange={() => update("stock", "out")}
                    />
                    <span>{tUi("outOfStock")}</span>
                </label>
            </section>

        </aside>
    );
}