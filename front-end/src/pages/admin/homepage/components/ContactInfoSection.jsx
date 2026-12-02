import { useTranslations } from '../../../../admin/tailadmin/i18n'
import TextField from '../../../../components/admin/text-field'
import SectionCard from './SectionCard.jsx'

export default function ContactInfoSection({ value, onChange, onSubmit, action }) {
    const t = useTranslations('contentAdmin.home')
    const change = event => onChange({ ...value, [event.target.name]: event.target.value })
    const errors = action.fieldErrors

    return (
        <SectionCard
            icon="☎"
            title={t('contactInformation')}
            description={t('contactHelp')}
            onSubmit={onSubmit}
            action={action}
            submitLabel={t('saveContact')}
            savingLabel={t('saving')}
        >
            <TextField id="address" label={t('address')} value={value.address} onChange={change}
                maxLength={255} error={errors.address} placeholder={t('addressPlaceholder')} />
            <div className="content-field-grid">
                <TextField id="phone" type="tel" label={t('phone')} value={value.phone} onChange={change}
                    error={errors.phone} placeholder="028 1234 5678" />
                <TextField id="email" type="email" label={t('email')} value={value.email} onChange={change}
                    error={errors.email} placeholder="hello@vesta.vn" />
            </div>
            <TextField id="hours" label={t('hours')} value={value.hours} onChange={change}
                maxLength={255} error={errors.hours} placeholder={t('hoursPlaceholder')} />
        </SectionCard>
    )
}
