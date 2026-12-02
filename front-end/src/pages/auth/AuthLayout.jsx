import { Link } from "react-router";
import LanguageSelect from "@/components/public/LanguageSelect";
import { useUiTranslations } from "@/i18n/ui";
import { ROUTES } from "@/routes/paths";
import logo from "@/assets/logo.png";
import "./AuthLayout.css";

function BrandLogo() {
    const t = useUiTranslations();

    return (
        <Link to={ROUTES.HOME} className="vesta-brand-logo" aria-label={t("vestaFurnitureHome")}>
            <span className="vesta-logo-image">
                <img src={logo} alt="" />
            </span>
            <span className="vesta-logo-text">
                <strong>{t("vestaFurniture2")}</strong>
                <small>INTERIOR & LIVING</small>
            </span>
        </Link>
    );
}

export function AuthMobileBrand() {
    return <div className="vesta-auth-mobile-brand"><BrandLogo /></div>;
}

export default function AuthLayout({ children }) {
    const t = useUiTranslations();

    return (
        <main className="vesta-auth">
            <LanguageSelect className="standalone-language" />
            <div className="vesta-auth-shell">
                <section className="vesta-auth-brand">
                    <div className="vesta-brand-top">
                        <BrandLogo />
                        <span className="vesta-brand-caption">EST. 2026</span>
                    </div>
                    <div className="vesta-brand-content">
                        <span className="vesta-brand-overline">{t("artOfLiving")}</span>
                        <p className="vesta-brand-title">
                            {t("beautifulSpaces")}<br />
                            <em>{t("aFullerLife")}</em>
                        </p>
                        <p className="vesta-brand-description">{t("everyPieceOfFurnitureIsPartOf")}</p>
                        <Link to={ROUTES.HOME} className="vesta-brand-link">{t("exploreVesta")}</Link>
                    </div>
                    <div className="vesta-brand-bottom">
                        <span>{t("designedForYourHome")}</span>
                        <span>© {new Date().getFullYear()} VESTA INTERIOR</span>
                    </div>
                    <div className="vesta-brand-decoration decoration-one" aria-hidden="true" />
                    <div className="vesta-brand-decoration decoration-two" aria-hidden="true" />
                </section>
                {children}
            </div>
        </main>
    );
}
