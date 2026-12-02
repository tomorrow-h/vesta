import { Link } from 'react-router'
import { useLocale, useTranslations } from '../../../admin/tailadmin/i18n'
import SafeImage from '../../../components/common/SafeImage.jsx'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { shortDate } from '../../../services/newsService.js'
import { ROUTES, routeTo } from '../../../routes/paths'

function Meta({ post, categoryName, locale }) {
    return (
        <div className="home-news__meta">
            {categoryName && <span>{categoryName}</span>}
            <time dateTime={post.date}>{shortDate(post.date, locale)}</time>
        </div>
    )
}

/** Một bài nổi bật lớn + danh sách bài mới bên cạnh. */
export default function LatestNews({ posts, categories }) {
    const t = useTranslations('site.home')
    const locale = useLocale()
    const categoryName = id => categories.find(item => item.id === id)?.name
    const [featured, ...rest] = posts
    const placeholder = <span className="home-news__placeholder"><SiteIcon name="leaf" size={36} strokeWidth={1.2} /></span>

    return (
        <section className="home-section home-section--tint">
            <div className="site-container">
                <div className="home-heading">
                    <div>
                        <span className="site-eyebrow">{t('newsEyebrow')}</span>
                        <h2 className="home-title">{t('latestNews')}</h2>
                    </div>
                    <Link className="home-link" to={ROUTES.NEWS}>{t('allNews')} <SiteIcon name="arrow" size={16} /></Link>
                </div>
                {featured ? (
                    <div className="home-news">
                        <article className="home-news__featured">
                            <Link className="home-news__media" to={routeTo.newsDetail(featured.slug)} aria-label={featured.title}>
                                <SafeImage src={featured.cover} alt="" fallback={placeholder} />
                            </Link>
                            <div className="home-news__body">
                                <Meta post={featured} categoryName={categoryName(featured.categoryId)} locale={locale} />
                                <h3><Link to={routeTo.newsDetail(featured.slug)}>{featured.title}</Link></h3>
                                {featured.excerpt && <p>{featured.excerpt}</p>}
                                <Link className="home-link" to={routeTo.newsDetail(featured.slug)}>{t('readMore')} <SiteIcon name="arrow" size={16} /></Link>
                            </div>
                        </article>
                        <div className="home-news__list">
                            {rest.map(post => (
                                <article className="home-news__item" key={post.id}>
                                    <Link className="home-news__thumb" to={routeTo.newsDetail(post.slug)} aria-label={post.title}>
                                        <SafeImage src={post.cover} alt="" fallback={placeholder} />
                                    </Link>
                                    <div>
                                        <Meta post={post} categoryName={categoryName(post.categoryId)} locale={locale} />
                                        <h3><Link to={routeTo.newsDetail(post.slug)}>{post.title}</Link></h3>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                ) : <p className="home-empty">{t('noPosts')}</p>}
            </div>
        </section>
    )
}
