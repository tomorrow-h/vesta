import { useTranslations } from '../../../../admin/tailadmin/i18n'
import { COMMENT_STATUS } from '../../../../config/content.js'

export default function ModerationStats({ counts }) {
    const t = useTranslations('contentAdmin.comments')
    const total = Object.values(counts).reduce((sum, value) => sum + Number(value || 0), 0)
    const items = [
        ['total', total],
        [COMMENT_STATUS.PENDING, counts.pending || 0],
        [COMMENT_STATUS.APPROVED, counts.approved || 0],
        ['hiddenRejected', (counts.hidden || 0) + (counts.rejected || 0)],
    ]

    return (
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
            {items.map(([key, value]) => (
                <div key={key} className="min-w-24">
                    <span className="block text-sm text-gray-500 dark:text-gray-400">{t(`metrics.${key}`)}</span>
                    <strong className="block text-xl font-semibold tabular-nums text-gray-800 dark:text-white/90">{value}</strong>
                </div>
            ))}
        </div>
    )
}
