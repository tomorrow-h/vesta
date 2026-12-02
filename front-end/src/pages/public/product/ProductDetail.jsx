import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations, translateUi } from "@/i18n/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";

import { productService } from "../../../services/productService";
import ProductReviews from "../../../components/product/reviews/ProductReviews.jsx";

import "./ProductDetail.css";

// =====================================================
// HELPERS
// =====================================================

function unwrapResponse(response) {
    let result = response;

    for (let i = 0; i < 4; i++) {
        if (
            result &&
            typeof result === "object" &&
            !Array.isArray(result) &&
            result.data &&
            typeof result.data === "object"
        ) {
            result = result.data;
        } else {
            break;
        }
    }

    return result;
}

function extractProductDetail(response) {
    const data = unwrapResponse(response);

    if (data?.product) {
        return {
            product: data.product,
            images: data.images || data.product.images || [],
            specifications: data.specifications ?? data.product.specifications,
        };
    }

    return {
        product: data,
        images: data?.images || [],
        specifications: data?.specifications,
    };
}

function ProductSpecifications({ specifications }) {
    const tUi = useUiTranslations();
    if (!specifications.length) return null;

    return (
        <section className="pd-specifications" aria-labelledby="product-specifications-title">
            <h3 id="product-specifications-title">{tUi("specifications")}</h3>
            <dl className="pd-spec-list">
                {specifications.map(({ attributeId, name, code, dataType, value, unit }) => {
                    const isBoolean = dataType === "boolean";
                    const displayValue = isBoolean
                        ? tUi(["1", "true"].includes(String(value)) ? "yes" : "no")
                        : [value, unit].filter(part => part != null && part !== "").join(" ");

                    return (
                        <div className="pd-spec-row" key={attributeId ?? code}>
                            <dt>{name}</dt>
                            <dd>{displayValue}</dd>
                        </div>
                    );
                })}
            </dl>
        </section>
    );
}

function formatPrice(price, locale = "vi") {
    const value = Number(price);

    if (!Number.isFinite(value)) return translateUi("contact");

    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "VND",
    }).format(value);
}

function getProductId(product) {
    return product?.id ?? product?.productId ?? product?.product_id;
}

function getProductName(product) {
    return product?.name || product?.productName || translateUi("products");
}

function getThumbnail(product) {
    return (
        product?.thumbnailImage ||
        product?.thumbnail_image ||
        product?.thumbnailUrl ||
        product?.thumbnail_url ||
        product?.thumbnail?.url ||
        product?.image ||
        ""
    );
}

function getImagePath(image) {
    if (typeof image === "string") return image;

    return (
        image?.imagePath ||
        image?.image_path ||
        image?.url ||
        image?.path ||
        ""
    );
}

function getImageAlt(image, product, index) {
    return (
        image?.altText ||
        image?.alt_text ||
        translateUi("productImageNumber", { name: getProductName(product), number: index + 1 })
    );
}

function getCategoryName(product) {
    return (
        product?.category?.name ||
        product?.categoryName ||
        product?.category_name ||
        translateUi("vestaFurniture")
    );
}

function getStock(product) {
    return Number(
        product?.stockQuantity ??
        product?.stock_quantity ??
        product?.stock ??
        0
    );
}

function getStatus(product) {
    return String(product?.status || "").toUpperCase();
}

function getDescription(product) {
    return (
        product?.description ||
        product?.shortDescription ||
        product?.short_description ||
        ""
    );
}

function getErrorMessage(error) {
    return error?.message || translateUi("unableToLoadProductInformation");
}

// =====================================================
// IMAGE GALLERY
// =====================================================

function ProductGallery({ product, images }) {
    const tUi = useUiTranslations();
    const [activeIndex, setActiveIndex] = useState(0);
    const [imageError, setImageError] = useState(false);
    const touchStart = useRef(null);

    const galleryImages = useMemo(() => {
        const thumbnail = getThumbnail(product);

        const additionalImages = [...images]
            .sort(
                (a, b) =>
                    Number(a?.sortOrder ?? a?.sort_order ?? 0) -
                    Number(b?.sortOrder ?? b?.sort_order ?? 0)
            )
            .map((image, index) => ({
                src: getImagePath(image),
                alt: getImageAlt(image, product, index + 1),
                id: image?.id ?? image?.imageId ?? index,
            }))
            .filter((image) => image.src);

        const result = [];

        if (thumbnail) {
            result.push({
                src: thumbnail,
                alt: tUi("productCoverImage", { name: getProductName(product) }),
                id: "thumbnail",
            });
        }

        additionalImages.forEach((image) => {
            if (
                !result.some(
                    (item) => item.src === image.src
                )
            ) {
                result.push(image);
            }
        });

        return result;
    }, [product, images, tUi]);

    useEffect(() => {
        setActiveIndex(0);
        setImageError(false);
    }, [product?.id]);

    const activeImage = galleryImages[activeIndex];

    const changeImage = (index) => {
        if (index < 0 || index >= galleryImages.length) return;

        setActiveIndex(index);
        setImageError(false);
    };

    const previousImage = () => {
        changeImage(
            (activeIndex - 1 + galleryImages.length) %
            galleryImages.length
        );
    };

    const nextImage = () => {
        changeImage(
            (activeIndex + 1) % galleryImages.length
        );
    };

    const handleTouchStart = (event) => {
        touchStart.current = event.touches[0].clientX;
    };

    const handleTouchEnd = (event) => {
        if (touchStart.current === null) return;

        const difference =
            event.changedTouches[0].clientX -
            touchStart.current;

        if (Math.abs(difference) > 50) {
            difference > 0 ? previousImage() : nextImage();
        }

        touchStart.current = null;
    };

    return (
        <section className="pd-gallery">
            <div
                className="pd-main-image"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {activeImage && !imageError ? (
                    <img
                        src={activeImage.src}
                        alt={activeImage.alt}
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="pd-image-placeholder">
                        <span>▧</span>
                        <p>{tUi("noProductImagesYet")}</p>
                    </div>
                )}

                {galleryImages.length > 1 && (
                    <>
                        <button
                            type="button"
                            className="pd-gallery-arrow pd-gallery-prev"
                            onClick={previousImage}
                            aria-label={tUi("previousImage")}
                        >
                            ‹
                        </button>

                        <button
                            type="button"
                            className="pd-gallery-arrow pd-gallery-next"
                            onClick={nextImage}
                            aria-label={tUi("nextImage")}
                        >
                            ›
                        </button>

                        <div className="pd-image-counter">
                            {activeIndex + 1} / {galleryImages.length}
                        </div>
                    </>
                )}
            </div>

            {galleryImages.length > 1 && (
                <div className="pd-thumbnail-list">
                    {galleryImages.map((image, index) => (
                        <button
                            type="button"
                            key={image.id}
                            className={`pd-thumbnail ${
                                activeIndex === index ? "active" : ""
                            }`}
                            onClick={() => changeImage(index)}
                            aria-label={tUi("viewImageNumber", { number: index + 1 })}
                            aria-pressed={activeIndex === index}
                        >
                            <img
                                src={image.src}
                                alt={image.alt}
                                loading="lazy"
                            />
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}

// =====================================================
// LOADING
// =====================================================

function ProductDetailLoading() {
    const tUi = useUiTranslations();
    return (
        <div className="pd-container">
            <div className="pd-loading">
                <span className="pd-spinner" />
                <p>{tUi("loadingProductInformation")}</p>
            </div>
        </div>
    );
}

// =====================================================
// ERROR
// =====================================================

function ProductDetailError({ message }) {
    const tUi = useUiTranslations();
    return (
        <div className="pd-container">
            <div className="pd-error">
                <span className="pd-error-icon">!</span>
                <h2>{tUi("productNotFound")}</h2>
                <p>{message}</p>

                <Link to="/products" className="pd-primary-button">
                    {tUi("backToProducts")}</Link>
            </div>
        </div>
    );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

export default function ProductDetail() {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [images, setImages] = useState([]);
    const [specifications, setSpecifications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadProduct() {
            setLoading(true);
            setError("");
            setProduct(null);
            setImages([]);
            setSpecifications([]);

            try {
                const response = await productService.getById(id);

                if (cancelled) return;

                const result = extractProductDetail(response);

                if (
                    !result.product ||
                    !getProductId(result.product)
                ) {
                    throw new Error(
                        tUi("invalidProductData")
                    );
                }

                setProduct(result.product);
                setSpecifications(Array.isArray(result.specifications)
                    ? result.specifications.filter(spec => spec?.name && spec.value != null && String(spec.value).trim() !== "")
                    : []);

                setImages(
                    Array.isArray(result.images)
                        ? result.images
                        : []
                );
            } catch (err) {
                if (cancelled) return;

                console.error(
                    "[ProductDetail] Load error:",
                    err
                );

                setError(getErrorMessage(err));
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (id) {
            loadProduct();
        } else {
            setError(tUi("unableToIdentifyTheProduct"));
            setLoading(false);
        }

        return () => {
            cancelled = true;
        };
    }, [id, tUi]);

    if (loading) {
        return (
            <>
                <ProductDetailLoading />
            </>
        );
    }

    if (error || !product) {
        return (
            <>
                <ProductDetailError
                    message={error || tUi("thisProductDoesNotExist")}
                />
            </>
        );
    }

    const stock = getStock(product);
    const status = getStatus(product);

    const isPublished = status === "PUBLISHED";
    const isAvailable = stock > 0 && isPublished;

    const name = getProductName(product);

    const shortDescription =
        product.shortDescription ||
        product.short_description ||
        "";

    const description = getDescription(product);

    const categoryName = getCategoryName(product);

    return (
        <div className="product-detail-page">
            <div className="pd-container">


                {/* PRODUCT OVERVIEW */}
                <section className="pd-overview">

                    {/* IMAGE GALLERY */}
                    <ProductGallery
                        product={product}
                        images={images}
                    />

                    {/* PRODUCT INFORMATION */}
                    <div className="pd-information">

                        <div className="pd-category">
                            {categoryName}
                        </div>

                        <h1>{name}</h1>

                        <div className="pd-meta">
                            <span>
                                SKU: {product.sku || tUi("comingSoon")}
                            </span>

                            <span className="pd-meta-divider" />

                            <span>
                                {tUi("productId")}{getProductId(product)}
                            </span>
                        </div>

                        <div className="pd-price">
                            {formatPrice(product.price, locale)}
                        </div>

                        {shortDescription && (
                            <p className="pd-short-description">
                                {shortDescription}
                            </p>
                        )}

                        <div className="pd-separator" />

                        {/* STOCK */}
                        <div className="pd-stock-info">
                            <span className="pd-info-label">
                                {tUi("availability")}</span>

                            {isAvailable ? (
                                <span className="pd-stock-badge available">
                                    <span /> {tUi("inStock")}</span>
                            ) : (
                                <span className="pd-stock-badge unavailable">
                                    <span /> {tUi("outOfStock")}</span>
                            )}
                        </div>

                        <div className="pd-stock-info">
                            <span className="pd-info-label">
                                {tUi("quantity")}</span>

                            <strong>
                                {stock > 0
                                    ? tUi("stockCount", { count: stock })
                                    : tUi("temporarilyOutOfStock")}
                            </strong>
                        </div>

                        <div className="pd-separator" />

                        {/* PURCHASE PLACEHOLDER */}
                        <div className="pd-contact-box">
                            <div className="pd-contact-icon">
                                ♧
                            </div>

                            <div>
                                <strong>
                                    {tUi("makeYourLivingSpaceYourOwn")}</strong>

                                <p>
                                    {tUi("contactVestaForAdviceOnFurnitureAnd")}</p>
                            </div>
                        </div>

                    </div>
                </section>

                {/* PRODUCT DESCRIPTION */}
                <section className="pd-description-section">

                    <div className="pd-section-heading">
                        <span>{tUi("productInformation")}</span>
                        <h2>{tUi("fullDescription")}</h2>
                    </div>

                    <div className="pd-description-content">
                        {description ? (
                            <p>{description}</p>
                        ) : (
                            <p className="pd-no-description">
                                {tUi("theProductDescriptionIsBeingUpdated")}</p>
                        )}
                    </div>

                    <ProductSpecifications specifications={specifications} />

                    <div className="pd-specifications">
                        <h3>{tUi("basicInformation")}</h3>

                        <div className="pd-spec-row">
                            <span>{tUi("productName")}</span>
                            <strong>{name}</strong>
                        </div>

                        <div className="pd-spec-row">
                            <span>{tUi("sku")}</span>
                            <strong>
                                {product.sku || tUi("pendingUpdate")}
                            </strong>
                        </div>

                        <div className="pd-spec-row">
                            <span>{tUi("category")}</span>
                            <strong>{categoryName}</strong>
                        </div>

                        <div className="pd-spec-row">
                            <span>{tUi("price")}</span>
                            <strong>{formatPrice(product.price, locale)}</strong>
                        </div>

                        <div className="pd-spec-row">
                            <span>{tUi("availability2")}</span>
                            <strong>
                                {isAvailable
                                    ? tUi("availableForSale")
                                    : tUi("temporarilyOutOfStock")}
                            </strong>
                        </div>
                    </div>

                </section>

                {/* REVIEWS & COMMENTS */}
                <ProductReviews productId={getProductId(product)} />

                {/* BACK */}
                <div className="pd-back">
                    <Link to="/products">
                        {tUi("keepExploringProducts")}</Link>
                </div>

            </div>
        </div>
    );
}
