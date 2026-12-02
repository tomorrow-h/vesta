import { Link } from 'react-router'
import { useTranslations, useLocale } from '../../admin/tailadmin/i18n'
import { shortDate } from '../../services/newsService.js'
import { routeTo } from '../../routes/paths'

export default function NewsCard({ post, category }) {
    const t = useTranslations('site.news')
    const locale = useLocale()
    const link = routeTo.newsDetail(post.slug)

    return (
        <article className="site-news-card">
            <Link className="site-news-card__image" to={link}>
                {post.cover ? (
                    <img className="site-news-card__photo" src={post.cover} alt="" loading="lazy" />
                ) : (
                    <span className="site-news-card__placeholder">{t('eyebrow')}</span>
                )}
            </Link>
            <div className="site-news-card__body">
                <div className="site-meta">
                    <span>{category || t('news')}</span>
                    <span>{shortDate(post.date, locale, t('unpublished'))}</span>
                </div>
                <h3 className="site-news-card__title">
                    <Link to={link}>{post.title}</Link>
                </h3>
                <p className="site-news-card__excerpt">{post.excerpt}</p>
                <Link className="site-text-link site-news-card__more" to={link}>
                    {t('readMore')} →
                </Link>
            </div>
        </article>
    )
}
