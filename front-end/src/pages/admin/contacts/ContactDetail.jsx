import ActionButton from "@/components/admin/action-button";
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useLocale, useTranslations } from '../../../admin/tailadmin/i18n'
import { Button } from '../../../admin/tailadmin/components/ui/button'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import ConfirmDeleteDialog from '../../../components/admin/ConfirmDeleteDialog.jsx'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { shortDate } from '../../../services/newsService.js'
import { siteContentService } from '../../../services/siteContentService.js'
import { CONTACT_STATUS } from '../../../config/content.js'
import { ROUTES } from '../../../routes/paths'
import ContactSenderCard from './components/ContactSenderCard.jsx'
import ContactMessageCard from './components/ContactMessageCard.jsx'
import ContactReplyCard from './components/ContactReplyCard.jsx'
import './ContactManagement.css'

export default function ContactDetail() {
    const t = useTranslations('contentAdmin.contactDetail')
    const locale = useLocale()
    const { id } = useParams()
    const navigate = useNavigate()
    const [contact, setContact] = useState(null)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [confirmDelete, setConfirmDelete] = useState(false)
    const statusAction = useAsyncAction()
    const replyAction = useAsyncAction()
    const deleteAction = useAsyncAction()

    const reload = useCallback(async () => {
        const response = await siteContentService.getContact(id)
        setContact(response.data)
    }, [id])

    useEffect(() => {
        let active = true
        setLoading(true)
        siteContentService.getContact(id)
            .then(response => { if (active) setContact(response.data) })
            .catch(e => { if (active) setLoadError(e.message) })
            .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [id])

    function changeStatus(status, message) {
        void statusAction.run(async () => {
            await siteContentService.updateContactStatus(id, status)
            await reload()
        }, message)
    }

    async function saveReply(reply) {
        return replyAction.run(async () => {
            await siteContentService.saveContactReply(id, reply)
            await reload()
        }, t('replySaved'))
    }

    async function remove() {
        const ok = await deleteAction.run(() => siteContentService.deleteContact(id))
        if (ok) void navigate(ROUTES.ADMIN_CONTACT)
    }

    const isUnread = contact?.status === CONTACT_STATUS.UNREAD
    const isArchived = contact?.status === CONTACT_STATUS.ARCHIVED

    return (
        <ManagementPage
            className="contact-detail"
            title={t('title')}
            description={contact ? t('requestDate', { name: contact.fullName, date: shortDate(contact.createdAt, locale) }) : ''}
            actions={
                <>
                    <LinkButton to={ROUTES.ADMIN_CONTACT} variant="outline">← {t('backToList')}</LinkButton>
                    {contact && (
                        <>
                            <Button variant="outline" disabled={statusAction.busy}
                                onClick={() => changeStatus(
                                    isUnread ? CONTACT_STATUS.READ : CONTACT_STATUS.UNREAD,
                                    isUnread ? t('markedRead') : t('markedUnread'),
                                )}>
                                {isUnread ? t('markRead') : t('markUnread')}
                            </Button>
                            <Button variant="outline" disabled={statusAction.busy}
                                onClick={() => changeStatus(
                                    isArchived ? CONTACT_STATUS.READ : CONTACT_STATUS.ARCHIVED,
                                    isArchived ? t('unarchived') : t('archived'),
                                )}>
                                {isArchived ? t('unarchive') : t('archive')}
                            </Button>
                            <ActionButton action="delete" label={t('delete')} onClick={() => setConfirmDelete(true)} />
                        </>
                    )}
                </>
            }
        >
            <FeedbackAlert type="error">{loadError || statusAction.error}</FeedbackAlert>
            <FeedbackAlert type="success" onClose={statusAction.reset} closeLabel={t('close')}>{statusAction.success}</FeedbackAlert>
            {loading && <div className="content-loading" role="status">{t('loading')}</div>}
            {contact && (
                <div className="contact-detail__layout">
                    <div className="contact-detail__main">
                        <ContactMessageCard contact={contact} />
                        <ContactReplyCard contact={contact} action={replyAction} onSave={saveReply} />
                    </div>
                    <ContactSenderCard contact={contact} />
                </div>
            )}
            <ConfirmDeleteDialog
                open={confirmDelete}
                title={t('delete')}
                description={t('confirmDelete')}
                confirmLabel={t('delete')}
                cancelLabel={t('cancel')}
                busyLabel={t('deleting')}
                busy={deleteAction.busy}
                error={deleteAction.error}
                onClose={() => setConfirmDelete(false)}
                onConfirm={remove}
            />
        </ManagementPage>
    )
}
