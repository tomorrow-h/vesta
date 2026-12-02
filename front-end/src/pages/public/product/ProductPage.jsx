import { useUiTranslations, translateUi } from "@/i18n/ui";
import { env } from "@/config/env";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { productService } from "../../../services/productService";
import { categoryService } from "../../../services/categoryService";
import { useCart } from "../../../contexts/CartContext";

import ProductCard from "../../../components/product/ProductCard";
import ProductFilters from "../../../components/product/ProductFilters";
import ProductToolbar from "../../../components/product/ProductToolbar";
import ProductPagination from "../../../components/product/ProductPagination";
import ProductEmpty from "../../../components/product/ProductEmpty";

import "./ProductPage.css";

const PAGE_SIZE = 12;
const BACKEND_URL = env.backendBaseUrl;

/* ============================
   EXTRACT API DATA
============================ */

function extractProducts(response) {
  const candidates = [
    response?.data?.products,
    response?.data?.items,
    response?.data?.data?.products,
    response?.data?.data?.items,
    response?.data?.data,
    response?.products,
    response?.items,
    response?.data,
    response,
  ];

  return candidates.find(Array.isArray) || [];
}

function extractCategories(response) {
  const candidates = [
    response?.data?.categories,
    response?.data?.items,
    response?.data?.data?.categories,
    response?.data?.data?.items,
    response?.data?.data,
    response?.categories,
    response?.items,
    response?.data,
    response,
  ];

  return candidates.find(Array.isArray) || [];
}

/* ============================
   IMAGE URL
============================ */

function resolveImageUrl(image) {
  if (!image) return "";

  if (typeof image === "object") {
    image =
      image.url ||
      image.path ||
      image.imageUrl ||
      image.image_url ||
      image.image ||
      "";
  }

  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  const imagePath = image.trim();

  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }

  return `${BACKEND_URL}/${imagePath.replace(/^\/+/, "")}`;
}

/* ============================
   NORMALIZE CATEGORY
============================ */

function normalizeCategory(item) {
  const id = item.id ?? item.categoryId ?? item.category_id;

  const name = item.name ?? item.categoryName ?? item.category_name ?? "";

  return {
    id: id === undefined || id === null ? "" : String(id),
    name,
    slug: item.slug || "",
  };
}

/* ============================
   NORMALIZE PRODUCT
============================ */

function normalizeProduct(item) {
  const categoryObject =
    item.category && typeof item.category === "object" ? item.category : {};

  const categoryId =
    item.categoryId ??
    item.category_id ??
    categoryObject.id ??
    categoryObject.categoryId ??
    categoryObject.category_id ??
    "";

  const categoryName =
    item.categoryName ??
    item.category_name ??
    categoryObject.name ??
    categoryObject.categoryName ??
    categoryObject.category_name ??
    (typeof item.category === "string" ? item.category : "");

  const image =
    item.thumbnailImage ||
    item.thumbnail_image ||
    item.thumbnail ||
    item.thumbnail_url ||
    item.image ||
    item.imageUrl ||
    item.image_url ||
    item.images?.[0] ||
    "";

  return {
    ...item,

    id: item.id ?? item.productId ?? item.product_id,

    name:
      item.name ||
      item.title ||
      item.productName ||
      item.product_name ||
      translateUi("unnamedProduct"),

    code: item.sku || item.code || item.id,

    price: Number(item.price || 0),

    originalPrice: Number(
      item.originalPrice ||
        item.original_price ||
        item.compareAtPrice ||
        item.compare_at_price ||
        0,
    ),

    image: resolveImageUrl(image),

    // Chưa có tên thì sẽ bổ sung từ API categories ở bên dưới.
    category: categoryName || "",

    categoryId:
      categoryId === "" || categoryId === null ? "" : String(categoryId),

    stock: Number(item.stockQuantity ?? item.stock_quantity ?? item.stock ?? 0),

    rating: Number(item.rating || 0),

    createdAt: item.createdAt || item.created_at || null,
  };
}

/* ============================
   PRODUCT PAGE
============================ */

export default function ProductPage() {
  const tUi = useUiTranslations();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [params, setParams] = useSearchParams();
  const request = useRef(0);
  const search = params.get("search") || "";
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, Math.floor(Number(params.get("page")) || 1));
  const filters = useMemo(
    () => ({
      category: params.get("category") || "",
      minPrice: params.get("minPrice") || "",
      maxPrice: params.get("maxPrice") || "",
      stock: params.get("stock") || "all",
    }),
    [params],
  );
  const { addToCart } = useCart();

  const setPage = useCallback(
    (nextPage) => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        if (nextPage > 1) next.set("page", String(nextPage));
        else next.delete("page");
        return next;
      });
    },
    [setParams],
  );
  const changeQuery = (values, replace = false) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("page");
        Object.entries(values).forEach(([key, value]) => {
          if (value === "" || value === "all" || value === "newest")
            next.delete(key);
          else next.set(key, String(value));
        });
        return next;
      },
      { replace },
    );
  };
  const setSearch = (value) => changeQuery({ search: value }, true);
  const setSort = (value) => changeQuery({ sort: value });
  const setFilters = (value) => changeQuery(value);

  const loadData = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError("");
    try {
      const sorting = {
        newest: ["created_at", "desc"],
        "price-asc": ["price", "asc"],
        "price-desc": ["price", "desc"],
        "name-asc": ["name", "asc"],
        "name-desc": ["name", "desc"],
      }[sort] || ["created_at", "desc"];
      const [productResponse, categoryResponse] = await Promise.all([
        productService.getPublicAll({
          page,
          limit: PAGE_SIZE,
          keyword: search.trim(),
          categoryId: filters.category,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          stock: filters.stock,
          sortBy: sorting[0],
          sortOrder: sorting[1],
        }),
        categoryService.getAll(),
      ]);
      if (id !== request.current) return;
      const raw = extractProducts(productResponse);
      const data =
        productResponse?.data?.data ?? productResponse?.data ?? productResponse;
      const metadata = data?.pagination ?? {
        total: raw.length,
        total_pages: 1,
        current_page: 1,
      };
      setProducts(
        raw
          .filter((item) => item && item.id !== undefined)
          .map(normalizeProduct),
      );
      setCategories(
        extractCategories(categoryResponse)
          .map(normalizeCategory)
          .filter((item) => item.id !== "" && item.name),
      );
      setCategoryCounts(data?.categoryCounts ?? []);
      setPagination(metadata);
      if (metadata.current_page && metadata.current_page !== page)
        setPage(metadata.current_page);
    } catch (error) {
      if (id === request.current)
        setError(error?.message || tUi("unableToLoadProductsPleaseTryAgain"));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [search, sort, filters, page, setPage, tUi]);

  useEffect(() => {
    // Debounce typing; invalidate old responses immediately on query changes.
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => {
      clearTimeout(timer);
      request.current++;
    };
  }, [loadData]);

  const productsWithCategory = useMemo(() => {
    const names = new Map(
      categories.map((category) => [String(category.id), category.name]),
    );
    return products.map((product) => ({
      ...product,
      category:
        names.get(String(product.categoryId)) ||
        product.category ||
        tUi("uncategorized"),
    }));
  }, [products, categories, tUi]);
  const categoryFilters = useMemo(() => {
    const counts = new Map(
      categoryCounts.map((item) => [
        String(item.categoryId),
        Number(item.total),
      ]),
    );
    return categories.map((category) => ({
      ...category,
      count: counts.get(String(category.id)) || 0,
    }));
  }, [categories, categoryCounts]);
  const totalProducts = Number(pagination.total) || 0;
  const totalPages = Math.max(1, Number(pagination.total_pages) || 1);
  const currentProducts = productsWithCategory;
  const resetFilters = () => setParams({});
  const handleAddToCart = async (product) => {
    try {
      await addToCart(product, 1);
    } catch (error) {
      window.alert(error?.message || tUi("unableToAddTheProductToYour"));
    }
  };

  /* ============================
       RENDER
    ============================ */

  return (
    <div className="products-page">
      {/* HERO BANNER */}
      <section className="products-banner">
        <div className="products-container">

          <div className="products-banner-content">
            <div>
              <span className="section-eyebrow">VESTA INTERIOR</span>

              <h1>
                {tUi("livingSpaces")}<br />
                <em>{tUi("yourOwnStyle")}</em>
              </h1>

              <p>
                {tUi("exploreACuratedFurnitureCollectionForRefined")}</p>

              <a href="#product-list" className="products-banner-link">
                {tUi("exploreProducts")}<span>→</span>
              </a>
            </div>

            <div className="products-banner-decoration">
              <span>V</span>
              <small>LIVE BEAUTIFULLY</small>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN */}
      <section className="products-container products-main" id="product-list">
        {/* PAGE INTRO */}
        <div className="products-heading">
          <div>
            <span className="section-eyebrow">{tUi("vestaCollection")}</span>

            <h2>{tUi("furniture")}</h2>

            <p>
              {tUi("designsForModernComfortableLiving")}</p>
          </div>

          <div className="products-heading-count">
            <strong>{totalProducts}</strong>
            <span>{tUi("products")}</span>
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="products-toolbar-wrap">
          <ProductToolbar
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
            view={view}
            onViewChange={setView}
            total={totalProducts}
            onToggleFilters={() => setShowFilters((prev) => !prev)}
          />
        </div>

        {/* CONTENT LAYOUT */}
        <div className="products-layout">
          {/* FILTER SIDEBAR */}
          <aside className={`products-sidebar ${showFilters ? "show" : ""}`}>
            <div className="products-sidebar-top">
              <span>{tUi("filters")}</span>

              <button
                type="button"
                onClick={() => setShowFilters(false)}
                aria-label={tUi("closeFilters")}
              >
                ×
              </button>
            </div>

            <ProductFilters
              categories={categoryFilters}
              filters={filters}
              onChange={setFilters}
              onReset={resetFilters}
            />
          </aside>

          {/* PRODUCT CONTENT */}
          <div className="products-content">
            <div className="products-result-bar">
              <span>
                {tUi("showing")}{" "}<strong>{totalProducts}</strong> {tUi("products2")}</span>

              <span className="products-result-note">
                {tUi("thoughtfulDesignLastingQuality")}</span>
            </div>

            {loading ? (
              <div className="products-loading">
                <div className="loading-spinner" />
                <p>{tUi("loadingTheCollection")}</p>
              </div>
            ) : error ? (
              <div className="products-error">
                <div className="products-error-icon">!</div>

                <h3>{tUi("unableToLoadData")}</h3>

                <p>{error}</p>

                <button type="button" onClick={loadData}>
                  {tUi("reload")}</button>
              </div>
            ) : totalProducts === 0 ? (
              <ProductEmpty onReset={resetFilters} />
            ) : (
              <>
                <div
                  className={`products-grid ${
                    view === "list" ? "list-view" : ""
                  }`}
                >
                  {currentProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="products-pagination">
                    <ProductPagination
                      page={page}
                      totalPages={totalPages}
                      onPageChange={(next) => {
                        setPage(next);
                        document
                          .querySelector("#product-list")
                          ?.scrollIntoView({ block: "start" });
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM BRAND MESSAGE */}
      <section className="products-brand-note">
        <div className="products-container">
          <span className="section-eyebrow">VESTA INTERIOR</span>

          <p>{tUi("aBeautifulSpaceStartsWithThoughtfulChoices")}</p>
        </div>
      </section>
    </div>
  );
}
