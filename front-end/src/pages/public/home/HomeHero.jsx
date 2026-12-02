import { useTranslations } from '../../../admin/tailadmin/i18n'
import Button from '../../../components/common/SiteButton.jsx'
import SafeImage from '../../../components/common/SafeImage.jsx'
import { ROUTES } from '../../../routes/paths'

export default function HomeHero({ banner }) {
    const t = useTranslations('site.home')
    const placeholder = (
        <div className="home-hero__placeholder" aria-hidden="true">
            <span>V</span>
            <small>VESTA</small>
        </div>
    )

    return (
        <section className="home-hero">
            <div className="site-container home-hero__inner">
                <div className="home-hero__content">
                    <span className="site-eyebrow">{t('heroEyebrow')}</span>
                    <h1 className="home-hero__title">{banner?.title || t('defaultTitle')}</h1>
                    <p className="home-hero__description">{banner?.content || t('defaultDescription')}</p>
                    <div className="home-hero__actions">
                        <Button className="home-btn home-btn--dark" to={ROUTES.PRODUCTS}>{t('exploreProducts')}</Button>
                        <Button className="home-btn home-btn--ghost" to={ROUTES.CONTACT} variant="outline">{t('contactConsultation')}</Button>
                    </div>
                    <ul className="home-hero__facts">
                        <li><strong>{t('facts.warrantyValue')}</strong><span>{t('facts.warranty')}</span></li>
                        <li><strong>{t('facts.woodValue')}</strong><span>{t('facts.wood')}</span></li>
                        <li><strong>{t('facts.deliveryValue')}</strong><span>{t('facts.delivery')}</span></li>
                    </ul>
                </div>
                <div className="home-hero__visual">
                    <div className="home-hero__frame">
                        <SafeImage className="home-hero__photo" src={banner?.imagePath} alt={t('interiorAlt')} fallback={placeholder} />
                    </div>
                    <div className="home-hero__badge">
                        <span>{t('badgeLabel')}</span>
                        <strong>{t('badgeValue')}</strong>
                    </div>
                </div>
            </div>
        </section>
    )
}
