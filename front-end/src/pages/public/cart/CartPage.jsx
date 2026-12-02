import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations, translateUi } from "@/i18n/ui";
import { env } from "@/config/env";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";

import cartService from "../../../services/cartService";
import { useCart } from "../../../contexts/CartContext";

import "./CartPage.css";

const BACKEND_URL = env.backendBaseUrl;

function extractCart(response) {
  let data = response?.data ?? response;

  // Hỗ trợ trường hợp response.data.data
  if (data?.data && !Array.isArray(data.data)) {
    data = data.data;
  }

  // Một số API có thể bọc giỏ hàng trong cart
  return data?.cart ?? data ?? {};
}

function resolveImageUrl(image) {
  if (!image) return "";

  if (typeof image === "object") {
    image = image.url || image.path || image.imageUrl || image.image || "";
  }

  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  const path = image.trim();

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("data:")
  ) {
    return path;
  }

  return `${BACKEND_URL}/${path.replace(/^\/+/, "")}`;
}

function normalizeCartItem(item) {
  return {
    ...item,

    id: item.id ?? item.cartItemId ?? item.cart_item_id,

    productId: item.productId ?? item.product_id,

    name: item.productName ?? item.product_name ?? item.name ?? translateUi("products"),

    slug: item.productSlug ?? item.product_slug ?? item.slug ?? "",

    price: Number(item.productPrice ?? item.product_price ?? item.price ?? 0),

    quantity: Number(item.quantity ?? 1),

    stock: Number(item.stockQuantity ?? item.stock_quantity ?? item.stock ?? 0),

    image: resolveImageUrl(
      item.thumbnailImage ?? item.thumbnail_image ?? item.image ?? "",
    ),
  };
}

function formatPrice(value, locale = "vi") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
  }).format(Number(value) || 0);
}

export default function CartPage() {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const { clearCart, fetchCart: refreshCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState("");

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await cartService.getCart();
      const cart = extractCart(response);

      const cartItems = Array.isArray(cart.items)
        ? cart.items
        : Array.isArray(cart.cartItems)
          ? cart.cartItems
          : Array.isArray(cart.cart_items)
            ? cart.cart_items
            : [];

      setItems(cartItems.map(normalizeCartItem));
    } catch (err) {
      console.error("Lỗi tải giỏ hàng:", err);

      setError(err?.message || tUi("unableToLoadYourCartPleaseTry"));
    } finally {
      setLoading(false);
    }
  }, [tUi]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const totalQuantity = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  const handleUpdateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    if (item.stock > 0 && newQuantity > item.stock) {
      setNotice(
        tUi("limitedStock", { name: item.name, count: item.stock }),
      );
      return;
    }

    try {
      setProcessingId(item.id);
      setNotice("");

      await cartService.updateItem(item.id, newQuantity);
      await refreshCart();

      await loadCart();
    } catch (err) {
      console.error("Lỗi cập nhật giỏ hàng:", err);

      setNotice(err?.message || tUi("unableToUpdateTheItemQuantity"));
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemoveItem = async (item) => {
    const confirmed = window.confirm(
      tUi("confirmRemoveCartItem", { name: item.name }),
    );

    if (!confirmed) return;

    try {
      setProcessingId(item.id);
      setNotice("");

      await cartService.removeItem(item.id);
      await refreshCart();

      setItems((current) =>
        current.filter((product) => product.id !== item.id),
      );

      setNotice(tUi("itemRemovedFromYourCart"));
    } catch (err) {
      console.error("Lỗi xóa sản phẩm:", err);

      setNotice(err?.message || tUi("unableToRemoveTheItem"));
    } finally {
      setProcessingId(null);
    }
  };

  const handleClearCart = async () => {
    if (items.length === 0) return;

    const confirmed = window.confirm(
      tUi("removeAllItemsFromYourCart"),
    );

    if (!confirmed) return;

    try {
      setClearing(true);
      setNotice("");

      await clearCart();

      setItems([]);
      setNotice(tUi("yourCartWasCleared"));
    } catch (err) {
      console.error("Lỗi xóa giỏ hàng:", err);

      setNotice(err?.message || tUi("unableToClearTheCart"));
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-loading">
            <div className="cart-spinner" />
            <p>{tUi("loadingYourCart")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-error">
            <span className="cart-error-icon">!</span>
            <h2>{tUi("unableToLoadCart")}</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={loadCart}
              className="cart-primary-button"
            >
              {tUi("tryAgain")}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">

        {/* HEADING */}
        <div className="cart-heading">
          <div>
            <span className="cart-eyebrow">VESTA INTERIOR</span>

            <h1>{tUi("yourShoppingCart")}</h1>

            <p>
              {tUi("reviewYourSelectedItemsBeforeCheckingOut")}</p>
          </div>

          <div className="cart-heading-count">
            <strong>{totalQuantity}</strong>
            <span>{tUi("products")}</span>
          </div>
        </div>

        {notice && <div className="cart-notice">{notice}</div>}

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              >
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                <circle cx="10" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
              </svg>
            </div>

            <h2>{tUi("shoppingCartIsEmpty")}</h2>

            <p>
              {tUi("yourCartIsEmptyTakeALook")}</p>

            <Link to="/products" className="cart-primary-button">
              {tUi("exploreProducts")}<span>→</span>
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* CART ITEMS */}
            <section className="cart-items-section">
              <div className="cart-items-header">
                <h2>
                  {tUi("selectedItems")}<span>({items.length})</span>
                </h2>

                <button
                  type="button"
                  className="cart-clear-button"
                  onClick={handleClearCart}
                  disabled={clearing || processingId !== null}
                >
                  {clearing ? tUi("removing") : tUi("clearAll")}
                </button>
              </div>

              <div className="cart-items-list">
                {items.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="cart-image-placeholder">VESTA</div>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <div>
                        <span className="cart-item-category">
                          {tUi("vestaFurniture2")}</span>

                        <h3>
                          {item.slug ? (
                            <Link to={`/products/${item.productId}`}>
                              {item.name}
                            </Link>
                          ) : (
                            item.name
                          )}
                        </h3>

                        {item.productId && (
                          <span className="cart-item-code">
                            {tUi("productId2")}{" "}{item.productId}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="cart-remove-button"
                        onClick={() => handleRemoveItem(item)}
                        disabled={processingId === item.id || clearing}
                      >
                        {tUi("removeItem")}</button>
                    </div>

                    <div className="cart-item-price">
                      <span>{tUi("unitPrice")}</span>
                      <strong>{formatPrice(item.price, locale)}</strong>
                    </div>

                    <div className="cart-item-quantity">
                      <span>{tUi("quantity2")}</span>

                      <div className="cart-quantity-control">
                        <button
                          type="button"
                          aria-label={tUi("decreaseQuantity")}
                          disabled={
                            item.quantity <= 1 ||
                            processingId === item.id ||
                            clearing
                          }
                          onClick={() =>
                            handleUpdateQuantity(item, item.quantity - 1)
                          }
                        >
                          −
                        </button>

                        <strong>
                          {processingId === item.id ? "..." : item.quantity}
                        </strong>

                        <button
                          type="button"
                          aria-label={tUi("increaseQuantity")}
                          disabled={
                            processingId === item.id ||
                            clearing ||
                            (item.stock > 0 && item.quantity >= item.stock)
                          }
                          onClick={() =>
                            handleUpdateQuantity(item, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-total">
                      <span>{tUi("lineTotal")}</span>
                      <strong>{formatPrice(item.price * item.quantity, locale)}</strong>
                    </div>
                  </article>
                ))}
              </div>

              <Link to="/products" className="cart-continue-link">
                <span>←</span>
                {tUi("continueShopping")}</Link>
            </section>

            {/* ORDER SUMMARY */}
            <aside className="cart-summary">
              <div className="cart-summary-heading">
                <span className="cart-eyebrow">{tUi("yourOrder")}</span>

                <h2>{tUi("orderSummary")}</h2>
              </div>

              <div className="cart-summary-row">
                <span>{tUi("itemCount")}</span>
                <strong>{totalQuantity}</strong>
              </div>

              <div className="cart-summary-row">
                <span>{tUi("subtotal")}</span>
                <strong>{formatPrice(subtotal, locale)}</strong>
              </div>

              <div className="cart-summary-row">
                <span>{tUi("shippingFee")}</span>
                <strong className="cart-shipping-note">
                  {tUi("calculatedAtCheckout")}</strong>
              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">
                <span>{tUi("itemsTotal")}</span>
                <strong>{formatPrice(subtotal, locale)}</strong>
              </div>

              <p className="cart-summary-description">
                {tUi("shippingAndOtherChargesWillBeConfirmed")}</p>

              <Link to="/checkout" className="cart-checkout-button">
                {tUi("proceedToCheckout")}<span>→</span>
              </Link>

              <div className="cart-summary-footer">
                <span>✓</span>
                {tUi("productInformationComesFromTheStoreSystem")}</div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
