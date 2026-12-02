import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import { Card } from '../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import TextField from '../../../components/admin/text-field'
import SelectField from '../../../components/admin/select-field'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import SingleImageUpload from '../../../components/common/SingleImageUpload.jsx'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { mediaService } from '../../../services/mediaService.js'
import { displayPost, makeSlug, newsService } from '../../../services/newsService.js'
import { NEWS_STATUS } from '../../../config/content.js'
import { ROUTES, routeTo } from '../../../routes/paths'
import './NewsManagement.css'

const EMPTY_FORM = {
    title: '', slug: '', categoryId: '', excerpt: '', content: '',
    cover: '', status: NEWS_STATUS.DRAFT, seoTitle: '', seoDescription: '',
}

export default function NewsEditor() {
    const t = useTranslations('contentAdmin.newsEditor')
    const { id } = useParams()
    const navigate = useNavigate()
    const [form, setForm] = useState(EMPTY_FORM)
    const [categories, setCategories] = useState([])
    const [imageFile, setImageFile] = useState(null)
    const [slugTouched, setSlugTouched] = useState(Boolean(id))
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const save = useAsyncAction()

    useEffect(() => {
        let active = true
        Promise.all([newsService.listAdminCategories(), id ? newsService.getAdminPost(id) : null])
            .then(([groups, post]) => {
                if (!active) return
                setCategories(groups.data.items || [])
                if (post) {
                    const item = displayPost(post.data.item)
                    setForm({ ...EMPTY_FORM, ...item, categoryId: item.categoryId ? String(item.categoryId) : '' })
                }
            })
            .catch(e => { if (active) setLoadError(e.message) })
            .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [id])

    function change(event) {
        const { name, value } = event.target
        setForm(current => ({
            ...current,
            [name]: value,
            // Tự sinh slug theo tiêu đề cho tới khi người dùng sửa slug.
            ...(name === 'title' && !slugTouched ? { slug: makeSlug(value) } : {}),
        }))
    }

    function submit(event) {
        event.preventDefault()
        void save.run(async () => {
            const slug = makeSlug(form.slug || form.title)
            if (!slug) throw new Error(t('invalidSlug'))
            let cover = form.cover
            if (imageFile) {
                const uploaded = await mediaService.uploadImage(imageFile, 'news')
                cover = uploaded.data.url
            }
            await newsService.savePost({
                title: form.title.trim(), slug, content: form.content.trim(),
                categoryId: form.categoryId ? Number(form.categoryId) : null, summary: form.excerpt.trim(),
                thumbnailImage: cover, status: form.status,
                metaTitle: form.seoTitle, metaDescription: form.seoDescription,
            }, id)
            void navigate(ROUTES.ADMIN_NEWS)
        })
    }

    const errors = save.fieldErrors
    const paragraphs = form.content.split(/\n\s*\n/).filter(part => part.trim()).length

    return (
        <ManagementPage
            className="news-editor"
            title={id ? t('editTitle') : t('addTitle')}
            description={t('description')}
            actions={
                <>
                    <LinkButton to={ROUTES.ADMIN_NEWS} variant="outline">← {t('backToList')}</LinkButton>
                    {id && <LinkButton to={routeTo.adminNewsSeo(id)} variant="outline">{t('seoSettings')}</LinkButton>}
                </>
            }
        >
            <FeedbackAlert type="error">{loadError}</FeedbackAlert>
            {loading ? <div className="content-loading" role="status">{t('loading')}</div> : (
                <form className="news-editor__layout" onSubmit={submit} noValidate>
                    <Card className="news-editor__main">
                        <TextField id="title" label={t('titleLabel')} value={form.title} onChange={change}
                            maxLength={250} required error={errors.title} placeholder={t('titlePlaceholder')} />
                        <div className="news-editor__slug">
                            <TextField id="slug" label={t('slugLabel')} value={form.slug}
                                onChange={event => { setSlugTouched(true); change(event) }}
                                maxLength={280} placeholder={t('slugPlaceholder')} hint={t('slugHint')} />
                            <Button type="button" variant="outline" size="sm"
                                onClick={() => { setSlugTouched(false); setForm(current => ({ ...current, slug: makeSlug(current.title) })) }}>
                                {t('regenerateSlug')}
                            </Button>
                        </div>
                        <TextField id="excerpt" label={t('excerpt')} value={form.excerpt} onChange={change}
                            multiline rows={3} maxLength={1000} hint={t('excerptHint')} />
                        <TextField id="content" className="news-editor__content" label={t('contentLabel')} value={form.content}
                            onChange={change} multiline rows={16} required error={errors.content}
                            hint={t('contentHint', { count: paragraphs })} />
                    </Card>
                    <aside className="news-editor__aside">
                        <Card size="sm" className="news-editor__panel">
                            <h3>{t('publishPanel')}</h3>
                            <SelectField label={t('statusLabel')} name="status" value={form.status} onChange={event => change({ target: { name: 'status', value: event.target.value } })}>
                                {Object.values(NEWS_STATUS).map(value => (
                                    <option key={value} value={value}>{t(`status.${value}`)}</option>
                                ))}
                            </SelectField>
                            <SelectField label={t('category')} name="categoryId" value={form.categoryId} onChange={event => change({ target: { name: 'categoryId', value: event.target.value } })}>
                                <option value="">{t('uncategorized')}</option>
                                {categories.map(category => (
                                    <option key={category.id} value={String(category.id)}>{category.name}</option>
                                ))}
                            </SelectField>
                            <p className="content-muted">{t(`statusHint.${form.status}`)}</p>
                            <FeedbackAlert type="error">{save.error}</FeedbackAlert>
                            <div className="news-editor__buttons">
                                <LinkButton to={ROUTES.ADMIN_NEWS} variant="outline">{t('cancel')}</LinkButton>
                                <Button type="submit" disabled={save.busy}>{save.busy ? t('saving') : t('save')}</Button>
                            </div>
                        </Card>
                        <Card size="sm" className="news-editor__panel">
                            <h3>{t('coverImage')}</h3>
                            <SingleImageUpload
                                label={t('coverImage')}
                                value={form.cover}
                                file={imageFile}
                                disabled={save.busy}
                                onChange={(file, url) => {
                                    setImageFile(file)
                                    setForm(current => ({ ...current, cover: url }))
                                }}
                            />
                        </Card>
                    </aside>
                </form>
            )}
        </ManagementPage>
    )
}
