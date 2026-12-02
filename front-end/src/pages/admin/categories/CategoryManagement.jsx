import ActionButton from "@/components/admin/action-button";
import { useUiTranslations } from "@/i18n/ui";
import CellText from "@/components/admin/cell-text";
import ManagementPage from "@/components/admin/management-page";
import { useTranslations } from "@/admin/tailadmin/i18n";
import SearchField from "@/components/admin/search-field";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import { BoxIcon as MetricIcon } from "@/admin/tailadmin/icons";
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
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { useCallback, useEffect, useState } from "react";
import { categoryService } from "../../../services/categoryService";
import CategoryAttributeForm from "../../../components/category/CategoryAttributeForm";
import Pagination from "@/components/admin/pagination";
import "./CategoryManagement.css";
const INITIAL_FORM = {
  name: "",
  slug: "",
  description: "",
  status: "active",
};
function CategoryManagement() {
  const tUi = useUiTranslations();
  const filterText = useTranslations("admin.filters");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Tìm kiếm và bộ lọc
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Phân trang và sắp xếp
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("sort_order");
  const [sortOrder, setSortOrder] = useState("asc");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    perPage: 10,
    totalItems: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  });

  // Modal và form
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  // ================= DEBOUNCE SEARCH =================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // ================= LOAD CATEGORIES =================

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = {
        page,
        limit,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_order: sortOrder,
      };
      if (statusFilter !== "ALL") {
        params.status = statusFilter;
      }
      const response = await categoryService.getAdminAll(params);

      // Hỗ trợ các dạng response phổ biến:
      // response.data.data
      // response.data
      // response
      const data = response?.data?.data ?? response?.data ?? response;
      const items = data.categories ?? data.items;
      setCategories(Array.isArray(items) ? items.filter(category => category?.id != null) : []);
      setPagination(
        data.pagination || {
          currentPage: page,
          perPage: limit,
          totalItems: 0,
          totalPages: 0,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      );
    } catch (err) {
      setError(err.message || tUi("unableToLoadCategories"));
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, sortBy, sortOrder, tUi]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // ================= STATISTICS =================

  const stats = {
    total: pagination.totalItems,
    active: categories.filter((category) => category.status === "active")
      .length,
    hidden: categories.filter((category) => category.status === "inactive")
      .length,
  };

  // ================= MODAL =================

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
    });
    setError("");
    setShowModal(true);
  };
  const openEditModal = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      slug: category.slug || "",
      description: category.description || "",
      status: String(category.status || "active").toLowerCase(),
    });
    setError("");
    setShowModal(true);
  };
  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
    });
    setError("");
  };

  // ================= FORM =================

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // Tự động tạo slug khi nhập tên danh mục mới
      ...(name === "name" && !editingId
        ? {
            slug: value
              .normalize("NFD")
              .replace(/[̀-ͯ]/g, "")
              .toLowerCase()
              .replace(/đ/g, "d")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }
        : {}),
    }));
  };

  // ================= CREATE / UPDATE =================

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError(tUi("enterACategoryName"));
      return;
    }
    if (!form.slug.trim()) {
      setError(tUi("enterACategorySlug"));
      return;
    }
    try {
      setSaving(true);
      setError("");
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        status: form.status,
      };
      if (editingId) {
        await categoryService.update(editingId, payload);
      } else {
        await categoryService.create(payload);
      }
      setShowModal(false);
      setEditingId(null);
      setForm({
        ...INITIAL_FORM,
      });
      await loadCategories();
    } catch (err) {
      setError(err.message || tUi("unableToSaveTheCategory"));
    } finally {
      setSaving(false);
    }
  };

  // ================= DELETE =================

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      tUi("confirmDeleteCategory", { name: category.name }),
    );
    if (!confirmed) return;
    try {
      await categoryService.delete(category.id);

      // Nếu xóa phần tử cuối cùng của trang,
      // quay về trang trước để tránh trang rỗng.
      if (categories.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadCategories();
      }
    } catch (err) {
      alert(err.message || tUi("unableToDeleteTheCategory"));
    }
  };

  // ================= TOGGLE STATUS =================

  const handleToggleStatus = async (category) => {
    const newStatus = category.status === "active" ? "inactive" : "active";
    try {
      await categoryService.update(category.id, {
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        status: newStatus,
      });
      await loadCategories();
    } catch (err) {
      alert(err.message || tUi("unableToUpdateTheStatus"));
    }
  };

  // ================= FILTER HANDLERS =================

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };
  const handleSortChange = (event) => {
    const [field, direction] = event.target.value.split("-");
    setSortBy(field);
    setSortOrder(direction);
    setPage(1);
  };
  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value));
    setPage(1);
  };

  // ================= RENDER =================

  return (
    <ManagementPage
      className="category-management"
      title={tUi("productCategories")}
      description={
        <>{tUi("manageAndOrganizeProductCategoriesForThe")}</>
      }
      statistics={
        <>
          <MetricCard
            icon={<MetricIcon />}
            title={tUi("totalCategories")}
            value={stats.total}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("visibleThisPage")}
            value={stats.active}
          />

          <MetricCard
            icon={<MetricIcon />}
            title={tUi("hiddenThisPage2")}
            value={stats.hidden}
          />
        </>
      }
    >
      {/* Table */}
      <Card className="category-table-section">
        {/* Toolbar */}
        <div className="category-toolbar admin-toolbar admin-toolbar--categories">
          <SearchField
            type="text"
            placeholder={tUi("searchCategories")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            label={filterText("search")}
          />

          {/* Status filter */}
          <SelectField
            value={statusFilter}
            onChange={handleStatusFilterChange}
            label={filterText("status")}
          >
            <option value="ALL">{tUi("allStatuses")}</option>

            <option value="active">{tUi("showing2")}</option>

            <option value="inactive">{tUi("hidden")}</option>
          </SelectField>

          {/* Sorting */}
          <SelectField
            value={`${sortBy}-${sortOrder}`}
            onChange={handleSortChange}
            label={filterText("sort")}
          >
            <option value="sort_order-asc">{tUi("defaultOrder")}</option>

            <option value="name-asc">{tUi("nameAZ2")}</option>

            <option value="name-desc">{tUi("nameZA2")}</option>

            <option value="created_at-desc">{tUi("newestFirst")}</option>

            <option value="created_at-asc">{tUi("oldestFirst")}</option>
          </SelectField>

          {/* Page size */}
          <SelectField
            value={limit}
            onChange={handleLimitChange}
            label={filterText("pageSize")}
          >
            <option value={10}>{tUi("itemsPerPage", { count: 10 })}</option>
            <option value={20}>{tUi("itemsPerPage", { count: 20 })}</option>
            <option value={50}>{tUi("itemsPerPage", { count: 50 })}</option>
            <option value={100}>{tUi("itemsPerPage", { count: 100 })}</option>
          </SelectField>
        </div>

        {/* Error */}
        {error && !showModal && (
          <div className="category-error">
            <span>{error}</span>

            <Button onClick={loadCategories} variant="outline">
              {tUi("tryAgain")}</Button>
          </div>
        )}

        {/* Table */}
        <div className="admin-table-actions">
          <Button onClick={openCreateModal} variant="default">
            <span aria-hidden="true">＋</span>
            {tUi("addCategory")}</Button>
        </div>
        <div className="category-table-wrapper">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/5">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("category")}</TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  Slug
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-start text-xs font-medium text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  {tUi("description")}</TableCell>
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
                    colSpan="5"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    <span className="category-loading">
                      {tUi("loadingData")}</span>
                  </TableCell>
                </TableRow>
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan="5"
                    className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400"
                  >
                    {tUi("noCategoriesFound")}</TableCell>
                </TableRow>
              ) : (
                categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                      <div className="category-product-info">
                        <strong>
                          <CellText>{category.name}</CellText>
                        </strong>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                      <code>
                        <CellText>{category.slug}</CellText>
                      </code>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                      <CellText>{category.description || "—"}</CellText>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                      <span
                        className={`category-status ${category.status === "active" ? "is-active" : "is-hidden"}`}
                      >
                        {category.status === "active"
                          ? tUi("showing2")
                          : tUi("hidden")}
                      </span>
                    </TableCell>

                    <TableCell className="px-5 py-4 text-start text-sm text-gray-500 sm:px-6 dark:text-gray-400">
                      <div className="admin-row-actions">
                        <ActionButton action="settings" label={tUi("manageAttributes")} onClick={() => setSelectedCategory(category)} />
                        <ActionButton action="edit" label={tUi("edit")} onClick={() => openEditModal(category)} />
                        <ActionButton
                          action={category.status === "active" ? "hide" : "show"}
                          label={category.status === "active" ? tUi("hideCategory") : tUi("showCategory")}
                          onClick={() => handleToggleStatus(category)}
                        />
                        <ActionButton action="delete" label={tUi("delete")} onClick={() => handleDelete(category)} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Footer */}
        <div className="category-table-footer">
          <span>
            {tUi("total2")}{" "}<strong>{pagination.totalItems}</strong> {tUi("categories")}</span>

          <span>
            {tUi("pageOfTotal", { page: pagination.currentPage, total: pagination.totalPages || 1 })}
          </span>
        </div>

        {/* Pagination */}
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          hasPreviousPage={pagination.hasPreviousPage}
          hasNextPage={pagination.hasNextPage}
          onPageChange={setPage}
        />
      </Card>

      {/* Modal */}
      {showModal && (
        <Dialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              if (!saving) {
                closeModal();
              }
            }
          }}
        >
          <DialogContent
            className="admin-editor-dialog sm:max-w-2xl"
            showCloseButton={false}
          >
            <form className="admin-editor-layout" onSubmit={handleSubmit}>
              <div className="category-modal-header admin-editor-header">
                <div>
                  <DialogTitle>
                    {editingId ? tUi("editCategory") : tUi("addNewCategory")}
                  </DialogTitle>
                <DialogDescription>{editingId ? form.name : tUi("productCategories")}</DialogDescription>
                </div>

                <Button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label={tUi("close")}
                  variant="outline"
                >
                  ×
                </Button>
              </div>

              <div className="admin-editor-body category-editor-fields">
                <div className="category-form-group">
                  <FieldLabel htmlFor="category-name">{tUi("categoryName")}</FieldLabel>

                  <Input
                    id="category-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={tUi("exampleLivingRoomSofas")}
                    required
                  />
                </div>

                <div className="category-form-group">
                  <FieldLabel htmlFor="category-slug">Slug *</FieldLabel>

                  <Input
                    id="category-slug"
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    placeholder="sofa-phong-khach"
                    required
                  />
                </div>

                <div className="category-form-group">
                  <FieldLabel htmlFor="category-description">{tUi("description")}</FieldLabel>

                  <Textarea
                    id="category-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder={tUi("shortCategoryDescription")}
                    rows="3"
                  />
                </div>

                <div className="category-form-group">
                  <FieldLabel htmlFor="category-status">{tUi("status")}</FieldLabel>

                  <SelectField
                    id="category-status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="active">{tUi("showing2")}</option>

                    <option value="inactive">{tUi("hidden")}</option>
                  </SelectField>
                </div>

                {error && (
                  <div className="category-error category-modal-error" role="alert">
                    {error}
                  </div>
                )}
              </div>
              <div className="admin-editor-footer">
                <Button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  variant="outline"
                >
                  {tUi("cancel")}</Button>

                <Button type="submit" disabled={saving} variant="default">
                  {saving
                    ? tUi("saving")
                    : editingId
                      ? tUi("saveChanges")
                      : tUi("createCategory")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {selectedCategory && (
        <CategoryAttributeForm
          category={selectedCategory}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </ManagementPage>
  );
}
export default CategoryManagement;
