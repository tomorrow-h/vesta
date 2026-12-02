import { useState } from 'react'
import { useTranslations } from '../../admin/tailadmin/i18n'
import { Link } from 'react-router'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { newsService } from '../../services/newsService.js'
import { ROUTES } from '../../routes/paths'
import Button from '../common/SiteButton.jsx'
import FormField from '../common/FormField.jsx'

export default function CommentForm({ postId, onSubmitted }) {
	const t = useTranslations('site.comments')
	const { user } = useAuth()
	const [content, setContent] = useState('')
	const [message, setMessage] = useState('')
	const [sending, setSending] = useState(false)

	if (!user) {
		return <p className="site-help"><Link to={ROUTES.LOGIN}>{t('logIn')}</Link> {t('toComment')}</p>
	}

	async function submit(event) {
		event.preventDefault()
		setSending(true)
		setMessage('')
		try {
			await newsService.submitComment(postId, content.trim())
			setContent('')
			setMessage(t('submitted'))
			onSubmitted?.()
		} catch (error) {
			setMessage(error.message)
		} finally {
			setSending(false)
		}
	}

	return (
		<form className="site-form site-comment-form" onSubmit={submit}>
			<h3 className="site-comment-form__title">{t('title')}</h3>
			<p className="site-help">{t('accountName', { name: user.fullName || user.name || user.email || '' })}</p>
			<FormField id="comment-content" label={t('content')} multiline required maxLength={1500}
				   value={content} onChange={event => setContent(event.target.value)} />
			{message && <p role="status" className="site-feedback">{message}</p>}
			<Button className="site-btn--comment" type="submit" disabled={sending || !content.trim()}>{t('submit')}</Button>
		</form>
	)
}
