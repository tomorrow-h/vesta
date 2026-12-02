import { useUiTranslations } from "@/i18n/ui";
import "./ProductEmpty.css";

export default function ProductEmpty({ onReset }) {
    const tUi = useUiTranslations();
    return (
        <div className="product-empty">
            <div className="empty-icon">⌕</div>

            <h3>{tUi("productNotFound")}</h3>

            <p>
                {tUi("noProductsMatchYourSearchAndFilters")}</p>

            <button onClick={onReset}>
                {tUi("clearFilters")}</button>
        </div>
    );
}