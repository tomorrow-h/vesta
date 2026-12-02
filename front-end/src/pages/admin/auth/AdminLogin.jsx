import LanguageSelect from "@/components/public/LanguageSelect";
import { useUiTranslations } from "@/i18n/ui";
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useAuth } from '../../../contexts/AuthContext'
import { hasAdminRole } from '../../../components/auth/AdminGuard.jsx'
import Button from '../../../components/common/SiteButton.jsx'
import FormField from '../../../components/common/FormField.jsx'
import '../../../components/common/site.css'
import '../../../components/common/admin.css'
import '../news/NewsManagement.css'

export default function AdminLogin() {
    const tUi = useUiTranslations();
    const { login, logout, user, loading } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    if (loading) {
        return <main className="site-admin-login">{tUi("checkingSignInStatus")}</main>
    }

    if (hasAdminRole(user)) {
        return <Navigate to="/admin" replace />
    }

    async function submit(event) {
        event.preventDefault()
        if (busy) return

        setBusy(true)
        setError('')

        try {
            const account = await login({ email: email.trim(), password })

            if (!hasAdminRole(account)) {
                await logout()
                setError(tUi("thisAccountDoesNotHaveAdministratorAccess"))
                return
            }

            navigate('/admin', { replace: true })
        } catch (caught) {
            setError(caught.message || tUi("unableToSignIn"))
        } finally {
            setBusy(false)
        }
    }

    return (
        <main className="site-admin-login">
            <LanguageSelect className="standalone-language" />
            <section className="site-admin-login__card">
                <span className="site-eyebrow">VESTA</span>
                <h1 className="site-admin-login__title">{tUi("adminSignIn")}</h1>
                <p className="site-admin-login__description">{tUi("signInWithYourAdministratorAccount")}</p>
                <form className="site-form" onSubmit={submit}>
                    <FormField
                        id="admin-email"
                        name="email"
                        label="Email"
                        type="email"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        autoComplete="username"
                        required
                    />
                    <FormField
                        id="admin-password"
                        name="password"
                        label={tUi("password")}
                        type="password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                    />
                    {error && <p role="alert" className="site-error">{error}</p>}
                    <Button className="site-btn--admin-login" type="submit" disabled={busy}>
                        {busy ? tUi("signingIn") : tUi("signIn")}
                    </Button>
                </form>
                <Link className="site-text-link site-admin-login__back" to="/">{tUi("backToHome3")}</Link>
            </section>
        </main>
    )
}
