import { translateUi, useUiTranslations } from "@/i18n/ui";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import { Checkbox } from "@/admin/tailadmin/components/ui/checkbox";
import SelectField from "@/components/admin/select-field";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { useEffect, useMemo, useState } from "react";
import { productService } from "../../../../services/productService";
function unwrapResponse(response) {
  let data = response;
  for (let i = 0; i < 5; i++) {
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      data.data !== undefined
    ) {
      data = data.data;
    } else {
      break;
    }
  }
  return data;
}
export default function ProductAttributeFields({
  categoryId,
  product,
  values = [],
  onChange,
  disabled = false,
}) {
  const tUi = useUiTranslations();
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Lấy specifications từ response chi tiết sản phẩm.
  const productSpecifications = useMemo(() => {
    if (!product) return [];
    return (
      product.specifications ??
      product.data?.specifications ??
      product.product?.specifications ??
      product.data?.product?.specifications ??
      []
    );
  }, [product]);

  // Lấy danh sách thuộc tính của danh mục.
  useEffect(() => {
    if (!categoryId) {
      setAttributes([]);
      return;
    }
    let active = true;
    const fetchAttributes = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await productService.getCategoryAttributes(categoryId);
        const data = unwrapResponse(response);
        const list = Array.isArray(data) ? data : (data?.attributes ?? []);
        if (active) {
          setAttributes(list);
        }
      } catch (err) {
        if (!active) return;
        setAttributes([]);
        setError(err.message || translateUi("unableToLoadCategorySpecifications"));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAttributes();
    return () => {
      active = false;
    };
  }, [categoryId]);

  // Ghép thông số sản phẩm với danh sách thuộc tính danh mục.
  useEffect(() => {
    if (!categoryId || attributes.length === 0) return;
    if (!productSpecifications.length) return;
    const normalized = productSpecifications
      .map((item) => ({
        attribute_id: Number(item.attributeId ?? item.attribute_id),
        value: String(item.value ?? ""),
      }))
      .filter((item) => item.attribute_id > 0);
    console.log("Product:", product);
    console.log("Product specifications:", productSpecifications);
    console.log("Normalized specifications:", normalized);

    // Chỉ khởi tạo nếu ProductForm chưa có dữ liệu.
    if (values.length === 0) {
      onChange(normalized);
    }
  }, [
    categoryId,
    attributes,
    productSpecifications,
    product,
    values.length,
    onChange,
  ]);

  // Tạo bản đồ giá trị theo attribute_id.
  const valueMap = useMemo(() => {
    const map = new Map();
    values.forEach((item) => {
      map.set(
        Number(item.attribute_id ?? item.attributeId),
        String(item.value ?? ""),
      );
    });
    return map;
  }, [values]);
  const handleValueChange = (attributeId, value) => {
    const id = Number(attributeId);
    const next = values.filter(
      (item) => Number(item.attribute_id ?? item.attributeId) !== id,
    );
    next.push({
      attribute_id: id,
      value: String(value),
    });
    onChange(next);
  };
  if (!categoryId) {
    return (
      <section className="product-form-section">
        <div className="product-section-heading">
          <h3>{tUi("specifications")}</h3>
          <p>{tUi("selectACategoryToSeeItsSpecifications")}</p>
        </div>
      </section>
    );
  }
  return (
    <section className="product-form-section">
      <div className="product-section-heading">
        <h3>{tUi("specifications")}</h3>
        <p>{tUi("specificationsDependOnTheProductCategory")}</p>
      </div>

      {loading && <p>{tUi("loadingSpecifications")}</p>}

      {error && <div className="product-field-error">{error}</div>}

      {!loading && !error && attributes.length === 0 && (
        <p>{tUi("thisCategoryHasNoSpecificationsYet")}</p>
      )}

      {!loading && !error && attributes.length > 0 && (
        <div className="product-attribute-grid">
          {attributes.map((attribute) => {
            const id = Number(attribute.id);
            const value = valueMap.get(id) ?? "";
            const fieldName = `attribute-${id}`;
            const dataType = attribute.dataType ?? attribute.data_type;
            const required = attribute.isRequired ?? attribute.is_required;
            const options = Array.isArray(attribute.options)
              ? attribute.options
              : [];
            return (
              <div className="product-field" key={id}>
                <FieldLabel htmlFor={fieldName}>
                  {attribute.name}
                  {required && <span> *</span>}
                  {attribute.unit ? ` (${attribute.unit})` : ""}
                </FieldLabel>

                {dataType === "select" ? (
                  <SelectField
                    id={fieldName}
                    value={value}
                    disabled={disabled}
                    onChange={(event) =>
                      handleValueChange(id, event.target.value)
                    }
                  >
                    <option value="">
                      {tUi("select")}{" "}{attribute.name.toLowerCase()} --
                    </option>

                    {options.map((option, index) => (
                      <option key={index} value={option}>
                        {option}
                      </option>
                    ))}
                  </SelectField>
                ) : dataType === "boolean" ? (
                  <FieldLabel>
                    <Checkbox
                      checked={value === "true" || value === "1"}
                      disabled={disabled}
                      onCheckedChange={(checked) =>
                        ((event) =>
                          handleValueChange(
                            id,
                            event.target.checked ? "1" : "0",
                          ))({
                          target: {
                            checked,
                          },
                        })
                      }
                    />
                    {tUi("yes")}</FieldLabel>
                ) : (
                  <Input
                    id={fieldName}
                    type={dataType === "number" ? "number" : "text"}
                    value={value}
                    disabled={disabled}
                    onChange={(event) =>
                      handleValueChange(id, event.target.value)
                    }
                    placeholder={tUi("enterAttribute", { name: attribute.name.toLowerCase() })}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
