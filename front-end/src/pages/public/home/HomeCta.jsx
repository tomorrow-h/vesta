import { useTranslations } from '../../../admin/tailadmin/i18n'
import Button from '../../../components/common/SiteButton.jsx'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { ROUTES } from '../../../routes/paths'

/** Dải kêu gọi liên hệ cuối trang (nội dung lấy từ page key home_cta). */
export default function HomeCta({ cta, contact }) {
    const t = useTranslations('site.home')

    return (
        <section className="home-cta">
            <div className="site-container home-cta__inner">
                <div>
                    <span className="site-eyebrow">{t('ctaEyebrow')}</span>
                    <h2>{cta?.title || t('ctaTitle')}</h2>
                    <p>{cta?.content || t('ctaText')}</p>
                </div>
                <div className="home-cta__actions">
                    <Button className="home-btn home-btn--gold" to={ROUTES.CONTACT}>{t('ctaButton')}</Button>
                    {contact.phone && (
                        <a className="home-cta__phone" href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>
                            <SiteIcon name="phone" size={18} /> {contact.phone}
                        </a>
                    )}
                </div>
            </div>
        </section>
    )
}
