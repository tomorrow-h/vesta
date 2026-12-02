import ActionButton from "@/components/admin/action-button";
import { useEffect, useState } from 'react'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { Card } from '../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import { TableCell, TableRow } from '../../../admin/tailadmin/components/ui/table'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import ContentTable from '../../../components/admin/content-table'
import StatusBadge from '../../../components/admin/status-badge'
import Pagination from '../../../components/admin/pagination'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import ConfirmDeleteDialog from '../../../components/admin/ConfirmDeleteDialog.jsx'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { newsService } from '../../../services/newsService.js'
import { NEWS_CATEGORY_STATUS } from '../../../config/content.js'
import { ROUTES } from '../../../routes/paths'
import NewsCategoryDialog from './components/NewsCategoryDialog.jsx'
import './NewsManagement.css'

const PAGE_SIZE = 10

export default function NewsCategories() {
    const t = useTranslations('contentAdmin.newsCategories')
    const [categories, setCategories] = useState([])
    const [postCounts, setPostCounts] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [page, setPage] = useState(1)
    const [editing, setEditing] = useState(null)
    const [deleting, setDeleting] = useState(null)
    const rowAction = useAsyncAction()
    const deleteAction = useAsyncAction()

    async function reload() {
        const response = await newsService.listAdminCategories()
        setCategories(response.data.items ?? [])
    }

    useEffect(() => {
        const controller = new AbortController()
        Promise.all([
            newsService.listAdminCategories(controller.signal),
            newsService.listAdminPosts(controller.signal),
        ])
            .then(([groups, posts]) => {
                setCategories(groups.data.items ?? [])
                const counts = {}
                for (const post of posts.data.items ?? []) {
                    if (post.categoryId) counts[post.categoryId] = (counts[post.categoryId] || 0) + 1
                }
                setPostCounts(counts)
            })
            .catch(e => { if (e.name !== 'AbortError') setError(e.message) })
            .finally(() => setLoading(false))
        return () => controller.abort()
    }, [])

    const sorted = [...categories].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name))
    const totalPages = Math.ceil(sorted.length / PAGE_SIZE)
    const currentPage = Math.min(page, Math.max(1, totalPages))
    const pageItems = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const activeCount = categories.filter(item => item.status === NEWS_CATEGORY_STATUS.ACTIVE).length

    function toggle(category) {
        void rowAction.run(async () => {
            await newsService.saveCategory({
                ...category,
                status: category.status === NEWS_CATEGORY_STATUS.ACTIVE
                    ? NEWS_CATEGORY_STATUS.INACTIVE
                    : NEWS_CATEGORY_STATUS.ACTIVE,
            }, category.id)
            await reload()
        })
    }

    async function remove() {
        const ok = await deleteAction.run(async () => {
            await newsService.deleteCategory(deleting.id)
            await reload()
        })
        if (ok) setDeleting(null)
    }

    const columns = [
        { key: 'name', label: t('category') },
        { key: 'slug', label: t('slug') },
        { key: 'posts', label: t('posts') },
        { key: 'order', label: t('sortOrder') },
        { key: 'status', label: t('statusLabel') },
        { key: 'actions', label: t('actions'), className: 'content-table__actions' },
    ]

    return (
        <ManagementPage
            className="news-categories"
            title={t('title')}
            description={t('description')}
        >
            <FeedbackAlert type="error">{error || rowAction.error}</FeedbackAlert>
            <Card>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                        {[
                            ['total', categories.length],
                            ['active', activeCount],
                            ['inactive', categories.length - activeCount],
                        ].map(([key, count]) => (
                            <div key={key} className="min-w-24">
                                <span className="block text-sm text-gray-500 dark:text-gray-400">{t(`metrics.${key}`)}</span>
                                <strong className="block text-xl font-semibold tabular-nums text-gray-800 dark:text-white/90">{count}</strong>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <LinkButton to={ROUTES.ADMIN_NEWS} variant="outline">{t('backToNews')}</LinkButton>
                        <Button onClick={() => setEditing({})}>＋ {t('add')}</Button>
                    </div>
                </div>
                <ContentTable
                    columns={columns}
                    loading={loading}
                    loadingText={t('loading')}
                    isEmpty={!pageItems.length}
                    emptyTitle={t('empty')}
                    emptyText={t('emptyHint')}
                    minWidth={760}
                >
                    {pageItems.map(category => (
                        <TableRow key={category.id}>
                            <TableCell>
                                <div className="content-cell-stack">
                                    <strong>{category.name}</strong>
                                    {category.description && <span className="content-clamp">{category.description}</span>}
                                </div>
                            </TableCell>
                            <TableCell><code className="content-code">{category.slug}</code></TableCell>
                            <TableCell>{postCounts[category.id] || 0}</TableCell>
                            <TableCell>{category.sortOrder ?? 0}</TableCell>
                            <TableCell>
                                <StatusBadge status={category.status}>
                                    {category.status === NEWS_CATEGORY_STATUS.ACTIVE ? t('visible') : t('hidden')}
                                </StatusBadge>
                            </TableCell>
                            <TableCell className="content-table__actions">
                                <div className="admin-row-actions">
                                  <ActionButton action="edit" label={t('edit')} onClick={() => setEditing(category)} />
                                  <ActionButton
                                    action={category.status === NEWS_CATEGORY_STATUS.ACTIVE ? 'hide' : 'show'}
                                    label={category.status === NEWS_CATEGORY_STATUS.ACTIVE ? t('hide') : t('show')}
                                    disabled={rowAction.busy}
                                    onClick={() => toggle(category)}
                                  />
                                  <ActionButton action="delete" label={t('delete')} onClick={() => { deleteAction.reset(); setDeleting(category) }} />
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </ContentTable>
                <div className="content-pagination">
                    <span>{t('showing', { count: pageItems.length, total: categories.length })}</span>
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
                </div>
            </Card>
            <NewsCategoryDialog
                category={editing}
                onClose={() => setEditing(null)}
                onSaved={async () => { setEditing(null); await reload() }}
            />
            <ConfirmDeleteDialog
                open={deleting !== null}
                title={t('deleteTitle', { name: deleting?.name ?? '' })}
                description={t('confirmDelete')}
                confirmLabel={t('delete')}
                cancelLabel={t('cancel')}
                busyLabel={t('deleting')}
                busy={deleteAction.busy}
                error={deleteAction.error}
                onClose={() => setDeleting(null)}
                onConfirm={remove}
            />
        </ManagementPage>
    )
}
