import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations } from "@/i18n/ui";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import orderService from "../../../services/orderService";
import { ROUTES, routeTo } from "../../../routes/paths";

import "./AccountOrdersPage.css";

const formatPrice = (price, locale = "vi") =>
    price == null || price === "" || !Number.isFinite(Number(price)) ? "—" :
    new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "VND",
    }).format(Number(price));

const formatDate = (value, locale = "vi") => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

const ORDER_STATUSES = {
    pending: {
        label: "pendingConfirmation",
        className: "pending",
    },
    confirmed: {
        label: "confirmed",
        className: "confirmed",
    },
    processing: {
        label: "processing",
        className: "processing",
    },
    shipped: {
        label: "shipping",
        className: "shipped",
    },
    completed: {
        label: "completed",
        className: "completed",
    },
    cancelled: {
        label: "canceled",
        className: "cancelled",
    },
};

const PAYMENT_STATUSES = {
    unpaid: "unpaid",
    paid: "paid",
    refunded: "refunded",
};

const PAYMENT_METHODS = {
    cod: "cashOnDelivery",
    bank_transfer: "bankTransfer",
    other: "digitalWallet",
};

const FILTERS = [
    { value: "", label: "allOrders" },
    { value: "pending", label: "pendingConfirmation" },
    { value: "confirmed", label: "confirmed" },
    { value: "processing", label: "processing" },
    { value: "shipped", label: "shipping" },
    { value: "completed", label: "completed" },
    { value: "cancelled", label: "canceled" },
];

const getField = (object, ...keys) => {
    for (const key of keys) {
        if (object?.[key] !== undefined && object?.[key] !== null) {
            return object[key];
        }
    }

    return "";
};

const extractOrders = (response) => {
    // Hỗ trợ các dạng:
    // { items: [], pagination: {} }
    // { orders: [], pagination: {} }
    // { data: { items: [], pagination: {} } }
    const data = response?.data ?? response;

    const items =
        data?.items ??
        data?.orders ??
        data?.results ??
        (Array.isArray(data) ? data : []);

    const pagination = data?.pagination ?? {};

    return {
        items: Array.isArray(items) ? items : [],
        pagination,
    };
};

export default function AccountOrdersPage() {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
    });

    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancelingId, setCancelingId] = useState(null);

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await orderService.getMyOrders({
                status,
                page,
                limit: pagination.limit || 10,
            });

            const result = extractOrders(response);

            setOrders(result.items);

            setPagination((prev) => ({
                ...prev,
                ...result.pagination,
                page: Number(result.pagination.page ?? page),
                limit: Number(result.pagination.limit ?? prev.limit),
                total: Number(result.pagination.total ?? result.pagination.totalItems ?? result.items.length),
                totalPages: Number(result.pagination.totalPages ?? result.pagination.last_page ?? 1),
            }));
        } catch (err) {
            console.error("Load orders error:", err);

            setError(
                err?.message ||
                tUi("unableToLoadYourOrdersPleaseTry")
            );
        } finally {
            setLoading(false);
        }
    }, [status, page, pagination.limit, tUi]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const handleFilterChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handleCancelOrder = async (order) => {
        const id = getField(order, "id");

        const orderCode = getField(
            order,
            "orderCode",
            "order_code"
        );

        const confirmed = window.confirm(
            tUi("confirmCancelOrder", { order: orderCode || `#${id}` })
        );

        if (!confirmed) return;

        try {
            setCancelingId(id);

            await orderService.cancel(id);

            window.alert(tUi("orderCanceled"));

            await loadOrders();
        } catch (err) {
            console.error("Cancel order error:", err);

            window.alert(
                err?.message || tUi("unableToCancelTheOrderPleaseTry")
            );
        } finally {
            setCancelingId(null);
        }
    };

    const getOrderStatus = (order) => {
        const value = getField(
            order,
            "orderStatus",
            "order_status",
            "status"
        );

        return ORDER_STATUSES[value] || {
            label: value || "unknown2",
            className: "unknown",
        };
    };

    const getOrderId = (order) => getField(order, "id");

    const getOrderCode = (order) =>
        getField(order, "orderCode", "order_code") ||
        `#${getOrderId(order)}`;

    const getOrderDate = (order) =>
        getField(
            order,
            "placedAt",
            "placed_at",
            "createdAt",
            "created_at"
        );

    const getOrderTotal = (order) =>
        getField(order, "totalAmount", "total_amount");

    const getOrderItems = (order) =>
        getField(order, "items") || [];

    const canCancel = (order) => {
        const orderStatus = getField(
            order,
            "orderStatus",
            "order_status",
            "status"
        );

        return orderStatus === "pending";
    };

    const totalPages = Math.max(1, pagination.totalPages || 1);

    return (
        <div className="account-orders-page">
            <div className="account-orders-container">


                <div className="account-orders-heading">
                    <div>
                        <span className="account-orders-eyebrow">
                            {tUi("yourAccount")}</span>

                        <h1>{tUi("myOrders")}</h1>

                        <p>
                            {tUi("trackAndManageTheOrdersYouPlaced")}</p>
                    </div>

                    <Link
                        to="/products"
                        className="account-orders-shopping"
                    >
                        {tUi("continueShopping")}<span>→</span>
                    </Link>
                </div>

                <div className="account-orders-toolbar">
                    <div className="account-orders-tabs">
                        {FILTERS.map((filter) => (
                            <button
                                type="button"
                                key={filter.value}
                                className={
                                    status === filter.value ? "active" : ""
                                }
                                onClick={() =>
                                    handleFilterChange(filter.value)
                                }
                            >
                                {tUi(filter.label)}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="account-orders-refresh"
                        onClick={loadOrders}
                        disabled={loading}
                    >
                        {tUi("refresh")}</button>
                </div>

                {error && (
                    <div className="account-orders-error">
                        <span>{error}</span>

                        <button type="button" onClick={loadOrders}>
                            {tUi("tryAgain")}</button>
                    </div>
                )}

                {loading ? (
                    <div className="account-orders-loading">
                        <span className="account-orders-spinner" />
                        <p>{tUi("loadingYourOrders")}</p>
                    </div>
                ) : !error && orders.length === 0 ? (
                    <div className="account-orders-empty">
                        <div className="account-orders-empty-icon">
                            <span>▤</span>
                        </div>

                        <h2>{tUi("youHaveNoOrdersYet")}</h2>

                        <p>
                            {tUi("ordersYouPlaceWillAppearHere")}</p>

                        <Link to="/products">
                            {tUi("exploreProducts")}</Link>
                    </div>
                ) : (
                    <>
                        <div className="account-orders-list">
                            {orders.map((order) => {
                                const id = getOrderId(order);
                                const statusInfo = getOrderStatus(order);
                                const items = getOrderItems(order);

                                const paymentMethod = getField(
                                    order,
                                    "paymentMethod",
                                    "payment_method"
                                );

                                const paymentStatus = getField(
                                    order,
                                    "paymentStatus",
                                    "payment_status"
                                );

                                const itemCount = items.length
                                    ? items.reduce(
                                        (sum, item) =>
                                            sum + Number(item.quantity || 0),
                                        0
                                    )
                                    : getField(order, "itemCount", "item_count");

                                return (
                                    <article
                                        className="account-order-card"
                                        key={id}
                                    >
                                        <div className="account-order-header">
                                            <div className="account-order-code">
                                                <span>{tUi("orderNumber2")}</span>
                                                <strong>
                                                    {getOrderCode(order)}
                                                </strong>
                                            </div>

                                            <span
                                                className={`account-order-status ${statusInfo.className}`}
                                            >
                                                {tUi(statusInfo.label, { defaultValue: statusInfo.label })}
                                            </span>
                                        </div>

                                        <div className="account-order-meta">
                                            <div>
                                                <span>{tUi("orderDate")}</span>
                                                <strong>
                                                    {formatDate(getOrderDate(order), locale)}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>{tUi("itemCount")}</span>
                                                <strong>
                                                    {itemCount === "" ? "—" : itemCount} {tUi("products2")}</strong>
                                            </div>

                                            <div>
                                                <span>{tUi("payment")}</span>
                                                <strong>
                                                    {(PAYMENT_STATUSES[paymentStatus] && tUi(PAYMENT_STATUSES[paymentStatus])) ||
                                                        tUi("unknown")}
                                                </strong>
                                            </div>
                                        </div>

                                        {items.length > 0 && (
                                            <div className="account-order-items">
                                                {items.slice(0, 3).map((item, index) => {
                                                    const name = getField(
                                                        item,
                                                        "productName",
                                                        "product_name",
                                                        "name"
                                                    );

                                                    const quantity = getField(
                                                        item,
                                                        "quantity"
                                                    );

                                                    const price = getField(
                                                        item,
                                                        "unitPrice",
                                                        "unit_price",
                                                        "price"
                                                    );

                                                    return (
                                                        <div
                                                            className="account-order-item"
                                                            key={item.id ?? index}
                                                        >
                                                            <div className="account-order-item-image">
                                                                <span>V</span>
                                                            </div>

                                                            <div className="account-order-item-info">
                                                                <strong>
                                                                    {name || tUi("products")}
                                                                </strong>

                                                                <span>
                                                                    {tUi("quantity")}{" "}{quantity || 0}
                                                                </span>
                                                            </div>

                                                            <b>
                                                                {formatPrice(price, locale)}
                                                            </b>
                                                        </div>
                                                    );
                                                })}

                                                {items.length > 3 && (
                                                    <p className="account-order-more">
                                                        {tUi("and")}{" "}{items.length - 3} {tUi("moreItems")}</p>
                                                )}
                                            </div>
                                        )}

                                        <div className="account-order-footer">
                                            <div className="account-order-payment">
                                                <span>
                                                    {(PAYMENT_METHODS[paymentMethod] && tUi(PAYMENT_METHODS[paymentMethod])) ||
                                                        tUi("unknownPaymentMethod")}
                                                </span>

                                                <strong>
                                                    {formatPrice(getOrderTotal(order), locale)}
                                                </strong>
                                            </div>

                                            <div className="account-order-actions">
                                                {canCancel(order) && (
                                                    <button
                                                        type="button"
                                                        className="account-order-cancel"
                                                        disabled={cancelingId === id}
                                                        onClick={() =>
                                                            handleCancelOrder(order)
                                                        }
                                                    >
                                                        {cancelingId === id
                                                            ? tUi("canceling")
                                                            : tUi("cancelOrder")}
                                                    </button>
                                                )}

                                                <Link
                                                    to={routeTo.orderDetail(id)}
                                                    className="account-order-detail"
                                                >
                                                    {tUi("viewDetails")}</Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <div className="account-orders-pagination">
                            <span>
                                {tUi("pageOfTotal", { page, total: totalPages })}
                                {pagination.total > 0 &&
                                    tUi("orderCount", { count: pagination.total })}
                            </span>

                            <div>
                                <button
                                    type="button"
                                    disabled={page <= 1 || loading}
                                    onClick={() =>
                                        setPage((prev) => Math.max(1, prev - 1))
                                    }
                                >
                                    {tUi("previous")}</button>

                                <button
                                    type="button"
                                    disabled={page >= totalPages || loading}
                                    onClick={() =>
                                        setPage((prev) =>
                                            Math.min(totalPages, prev + 1)
                                        )
                                    }
                                >
                                    {tUi("nextArrow")}
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export function AccountOrderDetailRoute() {
    const { id } = useParams();
    return <AccountOrderDetail key={id} id={id} />;
}

function AccountOrderDetail({ id }) {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        orderService.getById(id).then(
            (data) => { if (active) setDetail(data); },
            (err) => { if (active) setError(err.message || tUi("unableToLoadOrderDetails")); },
        );
        return () => { active = false; };
    }, [id, tUi]);

    const order = detail?.order;
    const status = ORDER_STATUSES[getField(order, "orderStatus", "order_status")];
    const paymentStatus = getField(order, "paymentStatus", "payment_status");
    const paymentMethod = getField(order, "paymentMethod", "payment_method");
    const fields = [
        [tUi("recipient"), getField(order, "customerName", "customer_name")],
        [tUi("phone"), getField(order, "customerPhone", "customer_phone")],
        [tUi("deliveryAddress"), getField(order, "shippingAddress", "shipping_address")],
        [tUi("orderedOn"), formatDate(getField(order, "placedAt", "placed_at"), locale)],
        [tUi("payment"), (PAYMENT_METHODS[paymentMethod] && tUi(PAYMENT_METHODS[paymentMethod])) || paymentMethod],
        [tUi("paymentStatus"), (PAYMENT_STATUSES[paymentStatus] && tUi(PAYMENT_STATUSES[paymentStatus])) || paymentStatus],
    ];

    return (
        <div className="account-orders-page">
            <div className="account-orders-container">
                <div className="account-orders-heading">
                    <h1>{tUi("orderDetails")}</h1>
                    <Link className="account-orders-shopping" to={ROUTES.ORDERS_HISTORY}>{tUi("backToOrders")}</Link>
                </div>
                {error ? (
                    <div className="account-orders-error" role="alert">{error}</div>
                ) : !detail ? (
                    <div className="account-orders-loading" role="status">{tUi("loadingDetails")}</div>
                ) : order ? (
                    <article className="account-order-card">
                        <div className="account-order-header">
                            <div className="account-order-code">
                                <span>{tUi("orderNumber")}</span>
                                <strong>{getField(order, "orderCode", "order_code") || id}</strong>
                            </div>
                            <span className={`account-order-status ${status?.className ?? "unknown"}`}>
                                {tUi(status?.label ?? "unknown2")}
                            </span>
                        </div>
                        <dl className="account-order-meta account-order-detail-meta">
                            {fields.map(([label, value]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{value || "—"}</dd>
                                </div>
                            ))}
                        </dl>
                        <section className="account-order-items" aria-label={tUi("orderItems")}>
                            {detail.items?.length ? detail.items.map(item => (
                                <div className="account-order-item" key={item.id}>
                                    <div className="account-order-item-info">
                                        <strong>{getField(item, "productName", "product_name")}</strong>
                                        <span>{item.quantity} × {formatPrice(getField(item, "unitPrice", "unit_price"), locale)}</span>
                                    </div>
                                    <b>{formatPrice(getField(item, "lineTotal", "line_total"), locale)}</b>
                                </div>
                            )) : <p>{tUi("thereAreNoItemsInThisOrder")}</p>}
                        </section>
                        <div className="account-order-footer">
                            <div className="account-order-payment">
                                <span>{tUi("deliveryFee")}{" "}{formatPrice(getField(order, "shippingFee", "shipping_fee"), locale)}</span>
                                <span>{tUi("discount")}{" "}{formatPrice(getField(order, "discountAmount", "discount_amount"), locale)}</span>
                                <strong>{tUi("total")}{" "}{formatPrice(getField(order, "totalAmount", "total_amount"), locale)}</strong>
                            </div>
                        </div>
                    </article>
                ) : (
                    <div className="account-orders-error" role="alert">{tUi("orderNotFound")}</div>
                )}
            </div>
        </div>
    );
}
