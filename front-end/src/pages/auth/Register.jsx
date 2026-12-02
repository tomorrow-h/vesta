import AuthLayout, { AuthMobileBrand } from "./AuthLayout.jsx";
import { useUiTranslations } from "@/i18n/ui";
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { authService } from '../../services/authService'
import { ROUTES } from '../../routes/paths'
import './Register.css'

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.3-2.7 3.5M6.2 6.2C3.9 7.7 2.5 10 2 12c1 2.5 5 7 10 7 1.1 0 2.2-.2 3.2-.6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function InputField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  icon,
  required = true,
  autoComplete,
  rightElement,
}) {
  return (
    <div className="register-field">
      <label htmlFor={id}>{label}</label>

      <div className="register-input-wrap">
        <span className="register-input-icon">{icon}</span>

        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
        />

        {rightElement}
      </div>
    </div>
  )
}

export default function Register() {
  const tUi = useUiTranslations();
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="register-loading">
        <span />
      </div>
    )
  }

  if (user) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (password.length < 8) {
      setError(tUi("yourPasswordMustBeAtLeast8"))
      return
    }

    if (password !== confirmPassword) {
      setError(tUi("thePasswordsDoNotMatch"))
      return
    }

    setSubmitting(true)

    try {
      await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        password,
      })

      navigate(ROUTES.LOGIN, {
        replace: true,
        state: {
          registered: true,
          email: email.trim(),
        },
      })
    } catch (err) {
      setError(err.message || tUi("unableToRegisterPleaseTryAgain"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
        {/* Register form */}
        <section className="register-form-panel">
          <div className="register-form-inner">

            <AuthMobileBrand />

            <div className="register-heading">
              <span className="vesta-eyebrow">
                {tUi("createYourAccountLabel")}
              </span>

              <h1>{tUi("createAnAccount")}</h1>

              <p>
                {tUi("welcomeToVestaEnterYourDetailsTo")}</p>
            </div>

            {error && (
              <div className="register-error" role="alert">
                <span>!</span>
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="register-form">

              <InputField
                id="fullName"
                label={tUi("fullName2")}
                placeholder="Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                icon={<UserIcon />}
                autoComplete="name"
              />

              <InputField
                id="email"
                label={tUi("emailAddress")}
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={<MailIcon />}
                autoComplete="email"
              />

              <InputField
                id="phone"
                label={tUi("phoneNumber")}
                type="tel"
                placeholder="0123 456 789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                icon={<PhoneIcon />}
                autoComplete="tel"
                required={false}
              />

              <InputField
                id="password"
                label={tUi("password")}
                type={showPassword ? 'text' : 'password'}
                placeholder={tUi("atLeast8Characters")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<LockIcon />}
                autoComplete="new-password"
                rightElement={
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? tUi("hidePassword") : tUi("showPassword")}
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                }
              />

              <InputField
                id="confirmPassword"
                label={tUi("confirmPassword")}
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder={tUi("reEnterYourPassword")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                icon={<LockIcon />}
                autoComplete="new-password"
                rightElement={
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? tUi("hidePassword") : tUi("showPassword")}
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                }
              />

              <button
                type="submit"
                disabled={submitting}
                className="register-submit"
              >
                {submitting ? (
                  <>
                    <span className="register-button-spinner" />
                    {tUi("creatingYourAccount")}</>
                ) : (
                  <>
                    {tUi("createAnAccount")}<span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <p className="register-login-link">
              {tUi("alreadyHaveAnAccount")}{' '}
              <Link to={ROUTES.LOGIN}>{tUi("signIn")}</Link>
            </p>

            <Link to={ROUTES.HOME} className="register-back-home">
              <span aria-hidden="true">←</span>
              {tUi("backToHome2")}</Link>

          </div>
        </section>
    </AuthLayout>
  )
}
