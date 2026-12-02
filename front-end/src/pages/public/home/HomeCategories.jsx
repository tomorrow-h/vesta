import { Link } from 'react-router'
import { useTranslations } from '../../../admin/tailadmin/i18n'
import SafeImage from '../../../components/common/SafeImage.jsx'
import SiteIcon from '../../../components/public/icons/SiteIcon.jsx'
import { ROUTES } from '../../../routes/paths'

/** Danh mục đang có sản phẩm, kèm ảnh của một sản phẩm trong danh mục. */
export default function HomeCategories({ categories }) {
    const t = useTranslations('site.home')
    if (!categories.length) return null

    return (
        <section className="home-section home-section--tint">
            <div className="site-container">
                <div className="home-heading">
                    <div>
                        <span className="site-eyebrow">{t('categoriesEyebrow')}</span>
                        <h2 className="home-title">{t('categoriesTitle')}</h2>
                    </div>
                </div>
                <div className="home-categories">
                    {categories.map(category => (
                        <Link key={category.id} className="home-category" to={`${ROUTES.PRODUCTS}?category=${category.id}`}>
                            <SafeImage className="home-category__photo" src={category.image} alt=""
                                fallback={<span className="home-category__placeholder"><SiteIcon name="sofa" size={40} strokeWidth={1.2} /></span>} />
                            <span className="home-category__overlay">
                                <strong>{category.name}</strong>
                                <small>{t('productCount', { count: category.total })}</small>
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
