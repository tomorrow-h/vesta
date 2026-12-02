import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { useAuth } from '../../../contexts/AuthContext.jsx'
import { reviewService } from '../../../services/reviewService.js'
import ReviewSummary from './ReviewSummary.jsx'
import ReviewForm from './ReviewForm.jsx'
import ReviewList from './ReviewList.jsx'
import './ProductReviews.css'

const PAGE_SIZE = 5
const EMPTY_SUMMARY = { average: 0, total: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } }

/** Khu vực "Đánh giá và bình luận" trong trang chi tiết sản phẩm. */
export default function ProductReviews({ productId }) {
    const t = useTranslations('site.reviews')
    const { user } = useAuth()
    const [items, setItems] = useState([])
    const [summary, setSummary] = useState(EMPTY_SUMMARY)
    const [myReview, setMyReview] = useState(null)
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(0)
    const [state, setState] = useState('loading')
    const [loadingMore, setLoadingMore] = useState(false)
    const [ratingFilter, setRatingFilter] = useState(0)

    const load = useCallback(async (targetPage, append, signal) => {
        const response = await reviewService.listProductReviews(productId, { page: targetPage, limit: PAGE_SIZE }, signal)
        const data = response.data
        setItems(current => append ? [...current, ...(data.items || [])] : (data.items || []))
        setSummary(data.summary || EMPTY_SUMMARY)
        setMyReview(data.myReview || null)
        setPage(targetPage)
        setTotalPages(data.pagination?.totalPages || 0)
    }, [productId])

    useEffect(() => {
        const controller = new AbortController()
        setState('loading')
        load(1, false, controller.signal)
            .then(() => setState('ready'))
            .catch(error => { if (error.name !== 'AbortError') setState('error') })
        return () => controller.abort()
        // Đăng nhập / đăng xuất thay đổi myReview.
    }, [load, user?.id])

    async function loadMore() {
        setLoadingMore(true)
        try {
            await load(page + 1, true)
        } catch {
            setState('error')
        } finally {
            setLoadingMore(false)
        }
    }

    const visibleItems = ratingFilter ? items.filter(item => item.rating === ratingFilter) : items

    return (
        <section className="pd-comments pr-section" aria-labelledby="product-reviews-title">
            <div className="pd-section-heading">
                <span>{t('eyebrow')}</span>
                <h2 id="product-reviews-title">{t('title')}</h2>
            </div>

            {state === 'loading' && <p className="pr-muted">{t('loading')}</p>}
            {state === 'error' && <p className="pr-error" role="alert">{t('loadError')}</p>}

            {state === 'ready' && (
                <div className="pr-layout">
                    <aside className="pr-aside">
                        <ReviewSummary
                            summary={summary}
                            activeRating={ratingFilter}
                            onSelectRating={value => setRatingFilter(current => current === value ? 0 : value)}
                        />
                        <ReviewForm
                            productId={productId}
                            myReview={myReview}
                            onSubmitted={() => load(1, false).catch(() => setState('error'))}
                        />
                    </aside>
                    <div className="pr-main">
                        {ratingFilter > 0 && (
                            <div className="pr-filter-note">
                                <span>{t('filteredBy', { rating: ratingFilter })}</span>
                                <button type="button" onClick={() => setRatingFilter(0)}>{t('clearFilter')}</button>
                            </div>
                        )}
                        <ReviewList items={visibleItems} />
                        {page < totalPages && (
                            <button type="button" className="pr-more" onClick={loadMore} disabled={loadingMore}>
                                {loadingMore ? t('loadingMore') : t('loadMore')}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </section>
    )
}
