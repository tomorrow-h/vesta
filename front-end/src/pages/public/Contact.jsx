import { useTranslations } from '../../admin/tailadmin/i18n'
import useSiteContent from '../../hooks/useSiteContent.js'
import ContactInfoCards from './contact/ContactInfoCards.jsx'
import ContactForm from './contact/ContactForm.jsx'
import ContactMap from './contact/ContactMap.jsx'
import '../../components/common/site.css'
import './home/Home.css'
import './contact/Contact.css'

export default function Contact() {
    const t = useTranslations('site.contact')
    const { contact, error } = useSiteContent()

    return (
        <div className="site-page home-page contact-page">
            <section className="contact-hero">
                <div className="site-container">
                    <span className="site-eyebrow">{t('eyebrow')}</span>
                    <h1>{t('heroTitle')}</h1>
                    <p>{t('description')}</p>
                </div>
            </section>
            <div className="site-container contact-body">
                <ContactInfoCards info={contact} />
                {error && <p className="site-error" role="alert">{t('infoError')}</p>}
                <div className="contact-layout">
                    <ContactForm />
                    <ContactMap info={contact} />
                </div>
            </div>
        </div>
    )
}
