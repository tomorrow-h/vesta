import { useEffect, useMemo, useState } from 'react'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { Card } from '../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import SearchField from '../../../components/admin/search-field'
import SelectField from '../../../components/admin/select-field'
import Toolbar from '../../../components/admin/toolbar'
import Pagination from '../../../components/admin/pagination'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import ConfirmDeleteDialog from '../../../components/admin/ConfirmDeleteDialog.jsx'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { newsService, displayPost } from '../../../services/newsService.js'
import { NEWS_STATUS } from '../../../config/content.js'
import { ROUTES } from '../../../routes/paths'
import NewsTable from './components/NewsTable.jsx'
import './NewsManagement.css'

const PAGE_SIZE = 8

export default function NewsManagement() {
    const t = useTranslations('contentAdmin.news')
    const [posts, setPosts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [page, setPage] = useState(1)
    const [deleting, setDeleting] = useState(null)
    const deleteAction = useAsyncAction()

    async function reload() {
        const response = await newsService.listAdminPosts()
        setPosts((response.data.items || []).map(displayPost))
    }

    useEffect(() => {
        const controller = new AbortController()
        Promise.all([
            newsService.listAdminPosts(controller.signal),
            newsService.listAdminCategories(controller.signal),
        ])
            .then(([list, groups]) => {
                setPosts((list.data.items || []).map(displayPost))
                setCategories(groups.data.items || [])
            })
            .catch(e => { if (e.name !== 'AbortError') setError(e.message) })
            .finally(() => setLoading(false))
        return () => controller.abort()
    }, [])

    const filtered = useMemo(() => {
        const keyword = search.trim().toLocaleLowerCase()
        return posts
            .filter(post => (!status || post.status === status) &&
                (!categoryId || String(post.categoryId ?? '') === categoryId) &&
                `${post.title} ${post.excerpt} ${post.slug}`.toLocaleLowerCase().includes(keyword))
            .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    }, [posts, search, status, categoryId])

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
    const currentPage = Math.min(page, Math.max(1, totalPages))
    const pagePosts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const countBy = value => posts.filter(post => post.status === value).length

    async function remove() {
        const ok = await deleteAction.run(async () => {
            await newsService.deletePost(deleting.id)
            await reload()
        })
        if (ok) setDeleting(null)
    }

    function resetFilters() {
        setSearch('')
        setStatus('')
        setCategoryId('')
        setPage(1)
    }

    return (
        <ManagementPage
            className="news-management"
            title={t('title')}
            description={t('description')}
        >
            <FeedbackAlert type="error">{error}</FeedbackAlert>
            <Card>
                <Toolbar className="content-toolbar--three">
                    <SearchField
                        label={t('searchLabel')}
                        placeholder={t('searchPlaceholder')}
                        value={search}
                        onChange={event => { setSearch(event.target.value); setPage(1) }}
                    />
                    <SelectField label={t('category')} value={categoryId}
                        onChange={event => { setCategoryId(event.target.value); setPage(1) }}>
                        <option value="">{t('allCategories')}</option>
                        {categories.map(category => (
                            <option key={category.id} value={String(category.id)}>{category.name}</option>
                        ))}
                    </SelectField>
                    <SelectField label={t('statusLabel')} value={status}
                        onChange={event => { setStatus(event.target.value); setPage(1) }}>
                        <option value="">{t('allStatuses')}</option>
                        {Object.values(NEWS_STATUS).map(value => (
                            <option key={value} value={value}>{t(`status.${value}`)}</option>
                        ))}
                    </SelectField>
                    <Button type="button" variant="outline" onClick={resetFilters}>{t('reset')}</Button>
                </Toolbar>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                        {[
                            ['total', posts.length],
                            ...Object.values(NEWS_STATUS).map(value => [value, countBy(value)]),
                        ].map(([key, count]) => (
                            <div key={key} className="min-w-24">
                                <span className="block text-sm text-gray-500 dark:text-gray-400">{t(`metrics.${key}`)}</span>
                                <strong className="block text-xl font-semibold tabular-nums text-gray-800 dark:text-white/90">{count}</strong>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <LinkButton to={ROUTES.ADMIN_NEWS_CATEGORIES} variant="outline">{t('manageCategories')}</LinkButton>
                        <LinkButton to={ROUTES.ADMIN_NEWS_NEW}>＋ {t('add')}</LinkButton>
                    </div>
                </div>
                <NewsTable
                    posts={pagePosts}
                    categories={categories}
                    loading={loading}
                    onDelete={post => { deleteAction.reset(); setDeleting(post) }}
                />
                <div className="content-pagination">
                    <span>{t('showing', { count: pagePosts.length, total: filtered.length })}</span>
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
                </div>
            </Card>
            <ConfirmDeleteDialog
                open={deleting !== null}
                title={t('deleteTitle', { title: deleting?.title ?? '' })}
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
