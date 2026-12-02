import { useEffect, useState } from 'react'
import { useTranslations, useLocale } from '../../../admin/tailadmin/i18n'
import { Link, useParams } from 'react-router'
import CommentForm from '../../../components/public/CommentForm.jsx'
import CommentList from '../../../components/public/CommentList.jsx'
import SiteButton from '../../../components/common/SiteButton.jsx'
import { displayPost, newsService, shortDate } from '../../../services/newsService.js'
import { ROUTES, routeTo } from '../../../routes/paths'
import '../../../components/common/site.css'
import '../News.css'

const RELATED_POSTS_LIMIT = 3
const COMMENTS_PAGE_SIZE = 10

export default function NewsDetail() {
  const t = useTranslations('site.news')
  const tc = useTranslations('site.comments')
  const locale = useLocale()
  const { id } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [commentPage, setCommentPage] = useState(1)
  const [commentTotal, setCommentTotal] = useState(0)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [commentsError, setCommentsError] = useState('')
  const [related, setRelated] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([newsService.getPost(id), newsService.listPosts(), newsService.listCategories()])
      .then(async ([detail, list, groups]) => {
        if (!active) return
        const current = displayPost(detail.data.item)
        const response = await newsService.listComments(current.id, 1, COMMENTS_PAGE_SIZE)
        if (!active) return
        setPost(current)
        setComments(response.data.items || [])
        setCommentPage(1)
        setCommentTotal(response.data.pagination?.totalItems ?? 0)
        setCommentsError('')
        setRelated((list.data.items || []).filter(item => item.id !== current.id).slice(0, RELATED_POSTS_LIMIT))
        setCategories(groups.data.items || [])
      })
      .catch(e => { if (active) setError(e.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  async function loadComments(targetPage, append = false) {
    setCommentsLoading(true)
    setCommentsError('')
    try {
      const response = await newsService.listComments(post.id, targetPage, COMMENTS_PAGE_SIZE)
      setComments(current => append ? [...current, ...(response.data.items || [])] : (response.data.items || []))
      setCommentPage(targetPage)
      setCommentTotal(response.data.pagination?.totalItems ?? 0)
    } catch (error) {
      setCommentsError(error.message)
    } finally {
      setCommentsLoading(false)
    }
  }

  useEffect(() => {
    if (!post) return
    const originalTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const originalDescription = meta?.getAttribute('content')
    document.title = post.metaTitle || post.title
    if (meta) meta.setAttribute('content', post.metaDescription || post.summary || '')
    return () => {
      document.title = originalTitle
      if (meta) {
        if (originalDescription === null) meta.removeAttribute('content')
        else meta.setAttribute('content', originalDescription)
      }
    }
  }, [post])

  if (loading) return <div className="site-page site-container site-section">{t('loadingPost')}</div>
  if (error || !post) return (
    <div className="site-page site-container site-section">
      <h1>{t('loadError')}</h1>
      <p className="site-error">{error || t('postNotFound')}</p>
      <Link className="site-text-link" to={ROUTES.NEWS}>← {t('backToNews')}</Link>
    </div>
  )

  const category = categories.find(item => item.id === post.categoryId)
  return (
    <div className="site-page site-article-page">
      <div className="site-container site-article-back">
        <Link className="site-text-link" to={ROUTES.NEWS}>← {t('news')}</Link>
      </div>
      <div className="site-container site-article-layout">
        <div className="site-article-layout__main">
          <article className="site-article">
            <div className="site-meta"><span>{category?.name || t('news')}</span><time>{shortDate(post.date, locale, t('unpublished'))}</time></div>
            <h1 className="site-article__title">{post.title}</h1>
            {post.cover && <img className="site-article__cover" src={post.cover} alt={post.title} />}
            <div className="site-article__content">
              {post.content.split(/\n\s*\n/).map((paragraph, index) => <p className="site-article__paragraph" key={index}>{paragraph}</p>)}
            </div>
          </article>
          <section className="site-comment-section">
            <h2 className="site-comment-section__title">{t('commentsCount', { count: commentTotal })}</h2>
            <CommentList comments={comments} />
            {commentsError && <p className="site-error" role="alert">{commentsError}</p>}
            {commentPage * COMMENTS_PAGE_SIZE < commentTotal && (
              <SiteButton variant="outline" size="small" disabled={commentsLoading}
                onClick={() => loadComments(commentPage + 1, true)}>
                {commentsLoading ? tc('loadingMore') : tc('loadMore')}
              </SiteButton>
            )}
            <CommentForm postId={post.id} onSubmitted={() => loadComments(1)} />
          </section>
        </div>
        <aside className="site-article-sidebar">
          <h3 className="site-article-sidebar__title">{t('relatedPosts')}</h3>
          {related.length ? related.map(item => (
            <Link className="site-article-sidebar__link" key={item.id} to={routeTo.newsDetail(item.slug)}>{item.title}</Link>
          )) : <p className="site-help">{t('noRelatedPosts')}</p>}
        </aside>
      </div>
    </div>
  )
}
