import ActionButton from "@/components/admin/action-button";
import { useUiTranslations } from "@/i18n/ui";
import { Checkbox } from "@/admin/tailadmin/components/ui/checkbox";
import SelectField from "@/components/admin/select-field";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/admin/tailadmin/components/ui/dialog";
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { useEffect, useState } from "react";
import categoryAttributeService from "../../services/categoryAttributeService";
import "./CategoryAttributeForm.css";
const EMPTY_FORM = {
  name: "",
  code: "",
  data_type: "text",
  unit: "",
  options: [],
  is_required: false,
  sort_order: 1,
};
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
function extractAttributes(response) {
  const data = unwrapResponse(response);
  const attributes = Array.isArray(data) ? data : data?.attributes ?? data?.items;
  return Array.isArray(attributes)
    ? attributes.filter(attribute => getAttributeId(attribute) != null)
    : [];
}
function getAttributeId(attribute) {
  return attribute?.id ?? attribute?.attributeId ?? attribute?.attribute_id;
}
function CategoryAttributeForm({ category, onClose }) {
  const tUi = useUiTranslations();
  const categoryId = category?.id;
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
  });
  const [optionsText, setOptionsText] = useState("");
  const [error, setError] = useState("");

  // ================= LOAD ATTRIBUTES =================

  const loadAttributes = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await categoryAttributeService.getAll(categoryId);
      setAttributes(extractAttributes(response));
    } catch (err) {
      setError(err.message || tUi("unableToLoadCategoryAttributes"));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (categoryId) {
      loadAttributes();
    }
  }, [categoryId]);

  // ================= EDITOR =================

  const openCreate = () => {
    setEditingAttribute(null);
    setForm({
      ...EMPTY_FORM,
      sort_order: attributes.length + 1,
    });
    setOptionsText("");
    setError("");
    setShowEditor(true);
  };
  const openEdit = (attribute) => {
    setEditingAttribute(attribute);
    const options = Array.isArray(attribute.options) ? attribute.options : [];
    setForm({
      name: attribute.name || "",
      code: attribute.code || "",
      data_type: attribute.data_type || "text",
      unit: attribute.unit || "",
      options,
      is_required: Boolean(attribute.is_required),
      sort_order: Number(attribute.sort_order) || 1,
    });
    setOptionsText(options.join("\n"));
    setError("");
    setShowEditor(true);
  };
  const closeEditor = () => {
    if (saving) return;
    setShowEditor(false);
    setEditingAttribute(null);
    setForm({
      ...EMPTY_FORM,
    });
    setOptionsText("");
    setError("");
  };

  // ================= CHANGE =================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleNameChange = (event) => {
    const value = event.target.value;
    setForm((prev) => ({
      ...prev,
      name: value,
      ...(!editingAttribute
        ? {
            code: value
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase()
              .replace(/đ/g, "d")
              .replace(/[^a-z0-9]+/g, "_")
              .replace(/^_|_$/g, ""),
          }
        : {}),
    }));
  };

  // ================= SAVE =================

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError(tUi("enterAnAttributeName"));
      return;
    }
    if (!form.code.trim()) {
      setError(tUi("enterAnAttributeCode"));
      return;
    }
    const options = optionsText
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
    if (form.data_type === "select" && options.length === 0) {
      setError(tUi("enterAtLeastOneOption"));
      return;
    }
    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      data_type: form.data_type,
      unit: form.unit.trim() || null,
      options: form.data_type === "select" ? options : [],
      is_required: Boolean(form.is_required),
      sort_order: Number(form.sort_order) || 1,
    };
    try {
      setSaving(true);
      setError("");
      if (editingAttribute) {
        const id = getAttributeId(editingAttribute);
        if (!id) {
          throw new Error(tUi("attributeIdNotFound"));
        }
        await categoryAttributeService.update(id, payload);
      } else {
        await categoryAttributeService.create(categoryId, payload);
      }
      closeEditor();
      await loadAttributes();
    } catch (err) {
      setError(err.message || tUi("unableToSaveTheAttribute"));
    } finally {
      setSaving(false);
    }
  };

  // ================= DELETE =================

  const handleDelete = async (attribute) => {
    const confirmed = window.confirm(
      tUi("confirmDeleteAttribute", { name: attribute.name }),
    );
    if (!confirmed) return;
    try {
      setError("");
      const id = getAttributeId(attribute);
      if (!id) {
        throw new Error(tUi("attributeIdNotFound"));
      }
      await categoryAttributeService.delete(id);
      await loadAttributes();
    } catch (err) {
      setError(err.message || tUi("unableToDeleteTheAttribute"));
    }
  };
  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        className="admin-editor-dialog sm:max-w-2xl"
        showCloseButton={false}
      >
        {!showEditor && <div className="ca-header admin-editor-header">
          <div>
            <DialogTitle>{tUi("categoryAttributes")}</DialogTitle>

            <p>
              {tUi("configureAttributesForThisCategory")}{" "}<strong>{category?.name}</strong>
            </p>
          </div>

          <Button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label={tUi("close")}
            variant="outline"
          >
            ×
          </Button>
        </div>}

        {!showEditor ? (
          <>
            <div className="admin-editor-body">
              <div className="ca-toolbar">
                <div>
                  <strong>{tUi("attributes")}</strong>
                  <span>{attributes.length} {tUi("attributes2")}</span>
                </div>

                <Button type="button" onClick={openCreate} variant="default">
                  {tUi("addAttribute")}</Button>
              </div>

              {error && <div className="ca-error">{error}</div>}

              <div className="ca-list">
                {loading ? (
                  <div className="ca-empty">{tUi("loadingAttributes")}</div>
                ) : attributes.length === 0 ? (
                  <div className="ca-empty">

                    <strong>{tUi("noAttributesYet")}</strong>
                    <p>{tUi("addAnAttributeToDefineInformationFor")}</p>
                  </div>
                ) : (
                  attributes.map((attribute) => (
                    <div className="ca-item" key={getAttributeId(attribute)}>
                      <div className="ca-item-info">
                        <strong>{attribute.name}</strong>

                        <span>{attribute.code}</span>

                        <div className="ca-item-meta">
                          <span>{attribute.data_type}</span>

                          {attribute.unit && (
                            <span>{tUi("unit")}{" "}{attribute.unit}</span>
                          )}

                          {attribute.is_required && (
                            <span className="ca-required">{tUi("required")}</span>
                          )}
                        </div>

                        {Array.isArray(attribute.options) &&
                          attribute.options.length > 0 && (
                            <div className="ca-options">
                              {attribute.options.map((option, index) => (
                                <span key={index}>{option}</span>
                              ))}
                            </div>
                          )}
                      </div>

                      <div className="admin-row-actions">
                        <ActionButton action="edit" label={tUi("edit")} onClick={() => openEdit(attribute)} />
                        <ActionButton action="delete" label={tUi("delete")} onClick={() => handleDelete(attribute)} />
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
            <div className="admin-editor-footer">
              <Button type="button" onClick={onClose} variant="outline">
                {tUi("close")}</Button>
            </div>
          </>
        ) : (
          <form className="admin-editor-layout" onSubmit={handleSubmit}>
            <div className="admin-editor-header">
              <DialogTitle>
                {editingAttribute
                  ? tUi("editAttribute")
                  : tUi("addNewAttribute")}
              </DialogTitle>
            </div>

            <div className="admin-editor-body">
              <div className="ca-form-grid">
                <div className="ca-field">
                  <label>{tUi("attributeName")}</label>
                  <Input
                    value={form.name}
                    onChange={handleNameChange}
                    placeholder={tUi("exampleMaterial")}
                    required
                  />
                </div>

                <div className="ca-field">
                  <label>{tUi("attributeCode")}</label>
                  <Input
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    placeholder="material"
                    required
                  />
                </div>

                <div className="ca-field">
                  <label>{tUi("dataType")}</label>
                  <SelectField
                    name="data_type"
                    value={form.data_type}
                    onChange={handleChange}
                  >
                    <option value="text">{tUi("text")}</option>
                    <option value="number">{tUi("number")}</option>
                    <option value="select">{tUi("optionsList")}</option>
                    <option value="boolean">{tUi("yesNo")}</option>
                  </SelectField>
                </div>

                <div className="ca-field">
                  <label>{tUi("unit2")}</label>
                  <Input
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    placeholder={tUi("exampleCmKg")}
                  />
                </div>

                {form.data_type === "select" && (
                  <div className="ca-field ca-full">
                    <label>{tUi("options")}</label>

                    <Textarea
                      value={optionsText}
                      onChange={(event) => setOptionsText(event.target.value)}
                      placeholder={tUi("solidWoodEngineeredWoodMetal")}
                      rows={5}
                    />

                    <small>{tUi("enterOneOptionPerLine")}</small>
                  </div>
                )}

                <div className="ca-field">
                  <label>{tUi("displayOrder")}</label>
                  <Input
                    type="number"
                    name="sort_order"
                    min="1"
                    value={form.sort_order}
                    onChange={handleChange}
                  />
                </div>

                <div className="ca-field ca-checkbox-field">
                  <label>
                    <Checkbox
                      name="is_required"
                      checked={form.is_required}
                      onCheckedChange={(checked) =>
                        setForm(previous => ({ ...previous, is_required: checked }))
                      }
                    />
                    {tUi("requiredAttribute")}</label>
                </div>
              </div>

              {error && <div className="ca-error">{error}</div>}
            </div>

            <div className="admin-editor-footer">
              <Button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                variant="outline"
              >
                {tUi("cancel")}</Button>

              <Button type="submit" disabled={saving} variant="default">
                {saving
                  ? tUi("saving")
                  : editingAttribute
                    ? tUi("saveChanges")
                    : tUi("createAttribute")}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export default CategoryAttributeForm;
