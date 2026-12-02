import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from '../../../admin/tailadmin/i18n'
import ManagementPage from '../../../components/admin/management-page'
import LinkButton from '../../../components/admin/link-button'
import FeedbackAlert from '../../../components/admin/feedback-alert'
import SelectField from '../../../components/admin/select-field'
import useAsyncAction from '../../../hooks/useAsyncAction.js'
import { mediaService } from '../../../services/mediaService.js'
import { siteContentService } from '../../../services/siteContentService.js'
import { productService } from '../../../services/productService'
import { newsService, shortDate } from '../../../services/newsService.js'
import { PAGE_KEY, PAGE_STORED_TITLE } from '../../../config/content.js'
import { ROUTES } from '../../../routes/paths'
import BannerSection from './components/BannerSection.jsx'
import IntroSection from './components/IntroSection.jsx'
import ContactInfoSection from './components/ContactInfoSection.jsx'
import HomePreview from './components/HomePreview.jsx'
import HomeHighlights from './components/HomeHighlights.jsx'
import './HomeManagement.css'

const HIGHLIGHT_COUNT = 3
const EMPTY_BANNER = { title: '', description: '', bannerImage: '' }
const EMPTY_CONTACT = { address: '', phone: '', email: '', hours: '', map: '' }
const CONTENT_KEYS = {
    vi: { banner: PAGE_KEY.HOME_BANNER, intro: PAGE_KEY.HOME_INTRO },
    en: { banner: PAGE_KEY.HOME_BANNER_EN, intro: PAGE_KEY.HOME_INTRO_EN },
}

function toBanner(page) {
    return { title: page?.title || '', description: page?.content || '', bannerImage: page?.imagePath || '' }
}

function parseContact(page) {
    try {
        return { ...EMPTY_CONTACT, ...JSON.parse(page?.content || '{}') }
    } catch {
        return EMPTY_CONTACT
    }
}

function toProductHighlight(product) {
    return { id: product.id, title: product.name, image: product.thumbnailImage || product.thumbnail_image || '' }
}

export default function HomeManagement() {
    const t = useTranslations('contentAdmin.home')
    const locale = useLocale()
    const [selectedLanguage, setSelectedLanguage] = useState(null)
    const language = selectedLanguage ?? (locale === 'en' ? 'en' : 'vi')
    const [banners, setBanners] = useState({ vi: EMPTY_BANNER, en: EMPTY_BANNER })
    const [bannerFile, setBannerFile] = useState(null)
    const [introductions, setIntroductions] = useState({ vi: '', en: '' })
    const [contact, setContact] = useState(EMPTY_CONTACT)
    const [highlights, setHighlights] = useState({ products: [], posts: [] })
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [previewUrl, setPreviewUrl] = useState('')
    const bannerAction = useAsyncAction()
    const introAction = useAsyncAction()
    const contactAction = useAsyncAction()
    const banner = banners[language]
    const introduction = introductions[language]

    function changeLanguage(nextLanguage) {
        setSelectedLanguage(nextLanguage)
        bannerAction.reset()
        introAction.reset()
    }

    useEffect(() => {
        let active = true
        siteContentService.getAdminPages()
            .then(response => {
                if (!active) return
                const pages = response.data.pages || {}
                setBanners({
                    vi: toBanner(pages[CONTENT_KEYS.vi.banner]),
                    en: toBanner(pages[CONTENT_KEYS.en.banner]),
                })
                setIntroductions({
                    vi: pages[CONTENT_KEYS.vi.intro]?.content || '',
                    en: pages[CONTENT_KEYS.en.intro]?.content || '',
                })
                setContact(parseContact(pages[PAGE_KEY.CONTACT_INFO]))
            })
            .catch(e => { if (active) setLoadError(e.message) })
            .finally(() => { if (active) setLoading(false) })

        // Khu vực nổi bật chỉ để tham khảo; lỗi ở đây không chặn form.
        void Promise.allSettled([
            productService.getPublicAll({ limit: HIGHLIGHT_COUNT }),
            newsService.listPosts(),
        ]).then(([products, posts]) => {
            if (!active) return
            const productItems = products.status === 'fulfilled'
                ? (products.value?.data?.products ?? products.value?.data?.items ?? [])
                : []
            const postItems = posts.status === 'fulfilled' ? (posts.value?.data?.items ?? []) : []
            setHighlights({
                products: productItems.slice(0, HIGHLIGHT_COUNT).map(toProductHighlight),
                posts: postItems.slice(0, HIGHLIGHT_COUNT).map(post => ({
                    id: post.id, title: post.title, image: post.thumbnailImage, meta: shortDate(post.publishedAt),
                })),
            })
        })
        return () => { active = false }
    }, [])

    // Xem trước ảnh vừa chọn nhưng chưa upload.
    useEffect(() => {
        if (!bannerFile) {
            setPreviewUrl('')
            return
        }
        const url = URL.createObjectURL(bannerFile)
        setPreviewUrl(url)
        return () => URL.revokeObjectURL(url)
    }, [bannerFile])

    function saveBanner(event) {
        event.preventDefault()
        void bannerAction.run(async () => {
            let image = banner.bannerImage
            if (language === 'vi' && bannerFile) {
                const uploaded = await mediaService.uploadImage(bannerFile, 'homepage')
                image = uploaded.data.url
                setBanners(current => ({ ...current, vi: { ...current.vi, bannerImage: image } }))
                setBannerFile(null)
            }
            await siteContentService.savePage(CONTENT_KEYS[language].banner, {
                title: banner.title.trim(), content: banner.description.trim(),
                image_path: language === 'vi' ? image : '', status: 'published',
            })
        }, t('bannerSaved'))
    }

    function saveIntro(event) {
        event.preventDefault()
        void introAction.run(() => siteContentService.savePage(CONTENT_KEYS[language].intro, {
            title: language === 'en' ? 'Homepage introduction' : PAGE_STORED_TITLE.home_intro,
            content: introduction.trim(), status: 'published',
        }), t('introSaved'))
    }

    function saveContact(event) {
        event.preventDefault()
        void contactAction.run(() => siteContentService.savePage(PAGE_KEY.CONTACT_INFO, {
            title: PAGE_STORED_TITLE.contact_info, content: JSON.stringify(contact), status: 'published',
        }), t('contactSaved'))
    }

    return (
        <ManagementPage
            className="home-management"
            title={t('title')}
            description={t('description')}
            actions={
                <LinkButton to={ROUTES.HOME} target="_blank" variant="outline">
                    {t('viewSite')} ↗
                </LinkButton>
            }
        >
            <FeedbackAlert type="error">{loadError}</FeedbackAlert>
            {loading ? (
                <div className="content-loading" role="status">{t('loading')}</div>
            ) : (
                <div className="home-management__layout">
                    <div className="home-management__forms">
                        <div className="admin-surface">
                            <SelectField label={t('contentLanguage')} value={language}
                                disabled={bannerAction.busy || introAction.busy}
                                onChange={event => changeLanguage(event.target.value)}>
                                <option value="vi">Tiếng Việt</option>
                                <option value="en">English</option>
                            </SelectField>
                        </div>
                        <BannerSection
                            value={banner}
                            file={bannerFile}
                            showImage={language === 'vi'}
                            onChange={value => setBanners(current => ({ ...current, [language]: value }))}
                            onFileChange={setBannerFile}
                            onSubmit={saveBanner}
                            action={bannerAction}
                        />
                        <IntroSection value={introduction}
                            onChange={value => setIntroductions(current => ({ ...current, [language]: value }))}
                            onSubmit={saveIntro} action={introAction} />
                        <ContactInfoSection value={contact} onChange={setContact} onSubmit={saveContact} action={contactAction} />
                    </div>
                    <aside className="home-management__aside">
                        <HomePreview banner={banner} image={previewUrl || banners.vi.bannerImage} introduction={introduction} />
                        <HomeHighlights products={highlights.products} posts={highlights.posts} />
                    </aside>
                </div>
            )}
        </ManagementPage>
    )
}
