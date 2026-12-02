import ActionButton from "@/components/admin/action-button";
import { useUiTranslations } from "@/i18n/ui";
import { FileInput } from "@/admin/tailadmin/components/ui/file-input";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { useEffect, useRef, useState } from "react";
import "./ProductImageManager.css";
const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
function createImageKey() {
  return `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
export default function ProductImageManager({
  initialImages = [],
  onChange,
  maxImages = MAX_IMAGES,
  disabled = false,
}) {
  const tUi = useUiTranslations();
  const inputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [thumbnailKey, setThumbnailKey] = useState(null);
  const [error, setError] = useState("");

  // Khởi tạo danh sách ảnh khi mở form hoặc chuyển sản phẩm.
  useEffect(() => {
    const mappedImages = initialImages.map((image) => ({
      key: `existing-${image.id}`,
      type: "existing",
      id: image.id,
      url: image.url,
      publicId: image.publicId ?? null,
      isThumbnail: Boolean(image.isThumbnail),
    }));
    setImages(mappedImages);
    const thumbnail = mappedImages.find((image) => image.isThumbnail);
    setThumbnailKey(thumbnail?.key ?? mappedImages[0]?.key ?? null);
    setError("");
  }, [initialImages]);

  // Thu hồi URL preview khi component bị hủy.
  useEffect(() => {
    return () => {
      images.forEach((image) => {
        if (image.type === "new" && image.url) {
          URL.revokeObjectURL(image.url);
        }
      });
    };
  }, []);

  // Gửi dữ liệu ảnh về ProductForm.
  useEffect(() => {
    if (!onChange) return;
    const thumbnail = images.find((image) => image.key === thumbnailKey);
    onChange({
      newFiles: images
        .filter((image) => image.type === "new")
        .map((image) => image.file),
      existingImages: images
        .filter((image) => image.type === "existing")
        .map(({ key, type, isThumbnail, ...image }) => image),
      thumbnail: thumbnail
        ? {
            type: thumbnail.type,
            key: thumbnail.key,
            id: thumbnail.id ?? null,
            file: thumbnail.file ?? null,
            publicId: thumbnail.publicId ?? null,
            url: thumbnail.url,
          }
        : null,
    });
  }, [images, thumbnailKey, onChange]);
  const handleSelectFiles = (event) => {
    const files = Array.from(event.target.files || []);
    setError("");
    const validImages = [];
    const availableSlots = maxImages - images.length;
    if (availableSlots <= 0) {
      setError(tUi("maxProductImages", { count: maxImages }));
      event.target.value = "";
      return;
    }
    for (const file of files) {
      if (images.length + validImages.length >= maxImages) {
        setError(tUi("maxProductImages", { count: maxImages }));
        break;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(tUi("unsupportedImageType", { name: file.name }));
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(tUi("imageTooLarge", { name: file.name }));
        continue;
      }
      validImages.push({
        key: createImageKey(),
        type: "new",
        file,
        url: URL.createObjectURL(file),
        publicId: null,
        isThumbnail: false,
      });
    }
    if (validImages.length > 0) {
      setImages((previous) => {
        const next = [...previous, ...validImages];
        if (!thumbnailKey && next.length > 0) {
          setThumbnailKey(next[0].key);
        }
        return next;
      });
    }
    event.target.value = "";
  };
  const handleRemoveImage = (key) => {
    if (disabled) return;
    const imageToRemove = images.find((image) => image.key === key);
    if (imageToRemove?.type === "new" && imageToRemove.url) {
      URL.revokeObjectURL(imageToRemove.url);
    }
    const next = images.filter((image) => image.key !== key);
    setImages(next);
    if (thumbnailKey === key) {
      setThumbnailKey(next[0]?.key ?? null);
    }
    setError("");
  };
  const handleSetThumbnail = (key) => {
    if (disabled) return;
    setThumbnailKey(key);
    setError("");
  };
  return (
    <section className="product-image-manager">
      <div className="pim-heading">
        <div>
          <h3>{tUi("productImages")}</h3>
          <p>
            {tUi("chooseACoverImageTheOtherImages")}</p>
        </div>

        <span className="pim-counter">
          {images.length}/{maxImages} {tUi("images")}</span>
      </div>

      <div className="pim-upload-area">
        <FileInput
          ref={inputRef}
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          disabled={disabled || images.length >= maxImages}
          onChange={handleSelectFiles}
        />

        <Button
          className="pim-upload-button"
          type="button"
          disabled={disabled || images.length >= maxImages}
          onClick={() => inputRef.current?.click()}
          variant="outline"
        >
          <span className="pim-upload-icon">＋</span>
          <strong>{tUi("addImages")}</strong>
          <span>{tUi("clickToSelectImages")}</span>
          <small>{tUi("jpgPngWebpUpTo5Mb")}</small>
        </Button>
      </div>

      {error && <div className="pim-error">{error}</div>}

      {images.length > 0 && (
        <div className="pim-image-grid">
          {images.map((image) => {
            const isThumbnail = image.key === thumbnailKey;
            return (
              <div
                key={image.key}
                className={`pim-image-card ${isThumbnail ? "is-thumbnail" : ""}`}
              >
                <div className="pim-image-preview">
                  <img src={image.url} alt={tUi("productImage")} />

                  {isThumbnail && (
                    <span className="pim-thumbnail-badge">{tUi("coverImage")}</span>
                  )}

                  <ActionButton action="delete" label={tUi("removeImage")} disabled={disabled} onClick={() => handleRemoveImage(image.key)} />
                </div>

                <div className="pim-image-footer">
                  {isThumbnail ? (
                    <span className="pim-thumbnail-label">★ {tUi("coverImage")}</span>
                  ) : (
                    <Button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSetThumbnail(image.key)}
                      variant="outline"
                    >
                      {tUi("setAsCover")}</Button>
                  )}

                  <span className="pim-image-type">
                    {image.type === "new" ? tUi("newImage") : tUi("uploaded")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {images.length === 0 && (
        <div className="pim-empty">{tUi("noImagesSelected")}</div>
      )}

      <div className="pim-note">
        <strong>{tUi("note")}</strong> {tUi("theCoverImageAppearsInProductListings")}</div>
    </section>
  );
}
