import LanguageSelect from "@/components/public/LanguageSelect";
import { useUiTranslations } from "@/i18n/ui";
import { Link } from "react-router";
import "./NotFound.css";

export default function NotFound() {
    const tUi = useUiTranslations();
    return (
        <section className="not-found">
            <LanguageSelect className="standalone-language" />
            <div className="not-found-content">

                <span className="not-found-code">
                    404
                </span>

                <h1>
                    {tUi("pageNotFound")}</h1>

                <span className="not-found-divider"></span>

                <p>
                    {tUi("thisAddressMayHaveChangedOrBeen")}</p>

                <div className="not-found-actions">
                    <Link
                        to="/"
                        className="not-found-button primary"
                    >
                        {tUi("backToHome")}</Link>

                    <Link
                        to="/products"
                        className="not-found-button secondary"
                    >
                        {tUi("browseProducts")}</Link>
                </div>

            </div>
        </section>
    );
}