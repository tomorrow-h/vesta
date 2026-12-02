import { useTranslations } from '../../../admin/tailadmin/i18n'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'

const FEATURES = [
    ['leaf', 'wood'],
    ['shield', 'warranty'],
    ['truck', 'delivery'],
    ['ruler', 'design'],
]

export default function HomeFeatures() {
    const t = useTranslations('site.home.features')

    return (
        <section className="home-features" aria-label={t('label')}>
            <div className="site-container home-features__grid">
                {FEATURES.map(([icon, key]) => (
                    <div className="home-feature" key={key}>
                        <span className="home-feature__icon"><SiteIcon name={icon} /></span>
                        <div>
                            <h3>{t(`${key}.title`)}</h3>
                            <p>{t(`${key}.text`)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
