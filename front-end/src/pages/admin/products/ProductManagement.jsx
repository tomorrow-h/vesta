import ActionButton from "@/components/admin/action-button";
import { useUiTranslations, translateUi } from "@/i18n/ui";
import CellText from "@/components/admin/cell-text";
import ManagementPage from "@/components/admin/management-page";
import { useLocale, useTranslations } from "@/admin/tailadmin/i18n";
import SearchField from "@/components/admin/search-field";
import { BoxIcon as MetricIcon } from "@/admin/tailadmin/icons";
import MetricCard from "@/admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card";
import SelectField from "@/components/admin/select-field";
import { useLocation } from "react-router";
import {
  Dialog,
  DialogContent,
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
import { useCallback, useEffect, useRef, useState } from "react";
import ProductForm from "./components/ProductForm";
import { productService } from "../../../services/productService";
import { categoryService } from "../../../services/categoryService";
import Pagination from "@/components/admin/pagination";
import "./ProductManagement.css";
const PAGE_SIZE = 8;
const STATUS_OPTIONS = [
  {
    value: "",
    label: "allStatuses",
  },
  {
    value: "DRAFT",
    label: "draft",
  },
  {
    value: "PUBLISHED",
    label: "onSale",
  },
  {
    value: "INACTIVE",
    label: "offSale",
  },
];
const STATUS_LABELS = {
  DRAFT: "draft",
  PUBLISHED: "onSale",
  INACTIVE: "offSale",
};
const STATUS_CLASSES = {
  DRAFT: "draft",
  PUBLISHED: "published",
  INACTIVE: "archived",
};

// ======================================================
// RESPONSE HELPERS
// ======================================================

function unwrapResponse(response) {
  let result = response;
  for (let i = 0; i < 3; i++) {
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
function extractList(response, key) {
  const data = unwrapResponse(response);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.items)) return data.items;
  return [];
}
function extractDetail(response) {
  const data = unwrapResponse(response);
  if (data?.product) {
    return {
      ...data.product,
      images: data.images ?? [],
      specifications: data.specifications ?? [],
    };
  }
  return data;
}

// ======================================================
// DISPLAY HELPERS
// ======================================================

function formatPrice(price, locale = "vi") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
  }).format(Number(price) || 0);
}
function getProductId(product) {
  return product?.id ?? product?.productId ?? product?.product_id;
}
function getProductImage(product) {
  return (
    product?.thumbnailImage ||
    product?.thumbnail_image ||
    product?.thumbnailUrl ||
    product?.thumbnail_url ||
    product?.thumbnail?.url ||
    product?.image ||
    product?.images?.[0]?.imagePath ||
    product?.images?.[0]?.image_path ||
    product?.images?.[0]?.url ||
    ""
  );
}
function getCategoryName(product, categories) {
  if (product?.category?.name) {
    return product.category.name;
  }
  const categoryId = product?.categoryId ?? product?.category_id;
  const category = categories.find(
    (item) => String(item.id) === String(categoryId),
  );
  return category?.name || translateUi("uncategorized");
}
function normalizeStatus(status) {
  return String(status || "DRAFT").toUpperCase();
}
function createEmptyPagination(page = 1) {
  return {
    current_page: page,
    per_page: PAGE_SIZE,
    total: 0,
    total_pages: 0,
    has_next_page: false,
    has_previous_page: false,
  };
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function ProductManagement() {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const filterText = useTranslations("admin.filters");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const { search } = useLocation();
  const [keyword, setKeyword] = useState(
    () => new URLSearchParams(search).get("search") ?? "",
  );
  useEffect(() => {
    setKeyword(new URLSearchParams(search).get("search") ?? "");
    setCurrentPage(1);
  }, [search]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(createEmptyPagination());

  // Form
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const requestIdRef = useRef(0);

  // ==================================================
  // FETCH CATEGORIES
  // ==================================================

  const fetchCategories = useCallback(async () => {
    try {
      const limit = 100;
      const firstResponse = await categoryService.getAdminAll({
        page: 1,
        limit,
      });
      const firstData = unwrapResponse(firstResponse);
      let allCategories = extractList(firstData, "categories");
      const totalPages = Number(firstData?.pagination?.total_pages ?? 1);
      for (let page = 2; page <= totalPages; page++) {
        const response = await categoryService.getAdminAll({
          page,
          limit,
        });
        const data = unwrapResponse(response);
        allCategories = [...allCategories, ...extractList(data, "categories")];
      }
      setCategories(allCategories);
      console.log("[ProductManagement] Categories:", allCategories);
    } catch (err) {
      console.error("[ProductManagement] Lỗi lấy danh mục:", err);
      setCategories([]);
    }
  }, []);

  // ==================================================
  // FETCH PRODUCTS
  // ==================================================

  const fetchProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setError("");
      const params = {
        page: currentPage,
        limit: PAGE_SIZE,
        keyword: keyword.trim(),
        categoryId: categoryFilter,
        status: statusFilter ? statusFilter.toLowerCase() : "",
        sortBy: "created_at",
        sortOrder: "desc",
      };
      console.log("[ProductManagement] Request params:", params);
      const response = await productService.getAll(params);
      console.log("[ProductManagement] API response:", response);
      const data = unwrapResponse(response);
      const productList = extractList(data, "products");
      const paginationData = data?.pagination || {};
      if (requestId !== requestIdRef.current) {
        return;
      }
      setProducts(productList);
      setPagination({
        current_page: Number(paginationData.current_page ?? currentPage),
        per_page: Number(paginationData.per_page ?? PAGE_SIZE),
        total: Number(paginationData.total ?? productList.length),
        total_pages: Number(paginationData.total_pages ?? 0),
        has_next_page: Boolean(paginationData.has_next_page),
        has_previous_page: Boolean(paginationData.has_previous_page),
      });
      console.log("[ProductManagement] Product list:", productList);
    } catch (err) {
      if (requestId !== requestIdRef.current) {
        return;
      }
      console.error("[ProductManagement] Lỗi lấy sản phẩm:", err);
      setProducts([]);
      setPagination(createEmptyPagination(currentPage));
      setError(err.message || tUi("unableToLoadProducts"));
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [currentPage, keyword, categoryFilter, statusFilter, tUi]);

  // ==================================================
  // INITIAL LOAD
  // ==================================================

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ==================================================
  // FILTER HANDLERS
  // ==================================================

  const handleKeywordChange = (value) => {
    setKeyword(value);
    setCurrentPage(1);
  };
  const handleCategoryChange = (value) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };
  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };
  const clearFilters = () => {
    setKeyword("");
    setCategoryFilter("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  // ==================================================
  // PAGINATION
  // ==================================================

  const handlePageChange = (page) => {
    const nextPage = Number(page);
    if (
      !Number.isInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > pagination.total_pages ||
      nextPage === currentPage
    ) {
      return;
    }
    setCurrentPage(nextPage);
  };

  // ==================================================
  // CREATE FORM
  // ==================================================

  const openCreateForm = () => {
    setEditingProduct(null);
    setError("");
    setShowForm(true);
  };

  // ==================================================
  // EDIT FORM
  // ==================================================

  const openEditForm = async (product) => {
    try {
      setError("");
      const id = getProductId(product);
      if (!id) {
        throw new Error(tUi("productIdNotFound"));
      }
      const response = await productService.getAdminById(id);
      const detail = extractDetail(response);
      if (!detail || !getProductId(detail)) {
        throw new Error(tUi("invalidProductDetails"));
      }
      setEditingProduct(detail);
      setShowForm(true);
    } catch (err) {
      console.error("[ProductManagement] Lỗi lấy chi tiết:", err);
      setError(err.message || tUi("unableToLoadProductInformation"));
    }
  };

  // ==================================================
  // CLOSE FORM
  // ==================================================

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingProduct(null);
    setError("");
  };

  // ==================================================
  // SAVE PRODUCT
  // ==================================================

  const handleSaveProduct = async (formData) => {
    try {
      setSaving(true);
      setError("");
      const isEditing = Boolean(editingProduct);
      const id = isEditing ? getProductId(editingProduct) : null;
      if (isEditing && !id) {
        throw new Error(tUi("unableToIdentifyTheProductToUpdate"));
      }
      const productData = {
        name: formData.name.trim(),
        slug: formData.slug?.trim() || "",
        sku: formData.sku?.trim() || null,
        category_id: Number(formData.categoryId),
        short_description: formData.shortDescription || "",
        description: formData.description || "",
        price: Number(formData.price),
        stock_quantity: Number(formData.stockQuantity),
        status: normalizeStatus(formData.status).toLowerCase(),
        specifications: formData.specifications || [],
      };

      // Validate
      if (!productData.name) {
        throw new Error(tUi("enterAProductName"));
      }
      if (
        !Number.isInteger(productData.category_id) ||
        productData.category_id < 1
      ) {
        throw new Error(tUi("selectAProductCategory"));
      }
      if (!Number.isFinite(productData.price) || productData.price < 0) {
        throw new Error(tUi("invalidProductPrice"));
      }
      if (
        !Number.isInteger(productData.stock_quantity) ||
        productData.stock_quantity < 0
      ) {
        throw new Error(tUi("invalidStockQuantity"));
      }
      const thumbnail = formData.thumbnail;
      const newFiles = (formData.newFiles || []).filter(
        (file) => file instanceof File,
      );

      // ==========================================
      // CREATE
      // ==========================================

      if (!isEditing) {
        if (!thumbnail || thumbnail.type !== "new" || !thumbnail.file) {
          throw new Error(tUi("selectACoverImage"));
        }
        const body = new FormData();
        body.append("product", JSON.stringify(productData));
        body.append("thumbnail", thumbnail.file);
        body.append(
          "specifications",
          JSON.stringify(formData.specifications || []),
        );
        newFiles.forEach((file) => {
          if (file !== thumbnail.file) {
            body.append("images[]", file);
          }
        });
        await productService.create(body);
      }

      // ==========================================
      // UPDATE
      // ==========================================
      else {
        // 1. Cập nhật thông tin bằng JSON.
        await productService.update(id, productData);

        // 2. Cập nhật ảnh đại diện nếu chọn file mới.
        if (thumbnail?.type === "new") {
          if (!thumbnail.file) {
            throw new Error(tUi("theNewCoverImageFileCouldNot"));
          }
          await productService.updateThumbnail(id, thumbnail.file);
        }

        // 3. Thêm ảnh chi tiết mới.
        const detailImages = newFiles.filter(
          (file) => file !== thumbnail?.file,
        );
        if (detailImages.length > 0) {
          await productService.addImages(id, detailImages);
        }
      }
      setShowForm(false);
      setEditingProduct(null);
      await fetchProducts();
    } catch (err) {
      console.error("[ProductManagement] Lỗi lưu sản phẩm:", err);
      setError(err.message || tUi("unableToSaveTheProduct"));
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // DELETE PRODUCT
  // ==================================================

  const handleDeleteProduct = async (product) => {
    const id = getProductId(product);
    if (!id) {
      setError(tUi("productIdNotFound"));
      return;
    }
    const confirmed = window.confirm(
      tUi("confirmDeleteProduct", { name: product.name }),
    );
    if (!confirmed) return;
    try {
      setDeletingId(id);
      setError("");
      await productService.delete(id);
      if (products.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await fetchProducts();
      }
    } catch (err) {
      console.error("[ProductManagement] Lỗi xóa sản phẩm:", err);
      setError(err.message || tUi("unableToRemoveTheItem"));
    } finally {
      setDeletingId(null);
    }
  };

  // ==================================================
  // STATISTICS
  // ==================================================

  const totalProducts = pagination.total;
  const publishedProducts = products.filter(
    (item) => normalizeStatus(item.status) === "PUBLISHED",
  ).length;
  const draftProducts = products.filter(
    (item) => normalizeStatus(item.status) === "DRAFT",
  ).length;
  const hiddenProducts = products.filter(
    (item) => normalizeStatus(item.status) === "HIDDEN",
  ).length;

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <ManagementPage
      className="product-management"
      title={tUi("productManagement")}
      description={<>{tUi("manageProductListingsDetailsAndPhotos")}</>}
      statistics={
        <>
          <MetricCard
            icon={<MetricIcon />}
            title={tUi("totalProducts")}
            value={totalProducts}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("onSaleThisPage")}
            value={publishedProducts}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("draftsThisPage")}
            value={draftProducts}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("hiddenThisPage")}
            value={hiddenProducts}
          />
        </>
      }
    >
      {/* ERROR */}
      {error && !showForm && (
        <div className="pm-alert">
          <span>{error}</span>

          <Button type="button" onClick={() => setError("")} variant="outline">
            ×
          </Button>
        </div>
      )}
      {/* MAIN CONTENT */}
      <Card>
        {/* TOOLBAR */}
        <div className="pm-toolbar admin-toolbar admin-toolbar--products">
          <SearchField
            type="text"
            placeholder={tUi("searchByProductNameOrSku2")}
            value={keyword}
            onChange={(event) => handleKeywordChange(event.target.value)}
            label={filterText("search")}
          />

          <SelectField
            value={categoryFilter}
            onChange={(event) => handleCategoryChange(event.target.value)}
            label={filterText("category")}
          >
            <option value="">{tUi("allCategories")}</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value)}
            label={filterText("status")}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status.value} value={status.value}>
                {tUi(status.label)}
              </option>
            ))}
          </SelectField>

          <Button type="button" onClick={clearFilters} variant="outline">
            {tUi("reset")}</Button>
        </div>

        <div className="admin-table-actions">
          <Button onClick={openCreateForm} disabled={saving} variant="default">
            <span aria-hidden="true">＋</span>
            {tUi("addProduct")}</Button>
        </div>
        {/* PRODUCT TABLE */}
        <div className="pm-table-wrapper">
          <Table>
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
                  {tUi("category")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("price")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("stock")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("status")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("actions")}</TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan="7"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    <div className="pm-empty-state">{tUi("loadingData")}</div>
                  </TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan="7"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    <div className="pm-empty-state">
                      <span>▦</span>
                      <strong>{tUi("productNotFound")}</strong>
                      <p>{tUi("tryChangingYourSearchOrFilters")}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => {
                  const id = getProductId(product);
                  const status = normalizeStatus(product.status);
                  const stock =
                    product.stockQuantity ?? product.stock_quantity ?? 0;
                  const image = getProductImage(product);
                  return (
                    <TableRow key={id}>
                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <div className="pm-product-info">
                          <div className="pm-product-image">
                            {image ? (
                              <img src={image} alt={product.name} />
                            ) : (
                              <span>▧</span>
                            )}
                          </div>

                          <div className="pm-product-name">
                            <strong>
                              <CellText>{product.name}</CellText>
                            </strong>
                            <span>ID: {id}</span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <CellText>{product.sku || "—"}</CellText>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <CellText>
                          {getCategoryName(product, categories)}
                        </CellText>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        {formatPrice(product.price, locale)}
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <span
                          className={
                            Number(stock) <= 0 ? "pm-stock out" : "pm-stock"
                          }
                        >
                          {stock}
                        </span>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <span
                          className={`pm-status ${STATUS_CLASSES[status] || "draft"}`}
                        >
                          {STATUS_LABELS[status] ? tUi(STATUS_LABELS[status]) : status}
                        </span>
                      </TableCell>

                      <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                        <div className="admin-row-actions">
                          <ActionButton action="edit" label={tUi("edit")} disabled={saving} onClick={() => openEditForm(product)} />
                          <ActionButton action="delete" label={tUi("delete")} busy={deletingId === id} onClick={() => handleDeleteProduct(product)} />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* PAGINATION */}
        <div className="pm-pagination">
          <span>
            {tUi("showing")}{" "}
            <strong>
              {pagination.total === 0
                ? 0
                : (pagination.current_page - 1) * pagination.per_page + 1}
              {"–"}
              {Math.min(
                pagination.current_page * pagination.per_page,
                pagination.total,
              )}
            </strong>{" "}
            {tUi("of")}{" "}<strong>{pagination.total}</strong> {tUi("products2")}</span>

          <Pagination
            currentPage={pagination.current_page}
            totalPages={pagination.total_pages}
            hasPreviousPage={pagination.has_previous_page}
            hasNextPage={pagination.has_next_page}
            onPageChange={handlePageChange}
            maxVisiblePages={5}
          />
        </div>
      </Card>

      {/* PRODUCT FORM MODAL */}
      {showForm && (
        <Dialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              closeForm();
            }
          }}
        >
          <DialogContent
            className="admin-editor-dialog sm:max-w-4xl"
            showCloseButton={false}
          >
            <ProductForm
              product={editingProduct}
              categories={categories}
              onSubmit={handleSaveProduct}
              onCancel={closeForm}
              loading={saving}
              submitError={error}
            />
          </DialogContent>
        </Dialog>
      )}
    </ManagementPage>
  );
}
