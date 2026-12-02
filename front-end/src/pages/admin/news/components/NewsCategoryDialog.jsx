import { useEffect, useState } from 'react'
import { useTranslations } from '../../../../admin/tailadmin/i18n'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../../../admin/tailadmin/components/ui/dialog'
import { Button } from '../../../../admin/tailadmin/components/ui/button'
import TextField from '../../../../components/admin/text-field'
import SelectField from '../../../../components/admin/select-field'
import FeedbackAlert from '../../../../components/admin/feedback-alert'
import useAsyncAction from '../../../../hooks/useAsyncAction.js'
import { makeSlug, newsService } from '../../../../services/newsService.js'
import { NEWS_CATEGORY_STATUS } from '../../../../config/content.js'

const EMPTY = { name: '', slug: '', description: '', sortOrder: 0, status: NEWS_CATEGORY_STATUS.ACTIVE }

/** Dialog thêm / sửa danh mục tin tức. `category` null = đóng, {} = thêm mới. */
export default function NewsCategoryDialog({ category, onClose, onSaved }) {
    const t = useTranslations('contentAdmin.newsCategories')
    const [form, setForm] = useState(EMPTY)
    const [slugTouched, setSlugTouched] = useState(false)
    const save = useAsyncAction()
    const isEdit = Boolean(category?.id)
    const { reset } = save

    useEffect(() => {
        if (!category) return
        setForm({ ...EMPTY, ...category, description: category.description ?? '' })
        setSlugTouched(Boolean(category.id))
        reset()
    }, [category, reset])

    function change(event) {
        const { name, value } = event.target
        setForm(current => ({
            ...current,
            [name]: value,
            ...(name === 'name' && !slugTouched ? { slug: makeSlug(value) } : {}),
        }))
    }

    async function submit(event) {
        event.preventDefault()
        const ok = await save.run(() => newsService.saveCategory({
            name: form.name.trim(),
            slug: makeSlug(form.slug || form.name),
            description: form.description.trim(),
            sortOrder: Number(form.sortOrder) || 0,
            status: form.status,
        }, category?.id))
        if (ok) await onSaved()
    }

    // Chỉ mount khi mở (xem ConfirmDeleteDialog).
    if (!category) return null

    return (
        <Dialog open onOpenChange={open => { if (!open && !save.busy) onClose() }}>
            <DialogContent className="admin-editor-dialog sm:max-w-lg" showCloseButton={false}>
                <form className="admin-editor-layout" onSubmit={submit} noValidate>
                    <div className="admin-editor-header">
                        <DialogTitle>{isEdit ? t('editTitle') : t('addTitle')}</DialogTitle>
                        <DialogDescription>{t('dialogHelp')}</DialogDescription>
                    </div>
                    <div className="admin-editor-body content-section-card__form">
                        <TextField id="name" label={t('name')} value={form.name} onChange={change}
                            maxLength={150} required placeholder={t('namePlaceholder')} />
                        <TextField id="slug" label={t('slug')} value={form.slug}
                            onChange={event => { setSlugTouched(true); change(event) }} maxLength={180} required />
                        <TextField id="description" label={t('descriptionLabel')} value={form.description}
                            onChange={change} multiline rows={3} />
                        <div className="content-field-grid">
                            <TextField id="sortOrder" type="number" label={t('sortOrder')} value={String(form.sortOrder)} onChange={change} />
                            <SelectField label={t('statusLabel')} value={form.status}
                                onChange={event => setForm(current => ({ ...current, status: event.target.value }))}>
                                <option value={NEWS_CATEGORY_STATUS.ACTIVE}>{t('visible')}</option>
                                <option value={NEWS_CATEGORY_STATUS.INACTIVE}>{t('hidden')}</option>
                            </SelectField>
                        </div>
                        <FeedbackAlert type="error">{save.error}</FeedbackAlert>
                    </div>
                    <div className="admin-editor-footer">
                        <Button type="button" variant="outline" onClick={onClose} disabled={save.busy}>{t('cancel')}</Button>
                        <Button type="submit" disabled={save.busy || !form.name.trim()}>
                            {save.busy ? t('saving') : isEdit ? t('save') : t('add')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
