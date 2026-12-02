import { Link } from 'react-router'
import { useLocale, useTranslations } from '../../../admin/tailadmin/i18n'
import SafeImage from '../../../components/common/SafeImage.jsx'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { ROUTES, routeTo } from '../../../routes/paths'

const formatPrice = (value, locale) => new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'VND', maximumFractionDigits: 0,
}).format(Number(value) || 0)

export default function FeaturedProducts({ products, state }) {
    const t = useTranslations('site.home')
    const locale = useLocale()

    return (
        <section className="home-section">
            <div className="site-container">
                <div className="home-heading">
                    <div>
                        <span className="site-eyebrow">{t('productsEyebrow')}</span>
                        <h2 className="home-title">{t('featuredProducts')}</h2>
                    </div>
                    <Link className="home-link" to={ROUTES.PRODUCTS}>{t('viewAll')} <SiteIcon name="arrow" size={16} /></Link>
                </div>
                {products.length ? (
                    <div className="home-products">
                        {products.map(product => (
                            <article className="home-product" key={product.id}>
                                <Link className="home-product__media" to={routeTo.productDetail(product.id)} aria-label={product.name}>
                                    <SafeImage className="home-product__photo" src={product.thumbnailImage} alt={product.name}
                                        fallback={<span className="home-product__placeholder"><SiteIcon name="sofa" size={44} strokeWidth={1.2} /></span>} />
                                    <span className="home-product__cta">{t('viewDetails')}</span>
                                </Link>
                                <div className="home-product__body">
                                    {product.categoryName && <span className="home-product__category">{product.categoryName}</span>}
                                    <h3><Link to={routeTo.productDetail(product.id)}>{product.name}</Link></h3>
                                    <p className="home-product__price">{formatPrice(product.salePrice ?? product.price, locale)}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="home-empty">
                        {state === 'loading' ? t('loadingProducts') : state === 'error' ? t('productsError') : t('noProducts')}
                    </p>
                )}
            </div>
        </section>
    )
}
