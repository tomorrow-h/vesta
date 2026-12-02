import { useTranslations } from '../../../../admin/tailadmin/i18n'

/** Mô phỏng kết quả tìm kiếm Google cho bài viết. */
export default function SeoPreview({ title, description, slug }) {
    const t = useTranslations('contentAdmin.newsSeo')
    const origin = typeof window === 'undefined' ? 'https://vesta.vn' : window.location.origin

    return (
        <div className="seo-preview" aria-label={t('previewLabel')}>
            <span className="seo-preview__url">{origin}/news/{slug || '…'}</span>
            <strong className="seo-preview__title">{title || t('previewTitleFallback')}</strong>
            <p className="seo-preview__description">{description || t('previewDescriptionFallback')}</p>
        </div>
    )
}
