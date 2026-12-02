import ActionButton from "@/components/admin/action-button";
import LinkButton from "@/components/admin/link-button";
import { ROUTES } from "@/routes/paths";
import { useUiTranslations } from "@/i18n/ui";
import { useCallback, useEffect, useState } from "react";
import { Card } from "@/admin/tailadmin/components/ui/card";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";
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
import { ChatIcon } from "@/admin/tailadmin/icons";
import MetricCard from "@/admin/tailadmin/pages/main/dashboard/ecommerce/components/metrics/metric-card";
import ManagementPage from "@/components/admin/management-page";
import CellText from "@/components/admin/cell-text";
import SearchField from "@/components/admin/search-field";
import SelectField from "@/components/admin/select-field";
import faqService, {
  FAQ_CATEGORIES,
  FAQ_CATEGORY_MAP,
} from "../../../services/faqService";
import "./FaqManagement.css";

const EMPTY_FORM = {
  category: "product",
  question: "",
  answer: "",
  sort_order: 0,
  status: "active",
};

export default function FaqManagement() {
  const tUi = useUiTranslations();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadFaqs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await faqService.getAdminAll({
        category: categoryFilter,
        status: statusFilter,
        search: debouncedSearch,
      });
      const list = response?.data?.faqs ?? response?.faqs ?? [];
      setFaqs(Array.isArray(list) ? [...list].sort((a, b) => Number(Boolean(a.answer)) - Number(Boolean(b.answer))) : []);
    } catch (err) {
      setError(err?.message || tUi("unableToLoadQuestions"));
      setFaqs([]);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, debouncedSearch, tUi]);

  useEffect(() => {
    void loadFaqs();
  }, [loadFaqs]);

  const totalCount = faqs.length;
  const activeCount = faqs.filter((item) => item.status === "active").length;
  const inactiveCount = totalCount - activeCount;

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: faqs.length + 1 });
    setFormError("");
    setShowModal(true);
  };

  const openEdit = (faq) => {
    setEditingId(faq.id);
    setForm({
      category: faq.category || "product",
      question: faq.question || "",
      answer: faq.answer || "",
      sort_order: Number(faq.sortOrder ?? faq.sort_order ?? 0),
      status: faq.status || "active",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingId(null);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        category: form.category,
        question: form.question.trim(),
        answer: form.answer.trim(),
        sort_order: Number(form.sort_order) || 0,
        status: form.status,
      };
      if (editingId) {
        await faqService.update(editingId, payload);
        setNotice(tUi("questionUpdated"));
      } else {
        await faqService.create(payload);
        setNotice(tUi("questionAdded"));
      }
      setShowModal(false);
      setEditingId(null);
      await loadFaqs();
    } catch (err) {
      setFormError(err?.message || tUi("unableToSaveTheQuestion"));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (faq) => {
    const nextStatus = faq.status === "active" ? "inactive" : "active";
    try {
      await faqService.update(faq.id, { status: nextStatus });
      setNotice(
        nextStatus === "active"
          ? tUi("questionIsNowVisible")
          : tUi("questionIsNowHidden")
      );
      await loadFaqs();
    } catch (err) {
      setError(err?.message || tUi("unableToUpdateTheStatus"));
    }
  };

  const handleDelete = async (faq) => {
    if (!window.confirm(tUi("confirmDeleteQuestion", { question: faq.question }))) {
      return;
    }
    try {
      await faqService.delete(faq.id);
      setNotice(tUi("questionDeleted"));
      await loadFaqs();
    } catch (err) {
      setError(err?.message || tUi("unableToDeleteTheQuestion"));
    }
  };

  return (
    <ManagementPage
      className="faq-management"
      title={tUi("faqManagement")}
      description={tUi("addEditOrganizeAndPublishFrequentlyAsked")}
      actions={
        <>
          <LinkButton to={ROUTES.ADMIN_CONTACT} variant="outline">{tUi("faqContactInbox")}</LinkButton>
          <Button onClick={openCreate} variant="default">{tUi("addQuestion")}</Button>
        </>
      }
      statistics={
        <>
          <MetricCard
            icon={<ChatIcon />}
            title={tUi("totalQuestions")}
            value={loading ? "—" : totalCount}
          />
          <MetricCard
            icon={<ChatIcon />}
            title={tUi("showing2")}
            value={loading ? "—" : activeCount}
          />
          <MetricCard
            icon={<ChatIcon />}
            title={tUi("hidden")}
            value={loading ? "—" : inactiveCount}
          />
        </>
      }
    >
      {notice && (
        <div className="faq-mgmt-notice" role="status">
          <span>{notice}</span>
          <Button variant="ghost" onClick={() => setNotice("")}>×</Button>
        </div>
      )}

      <Card>
        <div className="admin-toolbar admin-toolbar--faqs">
          <SearchField
            label={tUi("search")}
            placeholder={tUi("searchQuestionsOrAnswers")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <SelectField
            label={tUi("topic")}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">{tUi("allTopics")}</option>
            {FAQ_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {tUi(c.label)}
              </option>
            ))}
          </SelectField>

          <SelectField
            label={tUi("status")}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">{tUi("allStatuses")}</option>
            <option value="active">{tUi("showing2")}</option>
            <option value="inactive">{tUi("hidden")}</option>
          </SelectField>

          <Button type="button" variant="outline" onClick={loadFaqs} disabled={loading}>
            {tUi("refresh2")}</Button>
        </div>

        {error && (
          <div className="faq-mgmt-error" role="alert">
            <span>{error}</span>
            <Button variant="outline" onClick={loadFaqs}>{tUi("tryAgain")}</Button>
          </div>
        )}

        <div className="faq-table-wrapper">
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell isHeader>{tUi("questionAnswer")}</TableCell>
                <TableCell isHeader>{tUi("topic")}</TableCell>
                <TableCell isHeader>{tUi("order")}</TableCell>
                <TableCell isHeader>{tUi("status")}</TableCell>
                <TableCell isHeader>{tUi("actions")}</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="faq-mgmt-empty">{tUi("loadingData")}</div>
                  </TableCell>
                </TableRow>
              ) : faqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <div className="faq-mgmt-empty">{tUi("noMatchingQuestions2")}</div>
                  </TableCell>
                </TableRow>
              ) : (
                faqs.map((faq) => (
                  <TableRow key={faq.id}>
                    <TableCell>
                      <strong>
                        <CellText>{faq.question}</CellText>
                      </strong>
                      <span className="faq-mgmt-answer">
                        <CellText>{faq.answer}</CellText>
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="faq-mgmt-cat">
                        {FAQ_CATEGORY_MAP[faq.category] ? tUi(FAQ_CATEGORY_MAP[faq.category]) : faq.category}
                      </span>
                    </TableCell>
                    <TableCell>{faq.sortOrder ?? 0}</TableCell>
                    <TableCell>
                      <span
                        className={`faq-mgmt-status faq-mgmt-status--${faq.status}`}
                      >
                        {!faq.answer ? tUi("faqAwaitingAnswer") : faq.status === "active" ? tUi("showing2") : tUi("hidden")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="admin-row-actions">
                        <ActionButton action="edit" label={tUi(faq.answer ? "edit2" : "faqAnswerQuestion")} onClick={() => openEdit(faq)} />
                        {faq.answer && <ActionButton
                          action={faq.status === "active" ? "hide" : "show"}
                          label={faq.status === "active" ? tUi("hide") : tUi("show")}
                          onClick={() => handleToggleStatus(faq)}
                        />}
                        <ActionButton action="delete" label={tUi("delete")} onClick={() => handleDelete(faq)} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {showModal && (
        <Dialog open onOpenChange={(open) => !open && closeModal()}>
          <DialogContent
            className="faq-mgmt-dialog max-h-[90svh] overflow-y-auto sm:max-w-xl"
            showCloseButton={false}
          >
            <DialogTitle>
              {editingId ? tUi("editQuestion") : tUi("addNewQuestion")}
            </DialogTitle>
            <DialogDescription>
              {tUi("enterAQuestionAndAnswerThenSelect")}</DialogDescription>

            <form className="faq-mgmt-form" onSubmit={handleSubmit}>
              <div className="faq-mgmt-form-row">
                <SelectField
                  label={tUi("topic2")}
                  value={form.category}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value }))
                  }
                >
                  {FAQ_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {tUi(c.label)}
                    </option>
                  ))}
                </SelectField>

                <SelectField
                  label={tUi("status")}
                  value={form.status}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="active">{tUi("showing2")}</option>
                  <option value="inactive">{tUi("hidden")}</option>
                </SelectField>
              </div>

              <div className="admin-filter-field">
                <FieldLabel htmlFor="faq-question">{tUi("question")}</FieldLabel>
                <Input
                  id="faq-question"
                  required
                  maxLength={500}
                  disabled={saving}
                  value={form.question}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, question: e.target.value }))
                  }
                  placeholder={tUi("exampleHowLongIsTheProductWarranty")}
                />
              </div>

              <div className="admin-filter-field">
                <FieldLabel htmlFor="faq-answer">{tUi("answer")}</FieldLabel>
                <Textarea
                  id="faq-answer"
                  required
                  rows={5}
                  maxLength={5000}
                  disabled={saving}
                  value={form.answer}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, answer: e.target.value }))
                  }
                  placeholder={tUi("enterADetailedAnswer")}
                />
              </div>

              <div className="admin-filter-field">
                <FieldLabel htmlFor="faq-sort">{tUi("displayOrder")}</FieldLabel>
                <Input
                  id="faq-sort"
                  type="number"
                  min={0}
                  disabled={saving}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sort_order: e.target.value }))
                  }
                />
              </div>

              {formError && (
                <div className="faq-mgmt-error" role="alert">
                  {formError}
                </div>
              )}

              <div className="faq-mgmt-dialog-actions">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={closeModal}
                >
                  {tUi("cancel")}</Button>
                <Button type="submit" disabled={saving}>
                  {saving ? tUi("saving") : editingId ? tUi("saveChanges") : tUi("createQuestion")}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </ManagementPage>
  );
}
