import ActionButton from "@/components/admin/action-button";
import { useLocale, useTranslations } from '../../../../admin/tailadmin/i18n'
import { TableCell, TableRow } from '../../../../admin/tailadmin/components/ui/table'
import ContentTable from '../../../../components/admin/content-table'
import StatusBadge from '../../../../components/admin/status-badge'
import UserCell from '../../../../components/admin/user-cell'
import { shortDate } from '../../../../services/newsService.js'
import { routeTo } from '../../../../routes/paths'
import { CONTACT_STATUS } from '../../../../config/content.js'

export default function ContactTable({ contacts, loading }) {
    const t = useTranslations('contentAdmin.contacts')
    const locale = useLocale()
    const columns = [
        { key: 'sender', label: t('sender') },
        { key: 'subject', label: t('subject') },
        { key: 'date', label: t('date') },
        { key: 'status', label: t('statusLabel') },
        { key: 'actions', label: t('actions'), className: 'content-table__actions' },
    ]

    return (
        <ContentTable
            columns={columns}
            loading={loading}
            loadingText={t('loading')}
            isEmpty={!contacts.length}
            emptyTitle={t('empty')}
            emptyText={t('emptyHint')}
        >
            {contacts.map(contact => (
                <TableRow key={contact.id} className={contact.status === CONTACT_STATUS.UNREAD ? 'is-unread' : ''}>
                    <TableCell>
                        <UserCell name={contact.fullName} secondary={contact.email} />
                    </TableCell>
                    <TableCell>
                        <div className="content-cell-stack">
                            <strong title={contact.subject}>{contact.subject}</strong>
                            <span className="content-clamp" title={contact.message}>{contact.message}</span>
                        </div>
                    </TableCell>
                    <TableCell className="content-table__nowrap">{shortDate(contact.createdAt, locale)}</TableCell>
                    <TableCell>
                        <StatusBadge status={contact.status}>
                            {t(`status.${contact.status}`, { defaultValue: contact.status })}
                        </StatusBadge>
                    </TableCell>
                    <TableCell className="content-table__actions">
                        <ActionButton action="show" label={t('viewDetails')} to={routeTo.adminContactDetail(contact.id)} />
                    </TableCell>
                </TableRow>
            ))}
        </ContentTable>
    )
}
