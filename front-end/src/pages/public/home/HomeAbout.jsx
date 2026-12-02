import { Link } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { toParagraphs } from '../../../hooks/useSiteContent.js'
import { ROUTES } from '../../../routes/paths'

export default function HomeAbout({ intro }) {
    const t = useTranslations('site.home')
    const paragraphs = toParagraphs(intro?.content)

    return (
        <section className="home-section home-about">
            <div className="site-container home-about__grid">
                <div className="home-about__heading">
                    <span className="site-eyebrow">{t('aboutEyebrow')}</span>
                    <h2 className="home-title">{t('aboutTitle')}</h2>
                    <Link className="home-link" to={ROUTES.ABOUT}>
                        {t('aboutMore')} <SiteIcon name="arrow" size={16} />
                    </Link>
                </div>
                <div className="home-about__text">
                    {(paragraphs.length ? paragraphs : [t('aboutFallback')]).map((paragraph, index) => (
                        <p key={index} className={index === 0 ? 'home-about__lead' : ''}>{paragraph}</p>
                    ))}
                </div>
            </div>
        </section>
    )
}
