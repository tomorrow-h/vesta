import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations } from "@/i18n/ui";
import { Link } from "react-router";
import "./ProductCard.css";

const formatPrice = (price, locale = "vi") =>
    new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "VND",
    }).format(price);

export default function ProductCard({
    product,
    onAddToCart,
}) {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const {
        id,
        name,
        code,
        price,
        originalPrice,
        image,
        category,
        stock,
        rating,
    } = product;

    const hasDiscount =
        originalPrice > price && originalPrice > 0;

    const discount = hasDiscount
        ? Math.round(
            ((originalPrice - price) / originalPrice) * 100
        )
        : 0;

    const outOfStock = stock <= 0;

    return (
        <article className="product-card">

            <div className="product-card-image">
                <Link to={`/products/${id}`}>
                    <img
                        src={image || "/images/product-placeholder.svg"}
                        alt={name}
                        loading="lazy"
                        onError={(e) => {
                            e.currentTarget.src =
                                "/images/product-placeholder.svg";
                        }}
                    />
                </Link>

                {hasDiscount && (
                    <span className="product-discount">
                        -{discount}%
                    </span>
                )}

                {outOfStock && (
                    <span className="product-out-stock">
                        {tUi("outOfStock")}</span>
                )}

                <button
                    type="button"
                    className="product-quick-add"
                    disabled={outOfStock}
                    onClick={() => onAddToCart?.(product)}
                >
                    <span>+</span> {tUi("addToCart")}</button>
            </div>

            <div className="product-card-content">

                <span className="product-category">
                    {category}
                </span>

                <Link
                    to={`/products/${id}`}
                    className="product-name"
                >
                    {name}
                </Link>

                <span className="product-code">
                    {tUi("code")}{" "}{code || id}
                </span>

                <div className="product-rating">
                    {rating > 0 ? (
                        <>
                            <span>★</span>
                            <span>{rating.toFixed(1)}</span>
                        </>
                    ) : (
                        <span>{tUi("noReviewsYet")}</span>
                    )}
                </div>

                <div className="product-price">
                    <strong>{formatPrice(price, locale)}</strong>

                    {hasDiscount && (
                        <del>{formatPrice(originalPrice, locale)}</del>
                    )}
                </div>

                <Link
                    to={`/products/${id}`}
                    className="product-detail-link"
                >
                    {tUi("viewDetails")}</Link>

            </div>
        </article>
    );
}