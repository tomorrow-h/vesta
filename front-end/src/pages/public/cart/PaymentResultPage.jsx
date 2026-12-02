import { useUiTranslations } from "@/i18n/ui";
import { Link, useLocation } from "react-router";

import "./PaymentResultPage.css";

export default function PaymentResultPage() {
    const tUi = useUiTranslations();
    const location = useLocation();
    const order = location.state?.order;

    return (
        <div className="payment-result-page">
            <div className="payment-result-card">
                <div className="payment-result-icon">!</div>

                <h1>{tUi("paymentUnsuccessful")}</h1>

                <p>
                    {tUi("theSimulatedTransactionFailedYourCartHas")}</p>

                {order && (
                    <div className="payment-result-order">
                        <span>{tUi("temporaryOrderNumber")}</span>
                        <strong>{order.orderCode}</strong>
                        <span>{tUi("pleaseTryPayingAgain")}</span>
                    </div>
                )}

                <div className="payment-result-actions">
                    <Link to="/checkout">
                        {tUi("tryPaymentAgain")}</Link>

                    <Link to="/cart">
                        {tUi("backToCart")}</Link>
                </div>
            </div>
        </div>
    );
}