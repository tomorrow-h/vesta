import { useEffect, useMemo, useState } from 'react'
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
import useAsyncAction from '../../../../hooks/useAsyncAction.js'
import { newsService, shortDate } from '../../../../services/newsService.js'
import { COMMENT_STATUS } from '../../../../config/content.js'
import { routeTo } from '../../../../routes/paths'
import ModerationActions from './ModerationActions.jsx'
import ModerationStats from './ModerationStats.jsx'

const PAGE_SIZE = 10

export default function NewsCommentsPanel() {
    const t = useTranslations('contentAdmin.comments')
    const locale = useLocale()
    const [comments, setComments] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [page, setPage] = useState(1)
    const [deleting, setDeleting] = useState(null)
    const [loadError, setLoadError] = useState('')
    const action = useAsyncAction()
    const deleteAction = useAsyncAction()

    async function reload() {
        const response = await newsService.listAdminComments()
        setComments(response.data.items || [])
    }

    useEffect(() => {
        const controller = new AbortController()
        newsService.listAdminComments(controller.signal)
            .then(response => setComments(response.data.items || []))
            .catch(e => { if (e.name !== 'AbortError') setLoadError(e.message) })
            .finally(() => setLoading(false))
        return () => controller.abort()
    }, [])

    const counts = useMemo(() => comments.reduce((result, comment) => {
        result[comment.status] = (result[comment.status] || 0) + 1
        return result
    }, {}), [comments])

    const filtered = comments.filter(comment => {
        const text = `${comment.name} ${comment.content} ${comment.postTitle}`.toLocaleLowerCase()
        return (!status || comment.status === status) && text.includes(search.trim().toLocaleLowerCase())
    })
    const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
    const currentPage = Math.min(page, Math.max(1, totalPages))
    const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

    function changeStatus(id, next) {
        void action.run(async () => {
            await newsService.updateCommentStatus(id, next)
            await reload()
        }, t(`changed.${next}`))
    }

    async function remove() {
        const ok = await deleteAction.run(async () => {
            await newsService.deleteComment(deleting.id)
            await reload()
        })
        if (ok) setDeleting(null)
    }

    const columns = [
        { key: 'author', label: t('author') },
        { key: 'comment', label: t('comment') },
        { key: 'post', label: t('post') },
        { key: 'date', label: t('date') },
        { key: 'status', label: t('statusLabel') },
        { key: 'actions', label: t('actions'), className: 'content-table__actions' },
    ]

    return (
        <>
            <FeedbackAlert type="error">{loadError || action.error}</FeedbackAlert>
            <FeedbackAlert type="success" onClose={action.reset} closeLabel={t('close')}>{action.success}</FeedbackAlert>
            <Card>
                <Toolbar className="content-toolbar--two">
                    <SearchField label={t('searchLabel')} placeholder={t('searchPlaceholder')} value={search}
                        onChange={event => { setSearch(event.target.value); setPage(1) }} />
                    <SelectField label={t('statusFilter')} value={status}
                        onChange={event => { setStatus(event.target.value); setPage(1) }}>
                        <option value="">{t('all')}</option>
                        {Object.values(COMMENT_STATUS).map(value => (
                            <option key={value} value={value}>{t(`status.${value}`)}</option>
                        ))}
                    </SelectField>
                    <Button type="button" variant="outline" onClick={() => { setSearch(''); setStatus(''); setPage(1) }}>
                        {t('reset')}
                    </Button>
                </Toolbar>
                <ModerationStats counts={counts} />
                <ContentTable columns={columns} loading={loading} loadingText={t('loading')}
                    isEmpty={!pageItems.length} emptyTitle={t('empty')} emptyText={t('emptyHint')} minWidth={980}>
                    {pageItems.map(comment => (
                        <TableRow key={comment.id} className={comment.status === COMMENT_STATUS.PENDING ? 'is-pending' : ''}>
                            <TableCell><UserCell name={comment.name} /></TableCell>
                            <TableCell className="content-table__wide">
                                <span className="content-clamp content-clamp--3" title={comment.content}>{comment.content}</span>
                            </TableCell>
                            <TableCell className="content-table__ref">
                                {comment.postSlug ? (
                                    <a className="content-link" href={routeTo.newsDetail(comment.postSlug)} target="_blank" rel="noreferrer">
                                        {comment.postTitle}
                                    </a>
                                ) : <span className="content-muted">{comment.postTitle}</span>}
                            </TableCell>
                            <TableCell className="content-table__nowrap">{shortDate(comment.date, locale)}</TableCell>
                            <TableCell>
                                <StatusBadge status={comment.status}>{t(`status.${comment.status}`, { defaultValue: comment.status })}</StatusBadge>
                            </TableCell>
                            <TableCell className="content-table__actions">
                                <ModerationActions status={comment.status} busy={action.busy}
                                    onChange={next => changeStatus(comment.id, next)}
                                    onDelete={() => { deleteAction.reset(); setDeleting(comment) }} />
                            </TableCell>
                        </TableRow>
                    ))}
                </ContentTable>
                <div className="content-pagination">
                    <span>{t('showing', { count: pageItems.length, total: filtered.length })}</span>
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
                </div>
            </Card>
            <ConfirmDeleteDialog
                open={deleting !== null}
                title={t('deleteTitle')}
                description={t('confirmDelete')}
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
