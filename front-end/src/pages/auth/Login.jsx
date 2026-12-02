import AuthLayout, { AuthMobileBrand } from "./AuthLayout.jsx";
import { useUiTranslations } from "@/i18n/ui";
import { useState } from "react";
import {
    Link,
    Navigate,
    useLocation,
    useNavigate,
} from "react-router";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../routes/paths";

import "./Login.css";

function MailIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
        </svg>
    );
}

function LockIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 1 1 8 0v3" />
        </svg>
    );
}

function EyeIcon({ visible }) {
    return visible ? (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 3 21 21" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 4.5 10 7a11 11 0 0 1-3.1 4.1" />
            <path d="M6.2 6.2C3.9 7.7 2.5 10 2 12c1 2.5 5 7 10 7 1.1 0 2.2-.2 3.2-.6" />
        </svg>
    ) : (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

function ArrowIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

export default function Login() {
    const tUi = useUiTranslations();
    const { user, loading, login } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const destination =
        location.state?.from?.pathname || ROUTES.HOME;

    if (loading) {
        return (
            <main className="vesta-login-loading">
                <span className="vesta-spinner" />
                <p>{tUi("checkingYourSession")}</p>
            </main>
        );
    }

    if (user) {
        const role = String(user.role || '').toUpperCase()

        return (
            <Navigate
                to={
                    role === 'ADMIN' || role === 'ROLE_ADMIN'
                    ? ROUTES.ADMIN
                    : ROUTES.HOME
                }
                replace
            />
        )
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting) return;

        setError("");
        setSubmitting(true);

        try {
            const loggedInUser = await login({
                email: email.trim(),
                password,
            })

            console.log('LOGIN RESULT:', loggedInUser)
            console.log('USER ROLE:', loggedInUser?.role)
            console.log('ADMIN ROUTE:', ROUTES.ADMIN)

            const role = String(loggedInUser?.role || '').toUpperCase()

            const destination =
                location.state?.from?.pathname ||
                (role === 'ADMIN' || role === 'ROLE_ADMIN'
                ? ROUTES.ADMIN
                : ROUTES.HOME)

            navigate(destination, { replace: true })
        } catch (err) {
            setError(err.message || tUi("signInFailed"))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <AuthLayout>
                {/* Login panel */}
                <section className="vesta-login-content">
                    <AuthMobileBrand />

                    <div className="vesta-login-form-wrapper">
                        <div className="vesta-login-heading">
                            <span className="vesta-eyebrow">
                                {tUi("welcomeBackLabel")}
                            </span>

                            <h1>{tUi("welcomeBack")}</h1>

                            <p>
                                {tUi("signInToContinueCreatingALiving")}</p>
                        </div>

                        {error && (
                            <div
                                className="vesta-login-error"
                                role="alert"
                            >
                                <span className="vesta-error-icon">!</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form
                            className="vesta-login-form"
                            onSubmit={handleSubmit}
                        >
                            <div className="vesta-form-group">
                                <label htmlFor="login-email">
                                    {tUi("emailAddress")}</label>

                                <div className="vesta-input-wrapper">
                                    <span className="vesta-input-icon">
                                        <MailIcon />
                                    </span>

                                    <input
                                        id="login-email"
                                        type="email"
                                        name="email"
                                        placeholder={tUi("enterYourEmailAddress")}
                                        autoComplete="email"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        required
                                        disabled={submitting}
                                    />
                                </div>
                            </div>

                            <div className="vesta-form-group">
                                <div className="vesta-label-row">
                                    <label htmlFor="login-password">
                                        {tUi("password")}</label>
                                </div>

                                <div className="vesta-input-wrapper">
                                    <span className="vesta-input-icon">
                                        <LockIcon />
                                    </span>

                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder={tUi("enterYourPassword")}
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        required
                                        disabled={submitting}
                                    />

                                    <button
                                        type="button"
                                        className="vesta-password-toggle"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        aria-label={
                                            showPassword
                                                ? tUi("hidePassword")
                                                : tUi("showPassword")
                                        }
                                        disabled={submitting}
                                    >
                                        <EyeIcon visible={showPassword} />
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="vesta-login-submit"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <span className="vesta-button-spinner" />
                                        {tUi("signingIn")}</>
                                ) : (
                                    <>
                                        {tUi("signIn")}<ArrowIcon />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="vesta-login-divider">
                            <span />
                            <small>{tUi("newHere")}</small>
                            <span />
                        </div>

                        <p className="vesta-register-text">
                            {tUi("readyToJoinVesta")}{" "}
                            <Link to={ROUTES.REGISTER}>
                                {tUi("signUp")}</Link>
                        </p>

                        <Link
                            to={ROUTES.HOME}
                            className="vesta-back-home"
                        >
                            <span>←</span>
                            {tUi("backToHome2")}</Link>
                    </div>

                    <div className="vesta-login-footer">
                        <span>VESTA INTERIOR</span>
                        <span>{tUi("makeYourSpaceMeaningful")}</span>
                    </div>
                </section>
        </AuthLayout>
    );
}