import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations } from "@/i18n/ui";
import { Link, useLocation, Navigate } from "react-router";

import "./OrderSuccessPage.css";

const formatPrice = (price, locale = "vi") =>
    new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "VND",
    }).format(Number(price) || 0);

const getValue = (object, ...keys) => {
    for (const key of keys) {
        if (object?.[key] !== undefined && object?.[key] !== null) {
            return object[key];
        }
    }

    return "";
};

export default function OrderSuccessPage() {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const location = useLocation();

    const result = location.state?.order;

    if (!result) {
        return <Navigate to="/products" replace />;
    }

    // Hỗ trợ response có dạng { order: ..., items: [...] }
    // hoặc dữ liệu đơn hàng trực tiếp.
    const order = result.order ?? result;

    const items = result.items ?? order.items ?? [];

    const orderCode = getValue(
        order,
        "orderCode",
        "order_code"
    );

    const customerName = getValue(
        order,
        "customerName",
        "customer_name"
    );

    const customerPhone = getValue(
        order,
        "customerPhone",
        "customer_phone"
    );

    const customerEmail = getValue(
        order,
        "customerEmail",
        "customer_email"
    );

    const shippingAddress = getValue(
        order,
        "shippingAddress",
        "shipping_address"
    );

    const paymentMethod = getValue(
        order,
        "paymentMethod",
        "payment_method"
    );

    const paymentStatus = getValue(
        order,
        "paymentStatus",
        "payment_status"
    );

    const orderStatus = getValue(
        order,
        "orderStatus",
        "order_status"
    );

    const totalAmount = getValue(
        order,
        "totalAmount",
        "total_amount",
        "total"
    );

    const subtotal = getValue(
        order,
        "subtotal"
    );

    const shippingFee = getValue(
        order,
        "shippingFee",
        "shipping_fee"
    );

    const discountAmount = getValue(
        order,
        "discountAmount",
        "discount_amount"
    );

    const isCOD = paymentMethod === "cod";

    const paymentMethodLabel = {
        cod: tUi("cashOnDelivery"),
        bank_transfer: tUi("bankTransfer"),
        other: tUi("digitalWallet"),
    }[paymentMethod] ?? tUi("unknown");

    const paymentStatusLabel = {
        unpaid: tUi("unpaid"),
        paid: tUi("paid"),
        refunded: tUi("refunded"),
    }[paymentStatus] ?? tUi("unknown");

    const orderStatusLabel = {
        pending: tUi("pendingConfirmation"),
        confirmed: tUi("confirmed"),
        processing: tUi("processing"),
        shipped: tUi("shipping"),
        completed: tUi("completed"),
        cancelled: tUi("canceled"),
    }[orderStatus] ?? tUi("processing");

    return (
        <div className="order-success-page">
            <div className="order-success-card">
                <div className="order-success-check">✓</div>

                <span className="order-success-eyebrow">
                    VESTA INTERIOR
                </span>

                <h1>{tUi("orderPlacedSuccessfully")}</h1>

                <p className="order-success-description">
                    {tUi("thankYouForChoosingVestaWeVe")}</p>

                <div className="order-success-code">
                    <span>{tUi("orderNumber")}</span>
                    <strong>{orderCode || `#${order.id}`}</strong>
                </div>

                <div className="order-success-info">
                    <div>
                        <span>{tUi("recipient")}</span>
                        <strong>{customerName || "—"}</strong>
                    </div>

                    <div>
                        <span>{tUi("phoneNumber")}</span>
                        <strong>{customerPhone || "—"}</strong>
                    </div>

                    <div>
                        <span>Email</span>
                        <strong>{customerEmail || "—"}</strong>
                    </div>

                    <div>
                        <span>{tUi("deliveryAddress")}</span>
                        <strong>{shippingAddress || "—"}</strong>
                    </div>

                    <div>
                        <span>{tUi("paymentMethod")}</span>
                        <strong>{paymentMethodLabel}</strong>
                    </div>

                    <div>
                        <span>{tUi("paymentStatus")}</span>
                        <strong>{paymentStatusLabel}</strong>
                    </div>

                    <div>
                        <span>{tUi("orderStatus")}</span>
                        <strong>{orderStatusLabel}</strong>
                    </div>
                </div>

                {items.length > 0 && (
                    <div className="order-success-products">
                        <h3>{tUi("orderedItems")}</h3>

                        {items.map((item, index) => {
                            const name = getValue(
                                item,
                                "productName",
                                "product_name",
                                "name"
                            );

                            const quantity = Number(
                                getValue(item, "quantity") || 0
                            );

                            const price = Number(
                                getValue(item, "unitPrice", "unit_price", "price") || 0
                            );

                            const lineTotal = Number(
                                getValue(item, "lineTotal", "line_total") ||
                                price * quantity
                            );

                            return (
                                <div
                                    className="order-success-product"
                                    key={item.id ?? index}
                                >
                                    <div>
                                        <strong>{name || tUi("products")}</strong>
                                        <span>
                                            {formatPrice(price, locale)} × {quantity}
                                        </span>
                                    </div>

                                    <b>{formatPrice(lineTotal, locale)}</b>
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="order-success-total">
                    <span>{tUi("subtotal")}</span>
                    <strong>{formatPrice(subtotal, locale)}</strong>
                </div>

                <div className="order-success-total">
                    <span>{tUi("shippingFee")}</span>
                    <strong>{formatPrice(shippingFee, locale)}</strong>
                </div>

                <div className="order-success-total">
                    <span>{tUi("discount")}</span>
                    <strong>{formatPrice(discountAmount, locale)}</strong>
                </div>

                <div className="order-success-total">
                    <span>{tUi("totalDue")}</span>
                    <strong>{formatPrice(totalAmount, locale)}</strong>
                </div>

                <div className="order-success-actions">
                    <Link
                        to="/products"
                        className="order-success-primary"
                    >
                        {tUi("continueShopping")}</Link>

                    <Link
                        to="/"
                        className="order-success-secondary"
                    >
                        {tUi("backToHome")}</Link>
                </div>

                <small className="order-success-demo">
                    {isCOD
                        ? tUi("pleaseHaveYourPaymentReadyWhenThe")
                        : tUi("yourOrderIsAwaitingPaymentTheStore")}
                </small>
            </div>
        </div>
    );
}