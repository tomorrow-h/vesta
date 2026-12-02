import { useEffect, useState } from 'react'
import { useTranslations } from '../../admin/tailadmin/i18n'
import { productService } from '../../services/productService'
import { categoryService } from '../../services/categoryService'
import { newsService, displayPost } from '../../services/newsService.js'
import useSiteContent from '../../hooks/useSiteContent.js'
import HomeHero from './home/HomeHero.jsx'
import HomeFeatures from './home/HomeFeatures.jsx'
import HomeAbout from './home/HomeAbout.jsx'
import HomeCategories from './home/HomeCategories.jsx'
import FeaturedProducts from './home/FeaturedProducts.jsx'
import LatestNews from './home/LatestNews.jsx'
import HomeCta from './home/HomeCta.jsx'
import '../../components/common/site.css'
import './home/Home.css'

const FEATURED_COUNT = 4
const NEWS_COUNT = 4
const CATEGORY_COUNT = 4
// Lấy dư sản phẩm để tìm ảnh đại diện cho từng danh mục.
const PRODUCT_SAMPLE = 24

const listOf = (response, key) => response?.data?.[key] ?? response?.data?.items ?? []

/** Danh mục có nhiều sản phẩm nhất, kèm ảnh của sản phẩm đầu tiên trong danh mục. */
function buildCategories(categories, counts, products) {
    const totals = new Map(counts.map(item => [Number(item.categoryId), Number(item.total)]))
    return categories
        .map(category => ({
            id: category.id,
            name: category.name,
            total: totals.get(Number(category.id)) || 0,
            image: products.find(product => Number(product.categoryId) === Number(category.id) && product.thumbnailImage)?.thumbnailImage || '',
        }))
        .filter(category => category.total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, CATEGORY_COUNT)
}

export default function Home() {
    const t = useTranslations('site.home')
    const content = useSiteContent()
    const [products, setProducts] = useState([])
    const [productState, setProductState] = useState('loading')
    const [categories, setCategories] = useState([])
    const [posts, setPosts] = useState([])
    const [newsCategories, setNewsCategories] = useState([])

    useEffect(() => {
        let active = true

        Promise.all([
            productService.getPublicAll({ limit: PRODUCT_SAMPLE }),
            categoryService.getAll({ limit: 100 }).catch(() => null),
        ])
            .then(([productResponse, categoryResponse]) => {
                if (!active) return
                const items = listOf(productResponse, 'products')
                const productCategories = listOf(categoryResponse, 'categories')
                const names = new Map(productCategories.map(category => [Number(category.id), category.name]))
                setProducts(items.slice(0, FEATURED_COUNT).map(product => ({
                    ...product,
                    categoryName: product.categoryName ?? names.get(Number(product.categoryId)),
                })))
                setCategories(buildCategories(productCategories, productResponse?.data?.categoryCounts ?? [], items))
                setProductState('ready')
            })
            .catch(() => { if (active) setProductState('error') })

        Promise.all([newsService.listPosts(), newsService.listCategories().catch(() => null)])
            .then(([list, groups]) => {
                if (!active) return
                setPosts((list.data.items || []).slice(0, NEWS_COUNT).map(displayPost))
                setNewsCategories(groups?.data?.items || [])
            })
            .catch(() => { if (active) setPosts([]) })

        return () => { active = false }
    }, [])

    return (
        <div className="site-page home-page">
            <HomeHero banner={content.banner} />
            <HomeFeatures />
            {content.error && <p className="site-error site-container" role="alert">{t('contentError')}</p>}
            <HomeAbout intro={content.intro} />
            <HomeCategories categories={categories} />
            <FeaturedProducts products={products} state={productState} />
            <LatestNews posts={posts} categories={newsCategories} />
            <HomeCta cta={content.cta} contact={content.contact} />
        </div>
    )
}
