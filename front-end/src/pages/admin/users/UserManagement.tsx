import ActionButton from "@/components/admin/action-button";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useLocale, useTranslations } from "@/admin/tailadmin/i18n";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { Card } from "@/admin/tailadmin/components/ui/card";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/admin/tailadmin/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/admin/tailadmin/components/ui/table";
import { UsersIcon } from "@/admin/tailadmin/icons";
import MetricCard from "@/admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card";
import ManagementPage from "@/components/admin/management-page";
import CellText from "@/components/admin/cell-text";
import SearchField from "@/components/admin/search-field";
import SelectField from "@/components/admin/select-field";
import Pagination from "@/components/admin/pagination";
import { useAuth } from "@/contexts/AuthContext";
import { adminUserService } from "@/services/adminUserService";
import "./UserManagement.css";

type User = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  createdAt: string;
  lastLoginAt: string | null;
};
const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  role: "CUSTOMER",
  status: "active",
  password: "",
};
const emptyStats = { total: 0, active: 0, restricted: 0 };
const emptyPagination = { currentPage: 1, totalPages: 1, totalItems: 0 };
const statuses = ["active", "inactive", "blocked"];
const roles = ["CUSTOMER", "ADMIN"];
const date = (value: string | null, locale = "vi") =>
  value
    ? new Intl.DateTimeFormat(locale, { dateStyle: "short" }).format(
        new Date(value.replace(" ", "T")),
      )
    : "—";
const message = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export default function UserManagement() {
  const locale = useLocale();
  const t = useTranslations("admin.userManagement");
  const { user: actor } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [statistics, setStatistics] = useState(emptyStats);
  const [pagination, setPagination] = useState(emptyPagination);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState<{ user: User | null } | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [deleting, setDeleting] = useState<User | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [saving, setSaving] = useState(false);
  const request = useRef(0);
  const reload = () => setRefresh((value) => value + 1);
  const isSelf = (id: number) => String(actor?.id) === String(id);

  const load = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError("");
    try {
      const response = await adminUserService.list({
        search: query,
        role,
        status,
        page,
        limit,
      });
      if (id !== request.current) return;
      setUsers(response.data.users);
      setStatistics(response.data.statistics);
      setPagination(response.data.pagination);
      if (response.data.pagination.currentPage !== page)
        setPage(response.data.pagination.currentPage);
    } catch (error) {
      if (id !== request.current) return;
      setError(message(error, t("loadError")));
      setUsers([]);
      setStatistics(emptyStats);
      setPagination(emptyPagination);
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [query, role, status, page, limit, t]);

  useEffect(() => {
    void load();
    return () => {
      request.current++;
    };
  }, [load, refresh]);

  const openEditor = (user: User | null) => {
    setForm(
      user
        ? {
            ...emptyForm,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone ?? "",
            role: user.role,
            status: user.status,
          }
        : { ...emptyForm },
    );
    setFormError("");
    setEditor({ user });
  };
  const change = (key: keyof typeof emptyForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || !editor) return;
    setSaving(true);
    setFormError("");
    try {
      const { password, ...profile } = form;
      if (editor.user) await adminUserService.update(editor.user.id, profile);
      else await adminUserService.create({ ...profile, password });
      setEditor(null);
      setNotice(t("saved"));
      reload();
    } catch (error) {
      setFormError(message(error, t("saveError")));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (saving || !deleting) return;
    setSaving(true);
    setDeleteError("");
    try {
      await adminUserService.remove(deleting.id);
      setDeleting(null);
      setNotice(t("deleted"));
      if (users.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (error) {
      setDeleteError(message(error, t("deleteError")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ManagementPage
      className="user-management"
      title={t("title")}
      description={t("description")}
      statistics={
        <>
          <MetricCard
            icon={<UsersIcon />}
            title={t("total")}
            value={loading ? "—" : statistics.total}
          />
          <MetricCard
            icon={<UsersIcon />}
            title={t("activeTotal")}
            value={loading ? "—" : statistics.active}
          />
          <MetricCard
            icon={<UsersIcon />}
            title={t("restrictedTotal")}
            value={loading ? "—" : statistics.restricted}
          />
        </>
      }
    >
      {notice && (
        <div className="users-notice" role="status">
          <span>{notice}</span>
          <Button
            variant="ghost"
            onClick={() => setNotice("")}
            aria-label={t("close")}
          >
            ×
          </Button>
        </div>
      )}
      <Card>
        <div className="admin-toolbar admin-toolbar--users">
          <form
            className="admin-search-form"
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(search.trim());
              setPage(1);
              reload();
            }}
          >
            <SearchField
              label={t("search")}
              placeholder={t("searchPlaceholder")}
              value={search}
              maxLength={190}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Button type="submit" variant="outline">
              {t("search")}
            </Button>
          </form>
          <SelectField
            label={t("role")}
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            <option value="">{t("allRoles")}</option>
            {roles.map((value) => (
              <option key={value} value={value}>
                {t(value)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t("status")}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">{t("allStatuses")}</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {t(value)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t("pageSize")}
            value={limit}
            onChange={(event) => {
              setLimit(Number(event.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectField>
        </div>
        {error && (
          <div className="users-error" role="alert">
            <span>{error}</span>
            <Button variant="outline" onClick={reload}>
              {t("retry")}
            </Button>
          </div>
        )}
        <div className="admin-table-actions">
          <Button onClick={() => openEditor(null)}>{t("add")}</Button>
        </div>
        <div className="users-table-wrapper" aria-busy={loading}>
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "user",
                  "phone",
                  "role",
                  "status",
                  "createdAt",
                  "actions",
                ].map((key) => (
                  <TableCell isHeader key={key}>
                    {t(key)}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || !users.length ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <div className="users-empty" role="status">
                      {loading
                        ? t("loading")
                        : error
                          ? t("loadError")
                          : t("empty")}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <strong>
                        <CellText>{user.fullName}</CellText>
                      </strong>
                      <span className="users-email">
                        <CellText>{user.email}</CellText>
                      </span>
                      {isSelf(user.id) && (
                        <span className="users-self">{t("you")}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <CellText>{user.phone || "—"}</CellText>
                    </TableCell>
                    <TableCell>
                      {roles.includes(user.role) ? t(user.role) : user.role}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`users-status users-status--${user.status}`}
                      >
                        {statuses.includes(user.status)
                          ? t(user.status)
                          : user.status}
                      </span>
                    </TableCell>
                    <TableCell>{date(user.createdAt, locale)}</TableCell>
                    <TableCell>
                      <div className="admin-row-actions">
                        <ActionButton action="edit" label={t("edit")} onClick={() => openEditor(user)} />
                        <ActionButton
                          action="delete"
                          label={t("delete")}
                          disabled={isSelf(user.id)}
                          onClick={() => {
                            setDeleting(user);
                            setDeleteError("");
                          }}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className="users-pagination">
          <span>
            {t("results", {
              total: pagination.totalItems,
              page: pagination.currentPage,
              pages: pagination.totalPages,
            })}
          </span>
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(value) => {
              if (!loading) setPage(value);
            }}
          />
          <Button variant="outline" onClick={reload} disabled={loading}>
            {t("refresh")}
          </Button>
        </div>
      </Card>
      {editor && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !saving) setEditor(null);
          }}
        >
          <DialogContent
            className="admin-editor-dialog sm:max-w-xl"
            showCloseButton={false}
          >
            <form
              onSubmit={(event) => {
                void save(event);
              }}
              className="admin-editor-layout"
            >
              <div className="admin-editor-header">
                <DialogTitle>{editor.user ? t("editTitle") : t("add")}</DialogTitle>
                <DialogDescription>
                  {editor.user ? t("editDescription") : t("createDescription")}
                </DialogDescription>
              </div>
              <div className="admin-editor-body users-form">
                <div className="admin-filter-field">
                  <FieldLabel htmlFor="user-fullName">{t("fullName")}</FieldLabel>
                  <Input
                    id="user-fullName"
                    name="fullName"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={form.fullName}
                    onChange={(event) => change("fullName", event.target.value)}
                    disabled={saving}
                  />
                </div>
                <div className="admin-filter-field">
                  <FieldLabel htmlFor="user-email">{t("email")}</FieldLabel>
                  <Input
                    id="user-email"
                    name="email"
                    type="email"
                    required
                    maxLength={190}
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => change("email", event.target.value)}
                    disabled={saving}
                  />
                </div>
                <div className="admin-filter-field">
                  <FieldLabel htmlFor="user-phone">{t("phone")}</FieldLabel>
                  <Input
                    id="user-phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => change("phone", event.target.value)}
                    disabled={saving}
                  />
                </div>
                {!editor.user && (
                  <div className="admin-filter-field">
                    <FieldLabel htmlFor="user-password">
                      {t("password")}
                    </FieldLabel>
                    <Input
                      id="user-password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={72}
                      value={form.password}
                      onChange={(event) => change("password", event.target.value)}
                      disabled={saving}
                    />
                    <small>{t("passwordHint")}</small>
                  </div>
                )}
                <div className="users-form-row">
                  <SelectField
                    label={t("role")}
                    value={form.role}
                    disabled={
                      saving || Boolean(editor.user && isSelf(editor.user.id))
                    }
                    onChange={(event) => change("role", event.target.value)}
                  >
                    {roles.map((value) => (
                      <option key={value} value={value}>
                        {t(value)}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    label={t("status")}
                    value={form.status}
                    disabled={
                      saving || Boolean(editor.user && isSelf(editor.user.id))
                    }
                    onChange={(event) => change("status", event.target.value)}
                  >
                    {statuses.map((value) => (
                      <option key={value} value={value}>
                        {t(value)}
                      </option>
                    ))}
                  </SelectField>
                </div>
                {editor.user && (
                  <p className="users-form-help">
                    {isSelf(editor.user.id)
                      ? t("selfHint")
                      : t("lastLogin", { date: date(editor.user.lastLoginAt, locale) })}
                  </p>
                )}
                {formError && (
                  <p className="users-error" role="alert">
                    {formError}
                  </p>
                )}
              </div>
              <div className="admin-editor-footer">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => setEditor(null)}
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? t("saving") : t("save")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {deleting && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !saving) setDeleting(null);
          }}
        >
          <DialogContent
            className="users-dialog sm:max-w-md"
            showCloseButton={false}
          >
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>
              {t("deleteDescription", { name: deleting.fullName })}
            </DialogDescription>
            {deleteError && (
              <p className="users-error" role="alert">
                {deleteError}
              </p>
            )}
            <div className="users-dialog-actions">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => setDeleting(null)}
              >
                {t("cancel")}
              </Button>
              <Button
                variant="destructive"
                disabled={saving}
                onClick={() => {
                  void remove();
                }}
              >
                {saving ? t("deleting") : t("delete")}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </ManagementPage>
  );
}
