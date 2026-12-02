import { useState } from 'react'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { siteContentService } from '../../../services/siteContentService.js'
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError.js'

const EMPTY = { full_name: '', email: '', phone: '', subject: '', message: '', website: '' }
const TOPICS = ['consultation', 'order', 'warranty', 'partnership']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^(\+84|0)[0-9]{9,10}$/
const MESSAGE_MIN = 10
const MESSAGE_MAX = 5000

/** Cùng quy tắc với ContactService::submit (BE) để báo lỗi ngay trên form. */
function validate(form, t) {
    const errors = {}
    if (!form.full_name.trim()) errors.full_name = t('errors.fullName')
    if (!EMAIL.test(form.email.trim())) errors.email = t('errors.email')
    if (form.phone && !PHONE.test(form.phone.replace(/[\s.]/g, ''))) errors.phone = t('errors.phone')
    if (!form.subject.trim()) errors.subject = t('errors.subject')
    if (form.message.trim().length < MESSAGE_MIN) errors.message = t('errors.message', { min: MESSAGE_MIN })
    return errors
}

function Field({ id, label, required, error, children }) {
    return (
        <div className={`contact-field${error ? ' has-error' : ''}`}>
            <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
            {children}
            {error && <span className="contact-field__error" id={`${id}-error`}>{error}</span>}
        </div>
    )
}

export default function ContactForm() {
    const t = useTranslations('site.contact')
    const [form, setForm] = useState(EMPTY)
    const [errors, setErrors] = useState({})
    const [serverError, setServerError] = useState('')
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)

    function change(event) {
        const { name, value } = event.target
        setForm(current => ({ ...current, [name]: value }))
        if (errors[name]) setErrors(current => ({ ...current, [name]: undefined }))
    }

    function pickTopic(topic) {
        setForm(current => ({ ...current, subject: t(`topics.${topic}`) }))
        setErrors(current => ({ ...current, subject: undefined }))
    }

    async function submit(event) {
        event.preventDefault()
        const found = validate(form, t)
        setErrors(found)
        setServerError('')
        if (Object.keys(found).length) return
        setSending(true)
        try {
            await siteContentService.submitContact({ ...form, phone: form.phone.replace(/[\s.]/g, '') })
            setForm(EMPTY)
            setSent(true)
        } catch (error) {
            setErrors(getFieldErrors(error))
            setServerError(getErrorMessage(error))
        } finally {
            setSending(false)
        }
    }

    const control = name => ({
        id: name,
        name,
        value: form[name],
        onChange: change,
        disabled: sending,
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `${name}-error` : undefined,
    })

    if (sent) {
        return (
            <div className="contact-form contact-form--sent" role="status">
                <span className="contact-form__check"><SiteIcon name="check" size={30} strokeWidth={2} /></span>
                <h2>{t('sentTitle')}</h2>
                <p>{t('sentText')}</p>
                <button type="button" className="contact-submit contact-submit--ghost" onClick={() => setSent(false)}>
                    {t('sendAnother')}
                </button>
            </div>
        )
    }

    return (
        <form className="contact-form" onSubmit={submit} noValidate>
            <div className="contact-form__head">
                <h2>{t('messageTitle')}</h2>
                <p>{t('messageHelp')}</p>
            </div>

            <div className="contact-topics" role="group" aria-label={t('topicLabel')}>
                {TOPICS.map(topic => (
                    <button key={topic} type="button"
                        className={`contact-topic${form.subject === t(`topics.${topic}`) ? ' is-active' : ''}`}
                        onClick={() => pickTopic(topic)}>
                        {t(`topics.${topic}`)}
                    </button>
                ))}
            </div>

            <div className="contact-form__grid">
                <Field id="full_name" label={t('fullName')} required error={errors.full_name}>
                    <input {...control('full_name')} maxLength={120} autoComplete="name" placeholder={t('fullNamePlaceholder')} />
                </Field>
                <Field id="email" label={t('emailLabel')} required error={errors.email}>
                    <input {...control('email')} type="email" maxLength={190} autoComplete="email" placeholder="ban@email.com" />
                </Field>
                <Field id="phone" label={t('phone')} error={errors.phone}>
                    <input {...control('phone')} type="tel" maxLength={20} autoComplete="tel" placeholder="0901 234 567" />
                </Field>
                <Field id="subject" label={t('subject')} required error={errors.subject}>
                    <input {...control('subject')} maxLength={200} placeholder={t('subjectPlaceholder')} />
                </Field>
            </div>
            <Field id="message" label={t('content')} required error={errors.message}>
                <textarea {...control('message')} rows={6} maxLength={MESSAGE_MAX} placeholder={t('messagePlaceholder')} />
            </Field>
            {/* Honeypot chống bot: người dùng không thấy ô này. */}
            <input className="contact-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"
                name="website" value={form.website} onChange={change} />

            {serverError && <p className="contact-form__error" role="alert">{serverError}</p>}
            <div className="contact-form__footer">
                <span>{t('privacy')}</span>
                <button type="submit" className="contact-submit" disabled={sending}>
                    {sending ? t('sending') : t('send')}
                    {!sending && <SiteIcon name="arrow" size={18} />}
                </button>
            </div>
        </form>
    )
}
