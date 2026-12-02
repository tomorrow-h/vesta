import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { Card } from '../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import TextField from '../../../components/admin/text-field'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { displayPost, makeSlug, newsService } from '../../../services/newsService.js'
import { ROUTES, routeTo } from '../../../routes/paths'
import SeoPreview from './components/SeoPreview.jsx'
import './NewsManagement.css'

const TITLE_LIMIT = 60
const DESCRIPTION_LIMIT = 160

export default function NewsSeo() {
    const t = useTranslations('contentAdmin.newsSeo')
    const { id } = useParams()
    const navigate = useNavigate()
    const [post, setPost] = useState(null)
    const [form, setForm] = useState({ title: '', description: '', slug: '' })
    const [loadError, setLoadError] = useState('')
    const save = useAsyncAction()

    useEffect(() => {
        let active = true
        newsService.getAdminPost(id)
            .then(response => {
                if (!active) return
                const item = displayPost(response.data.item)
                setPost(item)
                setForm({ title: item.seoTitle, description: item.seoDescription, slug: item.slug })
            })
            .catch(e => { if (active) setLoadError(e.message) })
        return () => { active = false }
    }, [id])

    const change = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }))

    function submit(event) {
        event.preventDefault()
        void save.run(async () => {
            await newsService.savePost({
                title: post.title, slug: makeSlug(form.slug), content: post.content,
                summary: post.summary, thumbnailImage: post.thumbnailImage,
                categoryId: post.categoryId, status: post.status,
                metaTitle: form.title.trim(), metaDescription: form.description.trim(),
            }, id)
            void navigate(ROUTES.ADMIN_NEWS)
        })
    }

    const titleLength = (form.title || post?.title || '').length

    return (
        <ManagementPage
            className="news-seo"
            title={t('title')}
            description={post?.title || ''}
            actions={
                <>
                    <LinkButton to={ROUTES.ADMIN_NEWS} variant="outline">← {t('backToList')}</LinkButton>
                    <LinkButton to={routeTo.adminNewsEdit(id)} variant="outline">{t('editContent')}</LinkButton>
                </>
            }
        >
            <FeedbackAlert type="error">{loadError}</FeedbackAlert>
            {!post && !loadError && <div className="content-loading" role="status">{t('loading')}</div>}
            {post && (
                <div className="news-seo__layout">
                    <Card>
                        <form className="content-section-card__form" onSubmit={submit} noValidate>
                            <TextField id="title" label={t('metaTitle')} value={form.title} onChange={change}
                                maxLength={255} placeholder={post.title}
                                hint={titleLength > TITLE_LIMIT ? t('titleTooLong', { limit: TITLE_LIMIT }) : t('titleHint', { limit: TITLE_LIMIT })} />
                            <TextField id="description" label={t('metaDescription')} value={form.description} onChange={change}
                                multiline rows={4} maxLength={500} placeholder={post.summary || ''}
                                hint={t('descriptionHint', { limit: DESCRIPTION_LIMIT })} />
                            <TextField id="slug" label={t('slugRequired')} value={form.slug} onChange={change}
                                maxLength={280} required error={save.fieldErrors.slug} hint={t('help')} />
                            <FeedbackAlert type="error">{save.error}</FeedbackAlert>
                            <footer className="content-section-card__footer">
                                <Button type="submit" disabled={save.busy}>{save.busy ? t('saving') : t('save')}</Button>
                            </footer>
                        </form>
                    </Card>
                    <Card size="sm" className="news-seo__preview">
                        <h3>{t('previewLabel')}</h3>
                        <SeoPreview
                            title={form.title || post.title}
                            description={form.description || post.summary}
                            slug={makeSlug(form.slug)}
                        />
                        <ul className="news-seo__checks">
                            <li className={titleLength && titleLength <= TITLE_LIMIT ? 'is-ok' : ''}>{t('checkTitle', { limit: TITLE_LIMIT })}</li>
                            <li className={form.description && form.description.length <= DESCRIPTION_LIMIT ? 'is-ok' : ''}>{t('checkDescription', { limit: DESCRIPTION_LIMIT })}</li>
                            <li className={post.cover ? 'is-ok' : ''}>{t('checkImage')}</li>
                        </ul>
                    </Card>
                </div>
            )}
        </ManagementPage>
    )
}
