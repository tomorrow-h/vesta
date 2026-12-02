import { Link } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { ROUTES } from '../../../routes/paths'

/** Bản đồ (link nhúng admin nhập, hoặc tìm theo địa chỉ) + lối tắt sang FAQ. */
export default function ContactMap({ info }) {
    const t = useTranslations('site.contact')
    const mapSrc = /^https:\/\/(www\.)?google\.[^/]+\/maps\/embed/.test(info.map || '')
        ? info.map
        : info.address
            ? `https://www.google.com/maps?q=${encodeURIComponent(info.address)}&output=embed`
            : ''

    return (
        <aside className="contact-aside">
            <div className="contact-map">
                {mapSrc ? (
                    <iframe title={t('mapTitle')} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                ) : (
                    <div className="contact-map__empty"><SiteIcon name="pin" size={34} strokeWidth={1.2} /></div>
                )}
            </div>
            <div className="contact-note">
                <SiteIcon name="chat" size={26} strokeWidth={1.3} />
                <div>
                    <h3>{t('faqTitle')}</h3>
                    <p>{t('faqText')}</p>
                    <Link className="home-link" to={ROUTES.FAQ}>{t('faqLink')} <SiteIcon name="arrow" size={16} /></Link>
                </div>
            </div>
        </aside>
    )
}
