import { useState } from 'react'
import './StarRating.css'

const STARS = [1, 2, 3, 4, 5]

/**
 * Chọn số sao bằng chuột hoặc bàn phím (radio group).
 * `getLabel(star)` trả về nhãn đã dịch cho từng mức sao.
 */
export default function StarRatingInput({ value, onChange, name = 'rating', size = 28, disabled = false, getLabel, legend }) {
    const [hovered, setHovered] = useState(0)
    const shown = hovered || value

    return (
        <fieldset className="star-input" style={{ '--star-size': `${size}px` }} disabled={disabled}>
            {legend && <legend className="star-input__legend">{legend}</legend>}
            <div className="star-input__stars" onMouseLeave={() => setHovered(0)}>
                {STARS.map(star => (
                    <label
                        key={star}
                        className={`star-input__star${star <= shown ? ' is-active' : ''}`}
                        onMouseEnter={() => setHovered(star)}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={star}
                            checked={value === star}
                            onChange={() => onChange(star)}
                        />
                        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                            <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
                        </svg>
                        <span className="star-input__sr">{getLabel ? getLabel(star) : star}</span>
                    </label>
                ))}
            </div>
            {shown > 0 && getLabel && <span className="star-input__caption" aria-hidden="true">{getLabel(shown)}</span>}
        </fieldset>
    )
}
