import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { useAuth } from '../../../contexts/AuthContext.jsx'
import { ROUTES } from '../../../routes/paths'
import { REVIEW_MAX_LENGTH, reviewService } from '../../../services/reviewService.js'
import StarRatingInput from '../../common/StarRatingInput.jsx'

/** Form gửi / sửa đánh giá. Mỗi tài khoản có một đánh giá cho mỗi sản phẩm. */
export default function ReviewForm({ productId, myReview, onSubmitted }) {
    const t = useTranslations('site.reviews')
    const { user } = useAuth()
    const location = useLocation()
    const [rating, setRating] = useState(0)
    const [content, setContent] = useState('')
    const [editing, setEditing] = useState(false)
    const [sending, setSending] = useState(false)
    const [feedback, setFeedback] = useState(null)

    useEffect(() => {
        setRating(myReview?.rating || 0)
        setContent(myReview?.content || '')
        setEditing(!myReview)
    }, [myReview])

    if (!user) {
        return (
            <div className="pr-card pr-login">
                <p>{t('loginPrompt')}</p>
                <Link className="pr-button" to={ROUTES.LOGIN} state={{ from: location }}>{t('login')}</Link>
            </div>
        )
    }

    async function submit(event) {
        event.preventDefault()
        if (sending || !content.trim()) return
        if (!rating) {
            setFeedback({ type: 'error', text: t('ratingRequired') })
            return
        }
        setSending(true)
        setFeedback(null)
        try {
            await reviewService.submitReview(productId, { rating, content: content.trim() })
            setFeedback({ type: 'success', text: t('submitted') })
            void onSubmitted()
        } catch (error) {
            const errors = error.data?.data?.errors
            setFeedback({ type: 'error', text: Object.values(errors ?? {})[0] || error.message })
        } finally {
            setSending(false)
        }
    }

    if (myReview && !editing) {
        return (
            <div className="pr-card">
                <h3 className="pr-card__title">{t('yourReview')}</h3>
                <span className={`pr-status pr-status--${myReview.status}`}>{t(`status.${myReview.status}`)}</span>
                <p className="pr-card__quote">“{myReview.content}”</p>
                {feedback && <p className={`pr-feedback pr-feedback--${feedback.type}`} role="status">{feedback.text}</p>}
                <button type="button" className="pr-button pr-button--ghost" onClick={() => { setEditing(true); setFeedback(null) }}>
                    {t('editReview')}
                </button>
            </div>
        )
    }

    const getLabel = star => t(`levels.${star}`)

    return (
        <form className="pr-card pr-form" onSubmit={submit} noValidate>
            <h3 className="pr-card__title">{myReview ? t('editTitle') : t('formTitle')}</h3>
            <p className="pr-muted">{t('postingAs', { name: user.fullName || user.email || '' })}</p>
            <StarRatingInput legend={t('yourRating')} value={rating} onChange={setRating} getLabel={getLabel} disabled={sending} />
            <label className="pr-label" htmlFor="review-content">{t('content')}</label>
            <textarea
                id="review-content"
                className="pr-textarea"
                rows={4}
                maxLength={REVIEW_MAX_LENGTH}
                placeholder={t('contentPlaceholder')}
                value={content}
                onChange={event => setContent(event.target.value)}
                disabled={sending}
                required
            />
            <div className="pr-form__meta">
                <span className="pr-muted">{t('moderationNote')}</span>
                <span className="pr-muted">{content.length}/{REVIEW_MAX_LENGTH}</span>
            </div>
            {feedback && <p className={`pr-feedback pr-feedback--${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.text}</p>}
            <div className="pr-form__actions">
                {myReview && (
                    <button type="button" className="pr-button pr-button--ghost" onClick={() => setEditing(false)} disabled={sending}>
                        {t('cancel')}
                    </button>
                )}
                <button type="submit" className="pr-button" disabled={sending || !content.trim()}>
                    {sending ? t('sending') : t('submit')}
                </button>
            </div>
        </form>
    )
}
