import { useUiTranslations } from "@/i18n/ui";
import { useNavigate } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { ROUTES } from '../../routes/paths'

export default function LogoutButton() {
  const tUi = useUiTranslations();
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
    } finally {
      navigate(ROUTES.LOGIN, { replace: true })
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-lg px-4 py-2 text-red-600 hover:bg-red-50"
    >
      {tUi("signOut")}</button>
  )
}
