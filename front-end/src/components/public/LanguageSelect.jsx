import { useChangeLocale, useLocale, useTranslations } from '@/admin/tailadmin/i18n'
import { languages } from '@/admin/tailadmin/i18n/languages'

export default function LanguageSelect({ className }) {
    const locale = useLocale()
    const changeLocale = useChangeLocale()
    const t = useTranslations('site.header')

    return (
        <select
            className={className}
            aria-label={t('language')}
            value={locale}
            onChange={event => void changeLocale(event.target.value)}
        >
            {languages.map(language => (
                <option key={language.id} value={language.id} lang={language.id}>
                    {language.shortName}
                </option>
            ))}
        </select>
    )
}
