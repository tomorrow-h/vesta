import ActionButton from "@/components/admin/action-button";
import { useUiTranslations, translateUi } from "@/i18n/ui";
import CellText from "@/components/admin/cell-text";
import ManagementPage from "@/components/admin/management-page";
import { useLocale, useTranslations } from "@/admin/tailadmin/i18n";
import SearchField from "@/components/admin/search-field";
import { BoxIcon as MetricIcon, XIcon } from "@/admin/tailadmin/icons";
import MetricCard from "@/admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card";
import SelectField from "@/components/admin/select-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/admin/tailadmin/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/admin/tailadmin/components/ui/table";
import { Card } from "@/admin/tailadmin/components/ui/card";
import { Button } from "@/admin/tailadmin/components/ui/button";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import adminCartService from "../../../services/adminCartService";
import "./CartManagement.css";
const CART_STATUSES = {
  active: {
    label: "withItems",
    className: "active",
  },
  empty: {
    label: "emptyCarts",
    className: "empty",
  },
};
const formatCurrency = (value, locale = "vi") => {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
};
const formatDate = (value, locale = "vi") => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
};
const getCartId = (cart) => {
  return cart?.id ?? cart?.cartId ?? cart?.cart_id;
};
const getCustomerName = (cart) => {
  return (
    cart?.customerName ?? cart?.customer_name ?? cart?.full_name ?? translateUi("customer")
  );
};
const getCustomerEmail = (cart) => {
  return cart?.customerEmail ?? cart?.customer_email ?? cart?.email ?? "—";
};
const getTotalItems = (cart) => {
  return Number(cart?.totalItems ?? cart?.total_items ?? 0);
};
const getTotalQuantity = (cart) => {
  return Number(
    cart?.totalQuantity ?? cart?.total_quantity ?? getTotalItems(cart),
  );
};
const getTotalAmount = (cart) => {
  return cart?.totalAmount ?? cart?.total_amount ?? 0;
};
const getCartStatus = (cart) => {
  const status = cart?.status ?? (getTotalItems(cart) > 0 ? "active" : "empty");
  return (
    CART_STATUSES[status] || {
      label: status,
      className: "unknown",
    }
  );
};
const extractList = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  return data?.items ?? data?.carts ?? data?.results ?? data?.data?.items ?? [];
};
const extractPagination = (response) => {
  const data = response?.data ?? response;
  return data?.pagination ?? data?.meta ?? data?.data?.pagination ?? {};
};
const extractDetail = (response) => {
  const data = response?.data ?? response;
  return data?.cart ?? data?.data?.cart ?? data;
};
export default function CartManagement() {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const filterText = useTranslations("admin.filters");
  const [carts, setCarts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [selectedCart, setSelectedCart] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const loadCarts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminCartService.getAll({
        search,
        status,
        page,
        limit,
      });
      setCarts(extractList(response));
      setPagination(extractPagination(response));
    } catch (err) {
      setError(
        err?.data?.message ||
          err?.message ||
          tUi("unableToLoadCarts"),
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, page, tUi]);
  useEffect(() => {
    loadCarts();
  }, [loadCarts]);
  const totalPages = useMemo(() => {
    const value =
      pagination?.total_pages ??
      pagination?.totalPages ??
      pagination?.last_page;
    if (value) return Math.max(1, Number(value));
    const total =
      pagination?.total ??
      pagination?.total_items ??
      pagination?.totalItems ??
      0;
    return Math.max(1, Math.ceil(Number(total) / limit));
  }, [pagination]);
  const totalCarts =
    pagination?.total ??
    pagination?.total_items ??
    pagination?.totalItems ??
    carts.length;
  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(keyword.trim());
  };
  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };
  const openDetail = async (cart) => {
    const id = getCartId(cart);
    if (!id) {
      setDetailError(tUi("unableToIdentifyTheCart"));
      return;
    }
    setSelectedCart(cart);
    setCartItems([]);
    setDetailError("");
    setDetailLoading(true);
    try {
      const response = await adminCartService.getById(id);
      const detail = extractDetail(response);
      setSelectedCart(detail);
      setCartItems(
        Array.isArray(detail?.items)
          ? detail.items
          : (detail?.cart_items ?? []),
      );
    } catch (err) {
      setDetailError(
        err?.data?.message ||
          err?.message ||
          tUi("unableToLoadCartDetails"),
      );
    } finally {
      setDetailLoading(false);
    }
  };
  const closeDetail = () => {
    if (detailLoading) return;
    setSelectedCart(null);
    setCartItems([]);
    setDetailError("");
  };
  return (
    <ManagementPage
      className="cart-management"
      title={tUi("cartManagement")}
      description={<>{tUi("trackShoppingCartsAndTheProductsCustomers")}</>}
      actions={
        <Button
          type="button"
          onClick={loadCarts}
          disabled={loading}
          variant="outline"
        >
          <span>↻</span> {tUi("refresh2")}</Button>
      }
      statistics={
        <>
          <MetricCard
            icon={<MetricIcon />}
            title={tUi("totalCarts")}
            value={totalCarts}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("showing2")}
            value={carts.length}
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
        <div className="cart-toolbar admin-toolbar admin-toolbar--carts">
          <form className="admin-search-form" onSubmit={handleSearch}>
            <SearchField
              type="search"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder={tUi("searchByCustomerNameOrEmail")}
              label={filterText("search")}
            />

            <Button type="submit" variant="outline">
              {tUi("search")}</Button>
          </form>

          <SelectField
            className="cart-status-filter"
            value={status}
            onChange={(event) => handleStatusFilter(event.target.value)}
            label={filterText("status")}
          >
            <option value="">{tUi("allCarts")}</option>
            <option value="active">{tUi("withItems")}</option>
            <option value="empty">{tUi("emptyCarts")}</option>
          </SelectField>
        </div>

        {error && (
          <div className="cart-alert cart-alert-error">
            {error}
            <Button type="button" onClick={loadCarts} variant="outline">
              {tUi("tryAgain")}</Button>
          </div>
        )}

        <div className="cart-table-wrapper">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/5">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("cartId")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("customer")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("numberOfItems")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("totalQuantity")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("totalValue")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("status")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("lastUpdated")}</TableCell>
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
                    <span className="cart-spinner" />
                    {tUi("loadingYourCart")}</TableCell>
                </TableRow>
              ) : carts.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan="8"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    {tUi("noCartsFound")}</TableCell>
                </TableRow>
              ) : (
                carts.map((cart) => {
                  const cartStatus = getCartStatus(cart);
                  return (
                    <TableRow key={getCartId(cart)}>
                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <strong className="cart-code">
                          #{getCartId(cart)}
                        </strong>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <strong className="cart-customer">
                          <CellText>{getCustomerName(cart)}</CellText>
                        </strong>
                        <small>
                          <CellText>{getCustomerEmail(cart)}</CellText>
                        </small>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {getTotalItems(cart)}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {getTotalQuantity(cart)}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {formatCurrency(getTotalAmount(cart), locale)}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <span className={`cart-badge ${cartStatus.className}`}>
                          {tUi(cartStatus.label, { defaultValue: cartStatus.label })}
                        </span>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {formatDate(
                          cart.updatedAt ??
                            cart.updated_at ??
                            cart.createdAt ??
                            cart.created_at, locale,
                        )}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <ActionButton action="show" label={tUi("details")} onClick={() => openDetail(cart)} />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="cart-pagination">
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

      {selectedCart && (
        <Dialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              closeDetail();
            }
          }}
        >
          <DialogContent
            className="cart-detail-dialog sm:max-w-4xl"
            showCloseButton={false}
          >
            <header className="cart-modal-header">
              <div>
                <DialogTitle className="text-xl">{tUi("cartDetails")}</DialogTitle>
                <DialogDescription>{tUi("cartId2")}{getCartId(selectedCart)}</DialogDescription>
              </div>

              <Button
                type="button"
                onClick={closeDetail}
                disabled={detailLoading}
                variant="ghost"
                size="icon"
                aria-label={tUi("closeCartDetails")}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </header>

            <div className="cart-modal-body" aria-busy={detailLoading}>
              {detailLoading ? (
                <div className="cart-modal-loading" role="status">
                  <span className="cart-spinner" aria-hidden="true" />
                  {tUi("loadingDetails2")}</div>
              ) : detailError ? (
                <div className="cart-alert cart-alert-error" role="alert">
                  {detailError}
                </div>
              ) : (
                <>
                  <div className="cart-detail-grid">
                    <section className="cart-detail-section">
                      <h3>{tUi("customerInformation")}</h3>

                      <div className="cart-info-line">
                        <span>{tUi("fullName3")}</span>
                        <strong>{getCustomerName(selectedCart)}</strong>
                      </div>

                      <div className="cart-info-line">
                        <span>Email</span>
                        <strong>{getCustomerEmail(selectedCart)}</strong>
                      </div>

                      <div className="cart-info-line">
                        <span>{tUi("customerId")}</span>
                        <strong>
                          {selectedCart.userId ?? selectedCart.user_id ?? "—"}
                        </strong>
                      </div>
                    </section>

                    <section className="cart-detail-section">
                      <h3>{tUi("cartInformation")}</h3>

                      <div className="cart-info-line">
                        <span>{tUi("createdOn")}</span>
                        <strong>
                          {formatDate(
                            selectedCart.createdAt ?? selectedCart.created_at, locale,
                          )}
                        </strong>
                      </div>

                      <div className="cart-info-line">
                        <span>{tUi("lastUpdated")}</span>
                        <strong>
                          {formatDate(
                            selectedCart.updatedAt ?? selectedCart.updated_at, locale,
                          )}
                        </strong>
                      </div>
                    </section>
                  </div>

                  <section className="cart-detail-section cart-items-section">
                    <h3>{tUi("itemsInTheCart")}</h3>

                    {cartItems.length === 0 ? (
                      <p className="cart-no-items">
                        {tUi("thereAreNoItemsInThisCart")}</p>
                    ) : (
                      <div className="cart-items-table-wrapper">
                        <Table className="cart-items-table">
                          <TableHeader className="border-b border-gray-100 dark:border-white/5">
                            <TableRow>
                              <TableCell isHeader>
                                {tUi("products")}</TableCell>
                              <TableCell isHeader>
                                {tUi("unitPrice")}</TableCell>
                              <TableCell isHeader>
                                {tUi("quantity2")}</TableCell>
                              <TableCell isHeader>
                                {tUi("stock")}</TableCell>
                              <TableCell isHeader>
                                {tUi("lineTotal")}</TableCell>
                            </TableRow>
                          </TableHeader>

                          <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
                            {cartItems.map((item, index) => {
                              const price =
                                item.price ??
                                item.productPrice ??
                                item.product_price ??
                                0;
                              const quantity = Number(item.quantity || 0);
                              const subtotal =
                                item.subtotal ??
                                item.lineTotal ??
                                item.line_total ??
                                Number(price) * quantity;
                              return (
                                <TableRow
                                  key={
                                    item.id ??
                                    `${item.productId ?? item.product_id}-${index}`
                                  }
                                >
                                  <TableCell>
                                    <strong>
                                      {item.productName ??
                                        item.product_name ??
                                        item.name ??
                                        tUi("products")}
                                    </strong>
                                  </TableCell>

                                  <TableCell>
                                    {formatCurrency(price, locale)}
                                  </TableCell>

                                  <TableCell>
                                    {quantity}
                                  </TableCell>

                                  <TableCell>
                                    {item.stockQuantity ??
                                      item.stock_quantity ??
                                      "—"}
                                  </TableCell>

                                  <TableCell>
                                    {formatCurrency(subtotal, locale)}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
            {!detailLoading && !detailError && (
              <footer className="cart-total-box">
                <div>
                  <span>{tUi("numberOfItems")}</span>
                  <strong>{cartItems.length}</strong>
                </div>

                <div>
                  <span>{tUi("totalQuantity")}</span>
                  <strong>
                    {cartItems.reduce(
                      (sum, item) => sum + Number(item.quantity || 0),
                      0,
                      )}
                    </strong>
                  </div>

                  <div className="cart-grand-total">
                    <span>{tUi("cartTotal")}</span>
                    <strong>
                      {formatCurrency(
                        selectedCart.totalAmount ??
                          selectedCart.total_amount ??
                          cartItems.reduce(
                            (sum, item) =>
                              sum +
                              Number(
                                item.subtotal ??
                                  Number(
                                    item.price ??
                                      item.productPrice ??
                                      item.product_price ??
                                      0,
                                  ) * Number(item.quantity || 0),
                              ),
                            0,
                          ), locale,
                      )}
                    </strong>
                  </div>
                </footer>
            )}
          </DialogContent>
        </Dialog>
      )}
    </ManagementPage>
  );
}
