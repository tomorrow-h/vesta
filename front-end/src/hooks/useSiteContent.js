import { useEffect, useState } from 'react'
import { siteContentService } from '../services/siteContentService.js'
import { PAGE_KEY } from '../config/content.js'
import { useLocale } from '../admin/tailadmin/i18n'

const KEYS = [
    PAGE_KEY.HOME_BANNER, PAGE_KEY.HOME_INTRO, PAGE_KEY.HOME_BANNER_EN,
    PAGE_KEY.HOME_INTRO_EN, PAGE_KEY.HOME_CTA, PAGE_KEY.CONTACT_INFO,
]

function parseInfo(page) {
    try {
        return JSON.parse(page?.content || '{}') || {}
    } catch {
        return {}
    }
}

/**
 * Nội dung công khai do admin quản lý (banner, giới thiệu, CTA, thông tin liên hệ).
 * Dùng chung cho trang chủ và trang liên hệ.
 */
export default function useSiteContent() {
    const isEnglish = useLocale() === 'en'
    const [state, setState] = useState({ loading: true, error: '', pages: {} })

    useEffect(() => {
        let active = true
        siteContentService.getPages(KEYS)
            .then(response => {
                if (active) setState({ loading: false, error: '', pages: response.data.pages || {} })
            })
            .catch(error => {
                if (active) setState({ loading: false, error: error.message, pages: {} })
            })
        return () => { active = false }
    }, [])

    const { pages } = state
    const banner = pages[PAGE_KEY.HOME_BANNER]
    return {
        loading: state.loading,
        error: state.error,
        banner: isEnglish
            ? { ...pages[PAGE_KEY.HOME_BANNER_EN], imagePath: banner?.imagePath }
            : banner ?? null,
        intro: pages[isEnglish ? PAGE_KEY.HOME_INTRO_EN : PAGE_KEY.HOME_INTRO] ?? null,
        cta: pages[PAGE_KEY.HOME_CTA] ?? null,
        contact: parseInfo(pages[PAGE_KEY.CONTACT_INFO]),
    }
}

/** Chia văn bản thuần thành các đoạn (dòng trống = đoạn mới). */
export function toParagraphs(text = '') {
    return String(text).split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
}
