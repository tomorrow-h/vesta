import { useTranslations } from '../../../../admin/tailadmin/i18n'
import { Card } from '../../../../admin/tailadmin/components/ui/card'

export default function ContactMessageCard({ contact }) {
    const t = useTranslations('contentAdmin.contactDetail')

    return (
        <Card className="contact-message">
            <div className="contact-message__label">{t('content')}</div>
            <h3>{contact.subject}</h3>
            <p>{contact.message}</p>
        </Card>
    )
}
