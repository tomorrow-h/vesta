import ActionButton from "@/components/admin/action-button";
import { useTranslations } from '../../../../admin/tailadmin/i18n'
import { COMMENT_STATUS } from '../../../../config/content.js'


export default function ModerationActions({ status, busy, onChange, onDelete }) {
    const t = useTranslations('contentAdmin.comments')

    return (
        <div className="admin-row-actions">
          <ActionButton
            action={status === COMMENT_STATUS.APPROVED ? 'hide' : 'approve'}
            label={status === COMMENT_STATUS.APPROVED ? t('hide') : t('approve')}
            disabled={busy}
            onClick={() => onChange(status === COMMENT_STATUS.APPROVED ? COMMENT_STATUS.HIDDEN : COMMENT_STATUS.APPROVED)}
          />
          <ActionButton action="delete" label={t('delete')} disabled={busy} onClick={onDelete} />
        </div>
    )
}
