import { useUiTranslations } from "@/i18n/ui";
import { DialogDescription, DialogTitle } from "@/admin/tailadmin/components/ui/dialog";
import { FieldLabel } from "@/admin/tailadmin/components/ui/field";
import SelectField from "@/components/admin/select-field";
import { Textarea } from "@/admin/tailadmin/components/ui/textarea";
import { Input } from "@/admin/tailadmin/components/ui/input";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { useCallback, useEffect, useMemo, useState } from "react";
import ProductImageManager from "./ProductImageManager";
import ProductAttributeFields from "./ProductAttributeFields";
import "./ProductForm.css";
const EMPTY_FORM = {
  name: "",
  sku: "",
  categoryId: "",
  price: "",
  stockQuantity: 0,
  shortDescription: "",
  description: "",
  status: "DRAFT",
};
function getInitialForm(product) {
  if (!product)
    return {
      ...EMPTY_FORM,
    };
  return {
    name: product.name ?? "",
    sku: product.sku ?? "",
    categoryId: product.categoryId ?? product.category_id ?? "",
    price: product.price ?? "",
    stockQuantity: product.stockQuantity ?? product.stock_quantity ?? 0,
    shortDescription:
      product.shortDescription ?? product.short_description ?? "",
    description: product.description ?? "",
    status: (product.status ?? "DRAFT").toUpperCase(),
  };
}
function getInitialImages(product) {
  if (!product) return [];
  const images = [];
  const thumbnailUrl =
    product.thumbnailImage ??
    product.thumbnail_image ??
    product.thumbnail_url ??
    null;
  if (thumbnailUrl) {
    images.push({
      id: "thumbnail",
      url: thumbnailUrl,
      publicId:
        product.thumbnailPublicId ?? product.thumbnail_public_id ?? null,
      isThumbnail: true,
    });
  }
  const detailImages = Array.isArray(product.images) ? product.images : [];
  detailImages.filter(Boolean).forEach((image) => {
    images.push({
      id: image.id,
      url: image.imagePath ?? image.image_path ?? image.url,
      publicId:
        image.cloudinaryPublicId ??
        image.cloudinary_public_id ??
        image.publicId ??
        null,
      isThumbnail: false,
    });
  });
  return images.filter((image) => image.url);
}
function getInitialSpecifications(product) {
  const specifications =
    product?.specifications ??
    product?.data?.specifications ??
    product?.product?.specifications ??
    product?.data?.product?.specifications ??
    [];
  if (!Array.isArray(specifications)) return [];
  return specifications
    .filter(Boolean)
    .map((item) => ({
      attribute_id: Number(item.attributeId ?? item.attribute_id),
      value: String(item.value ?? ""),
    }))
    .filter((item) => item.attribute_id > 0);
}
export default function ProductForm({
  product = null,
  categories = [],
  onSubmit,
  onCancel,
  loading = false,
  submitError,
}) {
  const tUi = useUiTranslations();
  const isEditing = Boolean(product);
  const [form, setForm] = useState(() => getInitialForm(product));
  const [imageData, setImageData] = useState({
    newFiles: [],
    existingImages: [],
    thumbnail: null,
  });
  const [errors, setErrors] = useState({});
  const [specifications, setSpecifications] = useState(() =>
    getInitialSpecifications(product),
  );
  const initialImages = useMemo(() => getInitialImages(product), [product]);
  useEffect(() => {
    setForm(getInitialForm(product));
    setSpecifications(getInitialSpecifications(product));
    setErrors({});
    setImageData({
      newFiles: [],
      existingImages: [],
      thumbnail: null,
    });
  }, [product]);
  const handleImageChange = useCallback((data) => {
    setImageData(data);
  }, []);
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };
  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = tUi("enterAProductName");
    }
    if (!form.categoryId) {
      nextErrors.categoryId = tUi("selectACategory");
    }
    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      nextErrors.price = tUi("invalidProductPrice");
    }
    if (
      form.stockQuantity === "" ||
      !Number.isInteger(Number(form.stockQuantity)) ||
      Number(form.stockQuantity) < 0
    ) {
      nextErrors.stockQuantity = tUi("invalidStockQuantity");
    }
    const totalImages =
      imageData.newFiles.length + imageData.existingImages.length;
    if (totalImages === 0) {
      nextErrors.images = tUi("selectAtLeastOneImage");
    } else if (!imageData.thumbnail) {
      nextErrors.images = tUi("selectACoverImage");
    }
    if (!isEditing && imageData.thumbnail?.type !== "new") {
      nextErrors.images = tUi("uploadACoverImageForTheNew");
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || !validate()) return;
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      stockQuantity: Number(form.stockQuantity),
      newFiles: imageData.newFiles,
      existingImages: imageData.existingImages,
      thumbnail: imageData.thumbnail,
      specifications,
    };
    await onSubmit?.(payload);
  };
  const statusLabel = {
    DRAFT: tUi("draft"),
    PUBLISHED: tUi("onSale"),
    INACTIVE: tUi("offSale"),
  };
  return (
    <form className="product-form admin-editor-layout" onSubmit={handleSubmit}>
      <div className="product-form-heading admin-editor-header">
        <div>
          <DialogTitle>{isEditing ? tUi("editProduct") : tUi("addProduct")}</DialogTitle>

          <DialogDescription>
            {isEditing
              ? tUi("updateProductDetailsAndImages")
              : tUi("enterTheDetailsForTheNewProduct")}
          </DialogDescription>
        </div>

        <span
          className={`product-status-preview status-${form.status.toLowerCase()}`}
        >
          {statusLabel[form.status] ?? tUi("draft")}
        </span>
      </div>

      <div className="admin-editor-body">
        <div className="product-form-main">
          <section className="product-form-section">
            <div className="product-section-heading">
              <h3>{tUi("basicInformation")}</h3>
              <p>{tUi("productIdentificationOnTheWebsite")}</p>
            </div>

            <div className="product-field">
              <FieldLabel htmlFor="product-name">
                {tUi("productName")}{" "}<span>*</span>
              </FieldLabel>

              <Input
                id="product-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder={tUi("enterProductName")}
                disabled={loading}
              />

              {errors.name && (
                <small className="product-field-error">{errors.name}</small>
              )}
            </div>

            <div className="product-form-row">
              <div className="product-field">
                <FieldLabel htmlFor="product-sku">SKU</FieldLabel>

                <Input
                  id="product-sku"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder={tUi("exampleSp001")}
                  disabled={loading}
                />
              </div>

              <div className="product-field">
                <FieldLabel htmlFor="product-category">
                  {tUi("category")}{" "}<span>*</span>
                </FieldLabel>

                <SelectField
                  id="product-category"
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="">{tUi("selectACategory2")}</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </SelectField>

                {errors.categoryId && (
                  <small className="product-field-error">
                    {errors.categoryId}
                  </small>
                )}
              </div>
            </div>
            <div className="product-field">
              <FieldLabel htmlFor="product-status">{tUi("status")}</FieldLabel>

              <SelectField
                id="product-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={loading}
              >
                <option value="DRAFT">{tUi("draft")}</option>
                <option value="PUBLISHED">{tUi("onSale")}</option>
                <option value="INACTIVE">{tUi("offSale")}</option>
              </SelectField>
            </div>
          </section>

          <section className="product-form-section">
            <div className="product-section-heading">
              <h3>{tUi("pricingAndInventory")}</h3>
              <p>{tUi("setThePriceAndAvailableStock")}</p>
            </div>

            <div className="product-form-row">
              <div className="product-field">
                <FieldLabel htmlFor="product-price">
                  {tUi("priceVnd")}{" "}<span>*</span>
                </FieldLabel>

                <Input
                  id="product-price"
                  type="number"
                  name="price"
                  min="0"
                  step="1000"
                  value={form.price}
                  onChange={handleChange}
                  placeholder={tUi("example12500000")}
                  disabled={loading}
                />

                {errors.price && (
                  <small className="product-field-error">{errors.price}</small>
                )}
              </div>

              <div className="product-field">
                <FieldLabel htmlFor="product-stock">
                  {tUi("stockQuantity")}{" "}<span>*</span>
                </FieldLabel>

                <Input
                  id="product-stock"
                  type="number"
                  name="stockQuantity"
                  min="0"
                  step="1"
                  value={form.stockQuantity}
                  onChange={handleChange}
                  placeholder="0"
                  disabled={loading}
                />

                {errors.stockQuantity && (
                  <small className="product-field-error">
                    {errors.stockQuantity}
                  </small>
                )}
              </div>
            </div>
          </section>

          <section className="product-form-section">
            <div className="product-section-heading">
              <h3>{tUi("productDescription")}</h3>
              <p>{tUi("provideInformationThatHelpsCustomersUnderstandThe")}</p>
            </div>

            <div className="product-field">
              <FieldLabel htmlFor="product-short-description">
                {tUi("shortDescription")}</FieldLabel>

              <Textarea
                id="product-short-description"
                name="shortDescription"
                rows="3"
                value={form.shortDescription}
                onChange={handleChange}
                placeholder={tUi("enterAShortDescription")}
                disabled={loading}
              />
            </div>

            <div className="product-field">
              <FieldLabel htmlFor="product-description">
                {tUi("fullDescription")}</FieldLabel>

              <Textarea
                id="product-description"
                name="description"
                rows="7"
                value={form.description}
                onChange={handleChange}
                placeholder={tUi("enterADetailedProductDescription")}
                disabled={loading}
              />
            </div>
          </section>

          <ProductAttributeFields
            categoryId={form.categoryId}
            product={product}
            values={specifications}
            onChange={setSpecifications}
            disabled={loading}
          />

          <section className="product-form-section">
            <ProductImageManager
              initialImages={initialImages}
              onChange={handleImageChange}
              maxImages={10}
              disabled={loading}
            />

            {errors.images && (
              <small className="product-field-error">{errors.images}</small>
            )}
          </section>
        </div>
      </div>
      <div className="admin-editor-footer">
        {submitError && <p className="w-full text-red-600 dark:text-red-400" role="alert">{submitError}</p>}
        <Button
          type="button"
          onClick={onCancel}
          disabled={loading}
          variant="outline"
        >
          {tUi("cancel")}</Button>

        <Button type="submit" disabled={loading} variant="default">
          {loading
            ? tUi("processing2")
            : isEditing
              ? tUi("saveChanges")
              : tUi("createProduct")}
        </Button>
      </div>
    </form>
  );
}
