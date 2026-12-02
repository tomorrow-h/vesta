import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { useTranslations } from '../../../../admin/tailadmin/i18n'

/** Bản xem trước banner trang chủ, cập nhật theo nội dung đang nhập. */
export default function HomePreview({ banner, image, introduction }) {
    const t = useTranslations('contentAdmin.home')
    const intro = introduction.split(/\n\s*\n/)[0]

    return (
        <Card className="home-preview" size="sm">
            <div className="home-preview__label">
                <span className="home-preview__dot" aria-hidden="true" />
                {t('livePreview')}
            </div>
            <div className="home-preview__hero">
                <div className="home-preview__copy">
                    <span>{t('previewEyebrow')}</span>
                    <strong>{banner.title || t('previewTitle')}</strong>
                    <p>{banner.description || t('previewDescription')}</p>
                    <div className="home-preview__buttons" aria-hidden="true"><i /><i /></div>
                </div>
                <div className="home-preview__image">
                    {image ? <img src={image} alt={t('bannerPreview')} /> : <span>VESTA</span>}
                </div>
            </div>
            {intro && <p className="home-preview__intro">{intro}</p>}
        </Card>
    )
}
