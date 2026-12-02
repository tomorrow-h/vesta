import { useTranslations } from '../../../../admin/tailadmin/i18n'
import TextField from '../../../../components/admin/text-field'
import SingleImageUpload from '../../../../components/common/SingleImageUpload.jsx'
import SectionCard from './SectionCard.jsx'

export default function BannerSection({ value, file, showImage, onChange, onFileChange, onSubmit, action }) {
    const t = useTranslations('contentAdmin.home')
    const change = event => onChange({ ...value, [event.target.name]: event.target.value })

    return (
        <SectionCard
            icon="▣"
            title={t('bannerSection')}
            description={t('bannerSectionHelp')}
            onSubmit={onSubmit}
            action={action}
            submitLabel={t('saveBanner')}
            savingLabel={t('saving')}
        >
            <TextField id="title" label={t('bannerTitle')} value={value.title} onChange={change}
                maxLength={250} required disabled={action.busy} error={action.fieldErrors.title} placeholder={t('bannerTitlePlaceholder')} />
            <TextField id="description" label={t('bannerDescription')} value={value.description} onChange={change}
                multiline rows={3} maxLength={500} disabled={action.busy} placeholder={t('bannerDescriptionPlaceholder')} />
            {showImage ? <SingleImageUpload
                label={t('bannerImage')}
                value={value.bannerImage}
                file={file}
                disabled={action.busy}
                onChange={(nextFile, url) => {
                    onFileChange(nextFile)
                    onChange({ ...value, bannerImage: url })
                }}
            /> : <p className="admin-text-muted text-sm">{t('sharedBannerImage')}</p>}
        </SectionCard>
    )
}
