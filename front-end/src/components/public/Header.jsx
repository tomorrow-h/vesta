import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";

import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useTranslations } from "../../admin/tailadmin/i18n";

import { ROUTES } from "../../routes/paths";
import logo from "../../assets/logo.png";
import LanguageSelect from "./LanguageSelect";
import "./Header.css";

const NAV_ITEMS = [
  { key: "home", to: ROUTES.HOME },
  { key: "about", to: ROUTES.ABOUT },
  { key: "products", to: ROUTES.PRODUCTS },
  { key: "news", to: ROUTES.NEWS },
  { key: "faq", to: ROUTES.FAQ },
  { key: "contact", to: ROUTES.CONTACT },
];

const ACCOUNT_ITEMS = [
  {
    key: "accountInfo",
    to: ROUTES.ACCOUNT,
    icon: "user",
  },
  {
    key: "orders",
    to: ROUTES.ORDERS_HISTORY,
    icon: "package",
  },
  {
    key: "addresses",
    to: ROUTES.ACCOUNT_ADDRESSES,
    icon: "map-pin",
  },
];

export default function Header() {
  const t = useTranslations("site.header");
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navigate = useNavigate();

  const { user, isAuthenticated, loading, logout } = useAuth();

  const closeMenu = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const closeAccount = () => {
    setAccountOpen(false);
  };

  const displayName =
    user?.fullName ||
    user?.full_name ||
    user?.name ||
    user?.email ||
    t("account");

  const avatarLetter = displayName.charAt(0).toUpperCase();
  const isAdmin = user?.role === "ADMIN";
  const accountItems = isAdmin
    ? [
        { key: "admin", to: ROUTES.ADMIN },
        { key: "manageOrders", to: ROUTES.ADMIN_ORDERS },
      ]
    : ACCOUNT_ITEMS;

  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      navigate(ROUTES.HOME);
    } catch (error) {
      console.error(t("logoutError"), error);
    }
  };

  return (
    <header className="site-header">
      <div className="header-container">
        {/* LEFT: BRAND */}
        <div className="header-left">
          <Link to={ROUTES.HOME} className="header-brand" onClick={closeMenu}>
            <img src={logo} alt="Vesta" className="brand-logo" />

            <span className="brand-name">{t("brand")}</span>
          </Link>
        </div>

        {/* CENTER: NAVIGATION */}
        <nav
          className={`header-center ${menuOpen ? "show" : ""}`}
          aria-label={t("navLabel")}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === ROUTES.HOME}
              onClick={closeMenu}
              className={({ isActive }) =>
                `header-nav-link ${isActive ? "active" : ""}`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        {/* RIGHT: ACTIONS */}
        <div className={`header-right ${menuOpen ? "show" : ""}`}>
          <LanguageSelect className="header-language" />

          {/* Cart - Icon only */}
          <Link
            to={ROUTES.CART}
            className="header-cart"
            onClick={closeMenu}
            aria-label={t("cartCount", { count: cartCount })}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>

            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>

          {/* Account */}
          {!loading &&
            (isAuthenticated ? (
              <div className="account-wrapper">
                <button
                  type="button"
                  className={`account-trigger ${accountOpen ? "active" : ""}`}
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-expanded={accountOpen}
                  aria-haspopup="true"
                  aria-label={t("account")}
                >
                  <span className="account-avatar">{avatarLetter}</span>
                </button>

                {accountOpen && (
                  <div className="account-dropdown">
                    <div className="dropdown-user">
                      <span className="account-avatar large">
                        {avatarLetter}
                      </span>

                      <div className="dropdown-user-info">
                        <strong>{displayName}</strong>
                        <span>
                          {isAdmin ? t("adminRole") : t("memberRole")}
                        </span>
                      </div>
                    </div>

                    <div className="dropdown-divider" />

                    <div className="dropdown-links">
                      {accountItems.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="dropdown-item"
                          onClick={closeAccount}
                        >
                          {t(item.key)}
                        </Link>
                      ))}
                    </div>

                    <div className="dropdown-divider logout-divider" />

                    <button
                      type="button"
                      className="dropdown-logout"
                      onClick={handleLogout}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        width="18"
                        height="18"
                      >
                        <path d="M10 17l5-5-5-5" />
                        <path d="M15 12H3" />
                        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
                      </svg>
                      {t("logout")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to={ROUTES.LOGIN} className="header-login" onClick={closeMenu}>
                {t("login")}
              </Link>
            ))}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          className={`header-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setAccountOpen(false);
          }}
          aria-label={t("openMenu")}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
