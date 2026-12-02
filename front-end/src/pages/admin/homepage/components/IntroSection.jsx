import { useTranslations } from '../../../../admin/tailadmin/i18n'
import TextField from '../../../../components/admin/text-field'
import SectionCard from './SectionCard.jsx'

export default function IntroSection({ value, onChange, onSubmit, action }) {
    const t = useTranslations('contentAdmin.home')

    return (
        <SectionCard
            icon="¶"
            title={t('introduction')}
            description={t('introductionHelp')}
            onSubmit={onSubmit}
            action={action}
            submitLabel={t('saveIntro')}
            savingLabel={t('saving')}
        >
            <TextField id="introduction" label={t('introContent')} value={value}
                onChange={event => onChange(event.target.value)} multiline rows={6} maxLength={3000}
                disabled={action.busy} hint={t('paragraphHint')} />
        </SectionCard>
    )
}
