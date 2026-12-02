import { Link } from "react-router";
import { useTranslations } from "../../admin/tailadmin/i18n";
import { ROUTES } from "../../routes/paths";
import "./Footer.css";

const FOOTER_LINKS = {
    shop: [
        { key: "products", to: ROUTES.PRODUCTS },
        { key: "news", to: ROUTES.NEWS },
        { key: "faq", to: ROUTES.FAQ },
    ],
    company: [
        { key: "about", to: ROUTES.ABOUT },
        { key: "contact", to: ROUTES.CONTACT },
    ],
};

export default function Footer() {
    const t = useTranslations("site.footer");
    const currentYear = new Date().getFullYear();

    return (
        <footer className="site-footer">
            <div className="footer-container">

                {/* Thông tin thương hiệu */}
                <div className="footer-about">
                    <Link to={ROUTES.HOME} className="footer-brand">
                        {t("brand")}
                    </Link>

                    <p>
                        {t("description")}
                    </p>

                    <span className="footer-brand-line"></span>
                </div>

                {/* Cửa hàng */}
                <div className="footer-column">
                    <h3>{t("shop")}</h3>

                    {FOOTER_LINKS.shop.map((item) => (
                        <Link key={item.to} to={item.to}>
                            {t(item.key)}
                        </Link>
                    ))}
                </div>

                {/* Công ty */}
                <div className="footer-column">
                    <h3>{t("company")}</h3>

                    {FOOTER_LINKS.company.map((item) => (
                        <Link key={item.to} to={item.to}>
                            {t(item.key)}
                        </Link>
                    ))}
                </div>

                {/* Liên hệ */}
                <div className="footer-column footer-contact">
                    <h3>{t("quickContact")}</h3>

                    <a
                        href="https://maps.google.com/?q=123+Nguyen+Van+Linh+Da+Nang"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        123 Nguyễn Văn Linh, Đà Nẵng
                    </a>

                    <a href="tel:0900000000">
                        0900 000 000
                    </a>

                    <a href="mailto:lienhe@toamnoithat.vn">
                        lienhe@toamnoithat.vn
                    </a>
                </div>
            </div>

            {/* Copyright */}
            <div className="footer-bottom">
                <div className="footer-bottom-container">
                    <p>
                        © {currentYear} {t("brand")}. {t("disclaimer")}
                    </p>
                </div>
            </div>
        </footer>
    );
}