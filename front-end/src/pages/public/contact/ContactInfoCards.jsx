import { useTranslations } from '../../../admin/tailadmin/i18n'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'

const telHref = phone => `tel:${phone.replace(/[^\d+]/g, '')}`

export default function ContactInfoCards({ info }) {
    const t = useTranslations('site.contact')
    const cards = [
        { key: 'address', icon: 'pin', value: info.address },
        { key: 'phone', icon: 'phone', value: info.phone, href: info.phone && telHref(info.phone) },
        { key: 'email', icon: 'mail', value: info.email, href: info.email && `mailto:${info.email}` },
        { key: 'hours', icon: 'clock', value: info.hours },
    ]

    return (
        <div className="contact-cards">
            {cards.map(card => (
                <div className="contact-card" key={card.key}>
                    <span className="contact-card__icon"><SiteIcon name={card.icon} /></span>
                    <div>
                        <h3>{t(card.key === 'email' ? 'emailLabel' : card.key)}</h3>
                        {card.value
                            ? (card.href ? <a href={card.href}>{card.value}</a> : <p>{card.value}</p>)
                            : <p className="contact-card__empty">{t('updating')}</p>}
                    </div>
                </div>
            ))}
        </div>
    )
}
