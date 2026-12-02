import { useLocale, useTranslations } from '../../../admin/tailadmin/i18n'
import { shortDate } from '../../../services/newsService.js'
import StarRating from '../../common/StarRating.jsx'

function initials(name = '') {
    const words = name.trim().split(/\s+/).filter(Boolean)
    return ((words.at(-2)?.[0] || '') + (words.at(-1)?.[0] || '')).toUpperCase() || '?'
}

export default function ReviewList({ items }) {
    const t = useTranslations('site.reviews')
    const locale = useLocale()

    if (!items.length) {
        return (
            <div className="pr-empty">
                <span aria-hidden="true">✦</span>
                <p>{t('empty')}</p>
            </div>
        )
    }

    return (
        <ol className="pr-list">
            {items.map(review => (
                <li className="pr-item" key={review.id}>
                    <span className="pr-avatar" aria-hidden="true">{initials(review.name)}</span>
                    <div className="pr-item__body">
                        <div className="pr-item__head">
                            <strong>{review.name}</strong>
                            <time dateTime={review.date}>{shortDate(review.date, locale)}</time>
                        </div>
                        <StarRating value={review.rating} size={14} label={t('ratingLabel', { rating: review.rating })} />
                        <p className="pr-item__content">{review.content}</p>
                    </div>
                </li>
            ))}
        </ol>
    )
}
