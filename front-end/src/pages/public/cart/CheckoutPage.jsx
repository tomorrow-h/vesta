import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations } from "@/i18n/ui";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { useCart } from "../../../contexts/CartContext";
import orderService from "../../../services/orderService";

import "./CheckoutPage.css";

const formatPrice = (price, locale = "vi") =>
    new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "VND",
    }).format(Number(price) || 0);

const INITIAL_FORM = {
    fullName: "",
    phone: "",
    email: "",
    address: "",
    province: "",
    district: "",
    ward: "",
    note: "",
    paymentMethod: "cod",
};

const PAYMENT_METHODS = {
    cod: "cod",
    bank: "bank_transfer",
    wallet: "other",
};

export default function CheckoutPage() {
    const locale = useLocale();
    const tUi = useUiTranslations();
    const navigate = useNavigate();

    const {
        items,
        cartTotal,
        clearCart,
        loading: cartLoading,
    } = useCart();

    const [form, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Chỉ hiển thị tạm tính ở frontend.
    // Backend sẽ tự tính lại phí vận chuyển và tổng tiền.
    const shippingFee = Number(cartTotal) >= 5000000
        ? 0
        : 30000;

    const discount = 0;
    const estimatedTotal = Number(cartTotal) + shippingFee - discount;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));

        setSubmitError("");
    };

    const validate = () => {
        const nextErrors = {};

        if (!form.fullName.trim()) {
            nextErrors.fullName = tUi("enterYourFullName");
        }

        if (!form.phone.trim()) {
            nextErrors.phone = tUi("enterYourPhoneNumber");
        } else if (!/^(0|\+84)[0-9]{9,10}$/.test(form.phone.trim())) {
            nextErrors.phone = tUi("invalidPhoneNumber");
        }

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            nextErrors.email = tUi("invalidEmailAddress");
        }

        if (!form.province.trim()) {
            nextErrors.province = tUi("enterYourProvinceOrCity");
        }

        if (!form.district.trim()) {
            nextErrors.district = tUi("enterYourDistrict");
        }

        if (!form.ward.trim()) {
            nextErrors.ward = tUi("enterYourWardOrCommune");
        }

        if (!form.address.trim()) {
            nextErrors.address = tUi("enterYourStreetAddress");
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handlePlaceOrder = async () => {
        if (submitting) return;

        if (!validate()) {
            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
            return;
        }

        if (!items.length) {
            setSubmitError(tUi("yourCartIsEmpty"));
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError("");

            const shippingAddress = [
                form.address.trim(),
                form.ward.trim(),
                form.district.trim(),
                form.province.trim(),
            ].join(", ");

            const payload = {
                customer_name: form.fullName.trim(),
                customer_email: form.email.trim(),
                customer_phone: form.phone.trim(),
                shipping_address: shippingAddress,
                customer_note: form.note.trim() || null,
                payment_method: PAYMENT_METHODS[form.paymentMethod],
            };

            // Tạo đơn hàng thật trên backend.
            // Backend lấy sản phẩm từ giỏ hàng và tự tính tiền.
            const result = await orderService.create(payload);

            if (!result) {
                throw new Error(tUi("unableToRetrieveOrderInformation"));
            }

            // Chỉ xóa giỏ sau khi backend tạo đơn thành công.
            await clearCart();

            // Lưu dữ liệu vừa lấy từ backend để trang thành công sử dụng.
            navigate("/order-success", {
                state: {
                    order: result,
                },
            });
        } catch (error) {
            console.error("Đặt hàng thất bại:", error);

            setSubmitError(
                error?.message ||
                tUi("unableToPlaceYourOrderPleaseTry")
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (cartLoading) {
        return (
            <div className="checkout-page">
                <div className="checkout-message">
                    {tUi("loadingCartDetails")}</div>
            </div>
        );
    }

    if (!items.length) {
        return (
            <div className="checkout-page">
                <div className="checkout-empty">
                    <span className="checkout-empty-icon">🛒</span>
                    <h2>{tUi("shoppingCartIsEmpty")}</h2>
                    <p>{tUi("addAProductToYourCartBefore")}</p>

                    <Link to="/products" className="checkout-primary-btn">
                        {tUi("continueShopping")}</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            <div className="checkout-container">


                <div className="checkout-heading">
                    <span className="checkout-eyebrow">VESTA INTERIOR</span>
                    <h1>{tUi("completeYourOrder")}</h1>
                    <p>
                        {tUi("youReOneStepAwayFromFurnishing")}</p>
                </div>

                <form
                    className="checkout-layout"
                    onSubmit={(e) => {
                        e.preventDefault();
                        handlePlaceOrder();
                    }}
                >
                    <div className="checkout-main">

                        <section className="checkout-section">
                            <div className="checkout-section-heading">
                                <span className="checkout-step">01</span>
                                <div>
                                    <h2>{tUi("deliveryDetails")}</h2>
                                    <p>{tUi("recipientDetails")}</p>
                                </div>
                            </div>

                            <div className="checkout-form-grid">
                                <div className="checkout-field full">
                                    <label>{tUi("fullName")}</label>
                                    <input
                                        name="fullName"
                                        value={form.fullName}
                                        onChange={handleChange}
                                        placeholder="Nguyễn Văn A"
                                    />
                                    {errors.fullName && (
                                        <small>{errors.fullName}</small>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label>{tUi("phoneNumber2")}</label>
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="0901234567"
                                    />
                                    {errors.phone && (
                                        <small>{errors.phone}</small>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label>Email</label>
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="email@example.com"
                                    />
                                    {errors.email && (
                                        <small>{errors.email}</small>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label>{tUi("provinceCity")}</label>
                                    <input
                                        name="province"
                                        value={form.province}
                                        onChange={handleChange}
                                        placeholder={tUi("hoChiMinhCity")}
                                    />
                                    {errors.province && (
                                        <small>{errors.province}</small>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label>{tUi("district")}</label>
                                    <input
                                        name="district"
                                        value={form.district}
                                        onChange={handleChange}
                                        placeholder={tUi("district1")}
                                    />
                                    {errors.district && (
                                        <small>{errors.district}</small>
                                    )}
                                </div>

                                <div className="checkout-field">
                                    <label>{tUi("wardCommune")}</label>
                                    <input
                                        name="ward"
                                        value={form.ward}
                                        onChange={handleChange}
                                        placeholder={tUi("benNgheWard")}
                                    />
                                    {errors.ward && (
                                        <small>{errors.ward}</small>
                                    )}
                                </div>

                                <div className="checkout-field full">
                                    <label>{tUi("streetAddress")}</label>
                                    <input
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder={tUi("houseNumberStreetName")}
                                    />
                                    {errors.address && (
                                        <small>{errors.address}</small>
                                    )}
                                </div>

                                <div className="checkout-field full">
                                    <label>{tUi("orderNotes")}</label>
                                    <textarea
                                        name="note"
                                        value={form.note}
                                        onChange={handleChange}
                                        rows="3"
                                        placeholder={tUi("additionalOrderOrDeliveryInstructions")}
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="checkout-section">
                            <div className="checkout-section-heading">
                                <span className="checkout-step">02</span>
                                <div>
                                    <h2>{tUi("paymentMethod")}</h2>
                                    <p>{tUi("chooseAPaymentMethod")}</p>
                                </div>
                            </div>

                            <div className="checkout-payment-options">

                                <label className={`checkout-payment-option ${
                                    form.paymentMethod === "cod" ? "selected" : ""
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="cod"
                                        checked={form.paymentMethod === "cod"}
                                        onChange={handleChange}
                                    />
                                    <span className="payment-icon">💵</span>
                                    <span className="payment-content">
                                        <strong>{tUi("cashOnDelivery")}</strong>
                                        <small>
                                            {tUi("payInCashWhenYourOrderArrives")}</small>
                                    </span>
                                    <span className="payment-check">✓</span>
                                </label>

                                <label className={`checkout-payment-option ${
                                    form.paymentMethod === "bank" ? "selected" : ""
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="bank"
                                        checked={form.paymentMethod === "bank"}
                                        onChange={handleChange}
                                    />
                                    <span className="payment-icon">🏦</span>
                                    <span className="payment-content">
                                        <strong>{tUi("bankTransfer")}</strong>
                                        <small>
                                            {tUi("bankPaymentsAreCurrentlyUnavailable")}</small>
                                    </span>
                                    <span className="payment-check">✓</span>
                                </label>

                                <label className={`checkout-payment-option ${
                                    form.paymentMethod === "wallet" ? "selected" : ""
                                }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="wallet"
                                        checked={form.paymentMethod === "wallet"}
                                        onChange={handleChange}
                                    />
                                    <span className="payment-icon">📱</span>
                                    <span className="payment-content">
                                        <strong>{tUi("digitalWallet")}</strong>
                                        <small>
                                            {tUi("digitalWalletPaymentsAreCurrentlyUnavailable")}</small>
                                    </span>
                                    <span className="payment-check">✓</span>
                                </label>
                            </div>

                            {form.paymentMethod !== "cod" && (
                                <div className="checkout-demo-notice">
                                    <strong>{tUi("paymentNotice")}</strong>
                                    <p>
                                        {tUi("yourOrderWillBeMarkedAsUnpaid")}</p>
                                </div>
                            )}
                        </section>
                    </div>

                    <aside className="checkout-summary">
                        <h2>{tUi("yourOrder")}</h2>

                        <p className="checkout-summary-subtitle">
                            {items.length} {tUi("products2")}</p>

                        <div className="checkout-summary-items">
                            {items.map((item) => (
                                <div
                                    className="checkout-summary-item"
                                    key={item.id}
                                >
                                    <div className="checkout-summary-image">
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                            />
                                        ) : (
                                            <span>V</span>
                                        )}
                                        <small>{item.quantity}</small>
                                    </div>

                                    <div className="checkout-summary-product">
                                        <strong>{item.name}</strong>
                                        <span>{formatPrice(item.price, locale)}</span>
                                    </div>

                                    <b>
                                        {formatPrice(
                                            item.price * item.quantity, locale
                                        )}
                                    </b>
                                </div>
                            ))}
                        </div>

                        <div className="checkout-summary-line">
                            <span>{tUi("subtotal")}</span>
                            <strong>{formatPrice(cartTotal, locale)}</strong>
                        </div>

                        <div className="checkout-summary-line">
                            <span>{tUi("estimatedShipping")}</span>
                            <strong>
                                {shippingFee === 0
                                    ? tUi("free")
                                    : formatPrice(shippingFee, locale)}
                            </strong>
                        </div>

                        <div className="checkout-summary-line">
                            <span>{tUi("discount")}</span>
                            <strong>{formatPrice(discount, locale)}</strong>
                        </div>

                        <div className="checkout-summary-total">
                            <span>{tUi("estimatedTotal")}</span>
                            <strong>{formatPrice(estimatedTotal, locale)}</strong>
                        </div>

                        <p className="checkout-demo-notice">
                            {tUi("theServerCalculatesTheFinalTotalWhen")}</p>

                        {submitError && (
                            <div className="checkout-submit-error">
                                {submitError}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="checkout-submit-btn"
                            disabled={submitting}
                        >
                            {submitting
                                ? tUi("placingYourOrder")
                                : tUi("placeOrder")}
                            <span>→</span>
                        </button>

                        <Link to="/cart" className="checkout-back-link">
                            {tUi("backToCart2")}</Link>

                        <div className="checkout-secure-note">
                            <span>✓</span>
                            {tUi("vestaProcessesYourOrderDetails")}</div>
                    </aside>
                </form>
            </div>
        </div>
    );
}