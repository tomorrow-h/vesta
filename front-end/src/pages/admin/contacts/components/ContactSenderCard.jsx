import { useLocale, useTranslations } from '../../../../admin/tailadmin/i18n'
import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { getInitials } from '../../../../admin/tailadmin/utils'
import StatusBadge from '../../../../components/admin/status-badge'
import { shortDate } from '../../../../services/newsService.js'

export default function ContactSenderCard({ contact }) {
    const t = useTranslations('contentAdmin.contactDetail')
    const locale = useLocale()
    const rows = [
        ['email', <a key="email" href={`mailto:${contact.email}`}>{contact.email}</a>],
        ['phone', contact.phone ? <a key="phone" href={`tel:${contact.phone}`}>{contact.phone}</a> : t('notProvided')],
        ['sentAt', shortDate(contact.createdAt, locale)],
        ['repliedAt', contact.repliedAt ? shortDate(contact.repliedAt, locale) : t('notReplied')],
    ]

    return (
        <Card className="contact-sender" size="sm">
            <div className="contact-sender__head">
                <span className="contact-sender__avatar" aria-hidden="true">{getInitials(contact.fullName)}</span>
                <div>
                    <strong>{contact.fullName}</strong>
                    <StatusBadge status={contact.status}>
                        {t(`status.${contact.status}`, { defaultValue: contact.status })}
                    </StatusBadge>
                </div>
            </div>
            <dl className="contact-sender__info">
                {rows.map(([key, value]) => (
                    <div key={key}>
                        <dt>{t(key)}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </Card>
    )
}
