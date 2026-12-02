import { useEffect, useState } from 'react'
import { useTranslations } from '../../admin/tailadmin/i18n'
import Pagination from '../../components/common/Pagination'
import NewsCard from '../../components/public/NewsCard.jsx'
import PageHeading from '../../components/common/PageHeading.jsx'
import { newsService, displayPost } from '../../services/newsService.js'
import '../../components/common/site.css'
import './News.css'

const PAGE_SIZE = 6

export default function News() {
    const t = useTranslations('site.news')
    const [postsData, setPostsData] = useState([])
    const [categories, setCategories] = useState([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(true)
    const [pagination, setPagination] = useState({ page: 1, totalPages: 0 })
    const [search, setSearch] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [page, setPage] = useState(1)

    useEffect(() => {
        let active = true
        newsService.listCategories()
            .then(groups => { if (active) setCategories(groups.data.items || []) })
            .catch(() => { if (active) setCategories([]) })
        return () => { active = false }
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller
        setLoading(true)
        setError('')
        newsService.listPosts({ page, limit: PAGE_SIZE, search: search.trim(), category_id: categoryId }, signal)
            .then(({ data }) => {
                if (signal.aborted) return
                setPostsData(data.items.map(displayPost))
                setPagination(data.pagination)
            })
            .catch(error => { if (!signal.aborted) setError(error.message) })
            .finally(() => { if (!signal.aborted) setLoading(false) })
        return () => controller.abort()
    }, [page, search, categoryId])

    return (
        <div className="site-page site-news-page">
            <div className="site-container">
                <PageHeading
                    eyebrow={t('eyebrow')}
                    title={t('title')}
                    description={t('description')}
                />
                <div className="site-news-toolbar">
                    <input
                        className="site-control site-news-toolbar__search"
                        type="search"
                        aria-label={t('searchLabel')}
                        placeholder={t('searchPlaceholder')}
                        value={search}
                        onChange={event => {
                            setSearch(event.target.value)
                            setPage(1)
                        }}
                    />
                    <select
                        className="site-control site-news-toolbar__select"
                        aria-label={t('filterCategory')}
                        value={categoryId}
                        onChange={event => {
                            setCategoryId(event.target.value)
                            setPage(1)
                        }}
                    >
                        <option value="">{t('allCategories')}</option>
                        {categories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
                {error ? <p className="site-error" role="alert">{error}</p> : loading ? (
                    <p className="site-empty" role="status">{t('loadingPost')}</p>
                ) : postsData.length ? (
                    <div className="site-card-grid">
                        {postsData.map(post => (
                            <NewsCard
                                key={post.id}
                                post={post}
                                category={categories.find(
                                    category => String(category.id) === String(post.categoryId),
                                )?.name}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="site-empty">{t('noResults')}</p>
                )}
                {!error && !loading && <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={setPage}
                />}
            </div>
        </div>
    )
}
