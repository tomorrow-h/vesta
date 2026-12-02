import { useCallback, useEffect, useState } from 'react'
import { useLocale, useTranslations } from '../../../../admin/tailadmin/i18n'
import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../../admin/tailadmin/components/ui/button'
import { TableCell, TableRow } from '../../../../admin/tailadmin/components/ui/table'
import ContentTable from '../../../../components/admin/content-table'
import StatusBadge from '../../../../components/admin/status-badge'
import UserCell from '../../../../components/admin/user-cell'
import SearchField from '../../../../components/admin/search-field'
import SelectField from '../../../../components/admin/select-field'
import Toolbar from '../../../../components/admin/toolbar'
import Pagination from '../../../../components/admin/pagination'
import FeedbackAlert from '../../../../components/admin/feedback-alert'
import ConfirmDeleteDialog from '../../../../components/admin/ConfirmDeleteDialog.jsx'
import StarRating from '../../../../components/common/StarRating.jsx'
import useAsyncAction from '../../../../hooks/useAsyncAction.js'
import useDebouncedValue from '../../../../hooks/useDebouncedValue.js'
import { reviewService } from '../../../../services/reviewService.js'
import { shortDate } from '../../../../services/newsService.js'
import { COMMENT_STATUS } from '../../../../config/content.js'
import { routeTo } from '../../../../routes/paths'
import ModerationActions from './ModerationActions.jsx'
import ModerationStats from './ModerationStats.jsx'

const PAGE_SIZE = 10

export default function ProductReviewsPanel() {
    const t = useTranslations('contentAdmin.comments')
    const locale = useLocale()
    const [reviews, setReviews] = useState([])
    const [counts, setCounts] = useState({})
    const [pagination, setPagination] = useState({ totalPages: 0, totalItems: 0 })
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [rating, setRating] = useState('')
    const [page, setPage] = useState(1)
    const [deleting, setDeleting] = useState(null)
    const keyword = useDebouncedValue(search.trim(), 300)
    const action = useAsyncAction()
    const deleteAction = useAsyncAction()

    const load = useCallback(async signal => {
        const response = await reviewService.listAdminReviews({ page, limit: PAGE_SIZE, search: keyword, status, rating }, signal)
        setReviews(response.data.items || [])
        setCounts(response.data.counts || {})
        setPagination(response.data.pagination || { totalPages: 0, totalItems: 0 })
    }, [page, keyword, status, rating])

    useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        load(controller.signal)
            .then(() => setLoadError(''))
            .catch(e => { if (e.name !== 'AbortError') setLoadError(e.message) })
            .finally(() => setLoading(false))
        return () => controller.abort()
    }, [load])

    function changeStatus(id, next) {
        void action.run(async () => {
            await reviewService.updateReviewStatus(id, next)
            await load()
        }, t(`changed.${next}`))
    }

    async function remove() {
        const ok = await deleteAction.run(async () => {
            await reviewService.deleteReview(deleting.id)
            await load()
        })
        if (ok) setDeleting(null)
    }

    function resetFilters() {
        setSearch('')
        setStatus('')
        setRating('')
        setPage(1)
    }

    const columns = [
        { key: 'author', label: t('author') },
        { key: 'review', label: t('review') },
        { key: 'product', label: t('product') },
        { key: 'date', label: t('date') },
        { key: 'status', label: t('statusLabel') },
        { key: 'actions', label: t('actions'), className: 'content-table__actions' },
    ]

    return (
        <>
            <FeedbackAlert type="error">{loadError || action.error}</FeedbackAlert>
            <FeedbackAlert type="success" onClose={action.reset} closeLabel={t('close')}>{action.success}</FeedbackAlert>
            <Card>
                <Toolbar className="content-toolbar--three">
                    <SearchField label={t('searchLabel')} placeholder={t('reviewSearchPlaceholder')} value={search}
                        onChange={event => { setSearch(event.target.value); setPage(1) }} />
                    <SelectField label={t('ratingFilter')} value={rating}
                        onChange={event => { setRating(event.target.value); setPage(1) }}>
                        <option value="">{t('allRatings')}</option>
                        {[5, 4, 3, 2, 1].map(value => (
                            <option key={value} value={String(value)}>{t('stars', { count: value })}</option>
                        ))}
                    </SelectField>
                    <SelectField label={t('statusFilter')} value={status}
                        onChange={event => { setStatus(event.target.value); setPage(1) }}>
                        <option value="">{t('all')}</option>
                        {Object.values(COMMENT_STATUS).map(value => (
                            <option key={value} value={value}>{t(`status.${value}`)}</option>
                        ))}
                    </SelectField>
                    <Button type="button" variant="outline" onClick={resetFilters}>{t('reset')}</Button>
                </Toolbar>
                <ModerationStats counts={counts} />
                <ContentTable columns={columns} loading={loading} loadingText={t('loading')}
                    isEmpty={!reviews.length} emptyTitle={t('emptyReviews')} emptyText={t('emptyHint')} minWidth={1000}>
                    {reviews.map(review => (
                        <TableRow key={review.id} className={review.status === COMMENT_STATUS.PENDING ? 'is-pending' : ''}>
                            <TableCell><UserCell name={review.name} /></TableCell>
                            <TableCell className="content-table__wide">
                                <div className="content-cell-stack">
                                    <StarRating value={review.rating} size={14} label={t('ratingValue', { rating: review.rating })} />
                                    <span className="content-clamp content-clamp--3" title={review.content}>{review.content}</span>
                                </div>
                            </TableCell>
                            <TableCell className="content-table__ref">
                                <a className="content-link" href={routeTo.productDetail(review.productId)} target="_blank" rel="noreferrer">
                                    {review.productName}
                                </a>
                            </TableCell>
                            <TableCell className="content-table__nowrap">{shortDate(review.date, locale)}</TableCell>
                            <TableCell>
                                <StatusBadge status={review.status}>{t(`status.${review.status}`, { defaultValue: review.status })}</StatusBadge>
                            </TableCell>
                            <TableCell className="content-table__actions">
                                <ModerationActions status={review.status} busy={action.busy}
                                    onChange={next => changeStatus(review.id, next)}
                                    onDelete={() => { deleteAction.reset(); setDeleting(review) }} />
                            </TableCell>
                        </TableRow>
                    ))}
                </ContentTable>
                <div className="content-pagination">
                    <span>{t('showing', { count: reviews.length, total: pagination.totalItems || 0 })}</span>
                    <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
                </div>
            </Card>
            <ConfirmDeleteDialog
                open={deleting !== null}
                title={t('deleteReviewTitle')}
                description={t('confirmDeleteReview')}
                confirmLabel={t('delete')}
                cancelLabel={t('cancel')}
                busyLabel={t('deleting')}
                busy={deleteAction.busy}
                error={deleteAction.error}
                onClose={() => setDeleting(null)}
                onConfirm={remove}
            />
        </>
    )
}
