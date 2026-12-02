import './StarRating.css'

const STARS = [1, 2, 3, 4, 5]

function Star() {
    return (
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
    )
}

/**
 * Hiển thị số sao (hỗ trợ số lẻ, VD 4.4). Màu lấy từ `currentColor`
 * nên dùng được cả ở trang khách (tông gỗ) lẫn trang admin.
 */
export default function StarRating({ value = 0, size = 16, label, className = '' }) {
    const percent = Math.max(0, Math.min(5, Number(value) || 0)) / 5 * 100
    return (
        <span
            className={`star-rating ${className}`}
            style={{ '--star-size': `${size}px` }}
            role="img"
            aria-label={label}
        >
            <span className="star-rating__base">{STARS.map(star => <Star key={star} />)}</span>
            <span className="star-rating__fill" style={{ width: `${percent}%` }}>
                {STARS.map(star => <Star key={star} />)}
            </span>
        </span>
    )
}
