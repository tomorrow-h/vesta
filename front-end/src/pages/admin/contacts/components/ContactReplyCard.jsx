import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from '../../../../admin/tailadmin/i18n'
import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../../admin/tailadmin/components/ui/button'
import TextField from '../../../../components/admin/text-field'
import FeedbackAlert from '../../../../components/admin/feedback-alert'
import { shortDate } from '../../../../services/newsService.js'

const MAX_REPLY = 5000

export default function ContactReplyCard({ contact, action, onSave }) {
    const t = useTranslations('contentAdmin.contactDetail')
    const locale = useLocale()
    const [reply, setReply] = useState(contact.adminReply || '')

    useEffect(() => {
        setReply(contact.adminReply || '')
    }, [contact.adminReply])

    function submit(event) {
        event.preventDefault()
        onSave(reply.trim())
    }

    return (
        <Card className="contact-reply">
            <form onSubmit={submit} className="content-section-card__form" noValidate>
                <header className="content-section-card__header">
                    <span className="content-section-card__icon" aria-hidden="true">↩</span>
                    <div>
                        <h3>{t('replyTitle')}</h3>
                        <p>{t('replyHelp')}</p>
                    </div>
                </header>
                {contact.adminReply && (
                    <blockquote className="contact-reply__current">
                        <span>{t('lastReply', { date: shortDate(contact.repliedAt, locale) })}</span>
                        {contact.adminReply}
                    </blockquote>
                )}
                <TextField id="reply" label={t('replyContent')} value={reply} multiline rows={6}
                    maxLength={MAX_REPLY} required onChange={event => setReply(event.target.value)}
                    placeholder={t('replyPlaceholder', { name: contact.fullName })} />
                <FeedbackAlert type="error">{action.error}</FeedbackAlert>
                <FeedbackAlert type="success">{action.success}</FeedbackAlert>
                <footer className="content-section-card__footer">
                    <Button type="submit" disabled={action.busy || !reply.trim()}>
                        {action.busy ? t('saving') : t('saveReply')}
                    </Button>
                </footer>
            </form>
        </Card>
    )
}
