import ActionButton from "@/components/admin/action-button";
import { useUiTranslations, translateUi } from "@/i18n/ui";
import CellText from "@/components/admin/cell-text";
import ManagementPage from "@/components/admin/management-page";
import SearchField from "@/components/admin/search-field";
import { useLocale, useTranslations } from "@/admin/tailadmin/i18n";
import { BoxIcon as MetricIcon, XIcon } from "@/admin/tailadmin/icons";
import MetricCard from "@/admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card";
import SelectField from "@/components/admin/select-field";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/admin/tailadmin/components/ui/table";
import { Card } from "@/admin/tailadmin/components/ui/card";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/admin/tailadmin/components/ui/dialog";
import { useSearchParams } from "react-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import adminOrderService from "../../../services/adminOrderService";
import "./OrderManagement.css";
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
const PAYMENT_METHODS = {
  cod: "cashOnDelivery",
  bank_transfer: "bankTransfer",
  other: "otherMethod",
};
const PAYMENT_STATUSES = {
  unpaid: "unpaid",
  paid: "paid",
  refunded: "refunded",
};

// Những trạng thái được phép chuyển tiếp trên giao diện.
// Backend vẫn phải kiểm tra lại quy tắc này.
const STATUS_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};
export const formatCurrency = (value, locale = "vi") => {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return "?";
  const amount = Number(value);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
  }).format(amount);
};
export const formatDate = (value, locale = "vi") => {
  if (!value) return "—";
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
};
export const getStatus = (status) => {
  return (
    ORDER_STATUSES[status] || {
      label: status || "unknown2",
      className: "unknown",
    }
  );
};
const getOrderId = (order) => {
  return order?.id ?? order?.order_id ?? order?.orderId;
};
const getOrderCode = (order) => {
  return order?.orderCode ?? order?.order_code ?? "—";
};
const getOrderStatus = (order) => {
  return order?.orderStatus ?? order?.order_status ?? "pending";
};
const getPaymentStatus = (order) => {
  return order?.paymentStatus ?? order?.payment_status ?? "unpaid";
};
const getCustomerName = (order) => {
  return order?.customerName ?? order?.customer_name ?? translateUi("customer");
};
const getCustomerPhone = (order) => {
  return order?.customerPhone ?? order?.customer_phone ?? "—";
};
const getTotalAmount = (order) => {
  return order?.totalAmount ?? order?.total_amount;
};
const extractList = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  return (
    data?.items ??
    data?.orders ??
    data?.results ??
    data?.data?.items ??
    data?.data?.orders ??
    []
  );
};
const extractPagination = (response) => {
  const data = response?.data ?? response;
  return data?.pagination ?? data?.meta ?? data?.data?.pagination ?? {};
};
const extractDetail = (response) => {
  const data = response?.data?.data ?? response?.data ?? response;
  const order = data?.order ?? data;
  const items = data?.items ?? data?.order_items ?? order?.items;
  return { order, items: Array.isArray(items) ? items.filter(Boolean) : [] };
};
export default function OrderManagement({ mode = "management" } = {}) {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const [params, setParams] = useSearchParams();
  const orderId = params.get("order");
  const filterText = useTranslations("admin.filters");
  const isHistory = mode === "history";
  const t = useTranslations("admin");
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [sales, setSales] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const limit = 10;
  const loadOrders = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const response = await adminOrderService.getAll({
        search,
        status: isHistory ? "completed" : status,
        page,
        limit,
      }, { signal });
      if (signal.aborted) return;
      setOrders(extractList(response));
      setPagination(extractPagination(response));
      setSales(response?.data?.sales ?? null);
    } catch (err) {
      if (signal.aborted) return;
      setOrders([]);
      setPagination({});
      setSales(null);
      setError(
        err?.data?.message ||
          err?.message ||
          tUi("unableToLoadOrders"),
      );
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [search, status, page, isHistory, tUi]);
  useEffect(() => {
    const controller = new AbortController();
    void loadOrders(controller.signal);
    return () => controller.abort();
  }, [loadOrders, refresh]);
  const reload = () => setRefresh(current => current + 1);
  const totalPages = useMemo(() => {
    const value =
      pagination?.total_pages ??
      pagination?.totalPages ??
      pagination?.last_page;
    if (value) return Number(value);
    const total =
      pagination?.total ??
      pagination?.total_items ??
      pagination?.totalItems ??
      0;
    return Math.max(1, Math.ceil(Number(total) / limit));
  }, [pagination]);
  const totalOrders =
    pagination?.total ??
    pagination?.total_items ??
    pagination?.totalItems ??
    orders.length;
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(keyword.trim());
  };
  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };
  const setOrderId = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set("order", id);
    else next.delete("order");
    setParams(next, { replace: !id, preventScrollReset: true });
  };
  return (
    <ManagementPage
      className="order-management"
      title={isHistory ? t("salesHistory") : tUi("orderManagement")}
      description={
        <>
          {isHistory
            ? tUi("completedOrdersTotalsIncludeEveryPageThat")
            : tUi("trackAndProcessCustomerOrders")}
        </>
      }
      actions={
        <Button
          onClick={reload}
          disabled={loading}
          type="button"
          variant="outline"
        >
          <span>↻</span> {tUi("refresh2")}</Button>
      }
      statistics={
        <>
          <MetricCard
            icon={<MetricIcon />}
            title={isHistory ? tUi("completedOrders") : tUi("totalOrders")}
            value={loading ? "…" : error ? "—" : totalOrders}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={isHistory ? tUi("totalValueOfCompletedOrders") : tUi("showing2")}
            value={loading ? "…" : isHistory
              ? (sales?.completed_amount == null ? "—" : formatCurrency(sales.completed_amount, locale))
              : orders.length}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("currentPage")}
            value={`${page} / ${totalPages}`}
          />
        </>
      }
    >
      <Card>
        <div className="order-toolbar admin-toolbar admin-toolbar--orders">
          <form className="admin-search-form" onSubmit={handleSearch}>
            <SearchField
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder={tUi("searchByOrderNumberNameOrPhone")}
              label={filterText("search")}
            />
            <Button type="submit" variant="outline">
              {tUi("search")}</Button>
          </form>

          {!isHistory && (
            <SelectField
              className="order-status-filter"
              value={status}
              onChange={(event) => handleStatusFilter(event.target.value)}
              label={filterText("status")}
            >
              <option value="">{tUi("allStatuses")}</option>
              {Object.entries(ORDER_STATUSES).map(([value, item]) => (
                <option key={value} value={value}>
                  {tUi(item.label)}
                </option>
              ))}
            </SelectField>
          )}
        </div>

        {error && (
          <div className="order-alert order-alert-error">
            {error}
            <Button onClick={reload} type="button" variant="outline">
              {tUi("tryAgain")}</Button>
          </div>
        )}

        <div className="order-table-wrapper">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/5">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("orderNumber")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("customer")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("phone")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("orderedOn")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("total")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("status")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("payment")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                ></TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan="8"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    <span className="order-spinner" />
                    {tUi("loadingYourOrders")}</TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan="8"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    {tUi("noOrdersFound")}</TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const orderStatus = getStatus(getOrderStatus(order));
                  const paymentStatus = getPaymentStatus(order);
                  return (
                    <TableRow key={getOrderId(order)}>
                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <strong className="order-code">
                          <CellText>{getOrderCode(order)}</CellText>
                        </strong>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <strong className="order-customer">
                          <CellText>{getCustomerName(order)}</CellText>
                        </strong>
                        <small>
                          <CellText>
                            {order.customerEmail ?? order.customer_email ?? ""}
                          </CellText>
                        </small>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <CellText>{getCustomerPhone(order)}</CellText>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {formatDate(
                          order.placedAt ??
                            order.placed_at ??
                            order.createdAt ??
                            order.created_at, locale,
                        )}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {formatCurrency(getTotalAmount(order), locale)}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <span
                          className={`order-badge ${orderStatus.className}`}
                        >
                          {tUi(orderStatus.label, { defaultValue: orderStatus.label })}
                        </span>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <span className={`payment-badge ${paymentStatus}`}>
                          {(PAYMENT_STATUSES[paymentStatus] && tUi(PAYMENT_STATUSES[paymentStatus])) || paymentStatus}
                        </span>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <ActionButton action="show" label={tUi("details")} onClick={() => setOrderId(getOrderId(order))} />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="order-pagination">
          <span>
            {tUi("pageOfTotal", { page, total: totalPages })}
          </span>

          <div>
            <Button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              variant="outline"
            >
              {tUi("previous")}</Button>

            <Button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              variant="outline"
            >
              {tUi("nextArrow")}
            </Button>
          </div>
        </div>
      </Card>

      {orderId && (
        <AdminOrderDetail key={orderId} id={orderId} onClose={() => setOrderId(null)} onUpdated={reload} />
      )}
    </ManagementPage>
  );
}

function AdminOrderDetail({ id, onClose, onUpdated }) {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState("");
  const [nextStatus, setNextStatus] = useState(null);
  const [updateError, setUpdateError] = useState("");
  const selectedOrder = detail?.order;
  const orderItems = detail?.items ?? [];

  useEffect(() => {
    let active = true;
    adminOrderService.getById(id).then(
      response => {
        if (!active) return;
        const result = extractDetail(response);
        if (String(getOrderId(result.order)) !== id) {
          setDetailError(tUi("unableToLoadOrderDetails"));
          return;
        }
        setDetail(result);
      },
      error => { if (active) setDetailError(error?.message || tUi("unableToLoadOrderDetails")); },
    );
    return () => { active = false; };
  }, [id, tUi]);

  async function handleUpdateStatus(event) {
    event.preventDefault();
    if (!nextStatus || updating) return;
    setUpdating(true);
    setNotice("");
    setUpdateError("");
    try {
      const response = await adminOrderService.updateStatus(id, nextStatus);
      setDetail(current => ({ ...current, order: response.data.order }));
      setNextStatus(null);
      onUpdated();
      setNotice(tUi("orderStatusUpdated"));
    } catch (error) {
      setUpdateError(error?.message || tUi("unableToUpdateTheOrderStatus"));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open && !updating) onClose(); }}>
      <DialogContent className="admin-editor-dialog order-detail-dialog sm:max-w-4xl" showCloseButton={false}>
        <header className="admin-editor-header order-dialog-header">
          <div>
            <DialogTitle>{tUi("orderDetails")}</DialogTitle>
            <DialogDescription>{selectedOrder ? getOrderCode(selectedOrder) : `#${id}`}</DialogDescription>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={tUi("close")} onClick={onClose} disabled={updating}>
            <XIcon aria-hidden="true" />
          </Button>
        </header>
        <div className="admin-editor-body order-dialog-body">
          {detailError ? (
            <p role="alert" className="order-alert order-alert-error">{detailError}</p>
          ) : !selectedOrder ? (
            <p role="status" className="order-modal-loading">{tUi("loadingDetails")}</p>
          ) : (
            <>
              <div className="order-detail-grid">
                <section className="order-detail-section">
                  <h3>{tUi("customerInformation")}</h3>

                  <div className="order-info-line">
                    <span>{tUi("fullName3")}</span>
                    <strong>{getCustomerName(selectedOrder)}</strong>
                  </div>

                  <div className="order-info-line">
                    <span>Email</span>
                    <strong>
                      {selectedOrder.customerEmail ??
                        selectedOrder.customer_email ??
                        "—"}
                    </strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("phone")}</span>
                    <strong>{getCustomerPhone(selectedOrder)}</strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("deliveryAddress")}</span>
                    <strong>
                      {selectedOrder.shippingAddress ??
                        selectedOrder.shipping_address ??
                        "—"}
                    </strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("notes")}</span>
                    <strong>
                      {selectedOrder.customerNote ??
                        selectedOrder.customer_note ??
                        tUi("none")}
                    </strong>
                  </div>
                </section>

                <section className="order-detail-section">
                  <h3>{tUi("orderInformation")}</h3>

                  <div className="order-info-line">
                    <span>{tUi("orderedOn")}</span>
                    <strong>
                      {formatDate(
                        selectedOrder.placedAt ?? selectedOrder.placed_at, locale,
                      )}
                    </strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("paymentMethod")}</span>
                    <strong>
                      {(PAYMENT_METHODS[
                        selectedOrder.paymentMethod ??
                          selectedOrder.payment_method
                      ] && tUi(PAYMENT_METHODS[
                        selectedOrder.paymentMethod ??
                          selectedOrder.payment_method
                      ])) || "—"}
                    </strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("paymentStatus")}</span>
                    <strong>
                      {(PAYMENT_STATUSES[getPaymentStatus(selectedOrder)] && tUi(PAYMENT_STATUSES[getPaymentStatus(selectedOrder)])) ||
                        getPaymentStatus(selectedOrder)}
                    </strong>
                  </div>

                  <div className="order-info-line">
                    <span>{tUi("orderStatus")}</span>
                    <strong>
                      {tUi(getStatus(getOrderStatus(selectedOrder)).label)}
                    </strong>
                  </div>
                </section>
              </div>

              <section className="order-detail-section order-items-section">
                <h3>{tUi("itemsInThisOrder")}</h3>

                {orderItems.length === 0 ? (
                  <p className="order-no-items">{tUi("noProductData")}</p>
                ) : (
                  <div className="order-items-table-wrapper">
                    <Table className="order-items-table">
                      <TableHeader className="border-b border-gray-100 dark:border-white/5">
                        <TableRow>
                          <TableCell
                            isHeader
                            className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                          >
                            {tUi("products")}</TableCell>
                          <TableCell
                            isHeader
                            className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                          >
                            SKU
                          </TableCell>
                          <TableCell
                            isHeader
                            className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                          >
                            {tUi("unitPrice")}</TableCell>
                          <TableCell
                            isHeader
                            className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                          >
                            {tUi("quantity2")}</TableCell>
                          <TableCell
                            isHeader
                            className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                          >
                            {tUi("lineTotal")}</TableCell>
                        </TableRow>
                      </TableHeader>

                      <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                        {orderItems.map((item, index) => (
                          <TableRow
                            key={
                              item.id ??
                              `${item.productId ?? item.product_id}-${index}`
                            }
                          >
                            <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                              {item.productName ??
                                item.product_name ??
                                tUi("products")}
                            </TableCell>
                            <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                              {item.productSku ?? item.product_sku ?? "—"}
                            </TableCell>
                            <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                              {formatCurrency(
                                item.unitPrice ?? item.unit_price, locale,
                              )}
                            </TableCell>
                            <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                              {item.quantity}
                            </TableCell>
                            <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                              {formatCurrency(
                                item.lineTotal ?? item.line_total, locale,
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </section>

              <div className="order-total-box">
                <div>
                  <span>{tUi("subtotal")}</span>
                  <strong>{formatCurrency(selectedOrder.subtotal, locale)}</strong>
                </div>

                <div>
                  <span>{tUi("shippingFee")}</span>
                  <strong>
                    {formatCurrency(
                      selectedOrder.shippingFee ?? selectedOrder.shipping_fee, locale,
                    )}
                  </strong>
                </div>

                <div>
                  <span>{tUi("discount")}</span>
                  <strong>
                    {formatCurrency(
                      selectedOrder.discountAmount ??
                        selectedOrder.discount_amount, locale,
                    )}
                  </strong>
                </div>

                <div className="order-grand-total">
                  <span>{tUi("totalDue")}</span>
                  <strong>
                    {formatCurrency(getTotalAmount(selectedOrder), locale)}
                  </strong>
                </div>
              </div>

              {notice && (
                <div className="order-alert order-alert-info">{notice}</div>
              )}

              {(STATUS_TRANSITIONS[getOrderStatus(selectedOrder)] || [])
                  .length > 0 && (
                  <div className="order-actions">
                    <span>{tUi("updateStatus")}</span>

                    <div>
                      {STATUS_TRANSITIONS[getOrderStatus(selectedOrder)].map(
                        (nextStatus) => (
                          <Button
                            key={nextStatus}
                            type="button"
                            disabled={updating}
                              onClick={() => {
                                setUpdateError("");
                                setNextStatus(nextStatus);
                              }}
                            variant="outline"
                          >
                            {updating
                              ? tUi("updating")
                              : tUi(getStatus(nextStatus).label)}
                          </Button>
                        ),
                      )}
                    </div>
                  </div>
                )}
            </>
          )}
        </div>
        {nextStatus && (
          <Dialog open onOpenChange={open => { if (!open && !updating) setNextStatus(null); }}>
            <DialogContent className="admin-editor-dialog" showCloseButton={false}>
              <form className="admin-editor-layout" onSubmit={handleUpdateStatus}>
                <div className="admin-editor-header">
                  <DialogTitle>{tUi("updateStatus")}</DialogTitle>
                  <DialogDescription>
                    {tUi("moveOrder")}{" "}{getOrderCode(selectedOrder)} {tUi("toStatus")}{" "}{tUi(getStatus(nextStatus).label)}.
                  </DialogDescription>
                </div>
                <div className="admin-editor-footer">
                  {updateError && <p className="w-full text-red-600 dark:text-red-400" role="alert">{updateError}</p>}
                  <Button type="button" variant="outline" disabled={updating} onClick={() => setNextStatus(null)}>
                    {tUi("cancel")}</Button>
                  <Button type="submit" variant={nextStatus === "cancelled" ? "destructive" : "default"} disabled={updating}>
                    {updating ? tUi("saving2") : tUi("confirm")}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}
