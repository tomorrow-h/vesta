import { useTranslations } from '../../../admin/tailadmin/i18n'
import StarRating from '../../common/StarRating.jsx'

const LEVELS = [5, 4, 3, 2, 1]

/** Điểm trung bình + biểu đồ phân bố số sao; bấm một mức để lọc danh sách. */
export default function ReviewSummary({ summary, activeRating, onSelectRating }) {
    const t = useTranslations('site.reviews')
    const total = summary.total || 0

    return (
        <div className="pr-summary">
            <div className="pr-summary__score">
                <strong>{total ? Number(summary.average).toFixed(1) : '–'}</strong>
                <div>
                    <StarRating value={summary.average} size={18} label={t('averageLabel', { rating: summary.average })} />
                    <span className="pr-muted">{t('totalReviews', { count: total })}</span>
                </div>
            </div>
            <ul className="pr-bars">
                {LEVELS.map(level => {
                    const count = Number(summary.distribution?.[level] || 0)
                    const percent = total ? Math.round(count / total * 100) : 0
                    return (
                        <li key={level}>
                            <button
                                type="button"
                                className={`pr-bar${activeRating === level ? ' is-active' : ''}`}
                                onClick={() => onSelectRating(level)}
                                disabled={!count}
                                aria-pressed={activeRating === level}
                                aria-label={t('filterByStars', { rating: level, count })}
                            >
                                <span className="pr-bar__label">{level}★</span>
                                <span className="pr-bar__track"><span style={{ width: `${percent}%` }} /></span>
                                <span className="pr-bar__count">{count}</span>
                            </button>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
