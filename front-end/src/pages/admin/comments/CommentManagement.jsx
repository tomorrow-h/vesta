import { useSearchParams } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import ManagementPage from '../../../components/admin/management-page'
import SegmentedTabs from '../../../components/admin/segmented-tabs'
import NewsCommentsPanel from './components/NewsCommentsPanel.jsx'
import ProductReviewsPanel from './components/ProductReviewsPanel.jsx'
import './CommentManagement.css'

const TABS = { NEWS: 'news', PRODUCTS: 'products' }

/** ADM-18: kiểm duyệt bình luận tin tức và đánh giá sản phẩm. */
export default function CommentManagement() {
    const t = useTranslations('contentAdmin.comments')
    const [params, setParams] = useSearchParams()
    const tab = params.get('tab') === TABS.PRODUCTS ? TABS.PRODUCTS : TABS.NEWS

    return (
        <ManagementPage
            className="comment-management"
            title={t('title')}
            description={t('description')}
            actions={
                <SegmentedTabs
                    label={t('tabsLabel')}
                    value={tab}
                    onChange={value => setParams(value === TABS.NEWS ? {} : { tab: value }, { replace: true })}
                    tabs={[
                        { value: TABS.NEWS, label: t('tabs.news') },
                        { value: TABS.PRODUCTS, label: t('tabs.products') },
                    ]}
                />
            }
        >
            {tab === TABS.NEWS ? <NewsCommentsPanel /> : <ProductReviewsPanel />}
        </ManagementPage>
    )
}
