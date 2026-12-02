import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { useTranslations } from '../../../../admin/tailadmin/i18n'
import LinkButton from '../../../../components/admin/link-button'
import { ROUTES } from '../../../../routes/paths'

function HighlightList({ title, items, emptyText, manageLabel, manageTo }) {
    return (
        <section className="home-highlights__group">
            <div className="home-highlights__heading">
                <h4>{title}</h4>
                <LinkButton to={manageTo} variant="link" size="xs">{manageLabel}</LinkButton>
            </div>
            {items.length ? (
                <ul>
                    {items.map(item => (
                        <li key={item.id}>
                            {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span aria-hidden="true">▧</span>}
                            <div>
                                <strong title={item.title}>{item.title}</strong>
                                {item.meta && <small>{item.meta}</small>}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : <p className="home-highlights__empty">{emptyText}</p>}
        </section>
    )
}

/** Khu vực nổi bật đang hiển thị trên trang chủ (tự lấy sản phẩm & tin mới nhất). */
export default function HomeHighlights({ products, posts }) {
    const t = useTranslations('contentAdmin.home')

    return (
        <Card className="home-highlights" size="sm">
            <div>
                <h3>{t('highlightsTitle')}</h3>
                <p>{t('highlightsHelp')}</p>
            </div>
            <HighlightList title={t('featuredProducts')} items={products} emptyText={t('noProducts')}
                manageLabel={t('manage')} manageTo={ROUTES.ADMIN_PRODUCTS} />
            <HighlightList title={t('latestNews')} items={posts} emptyText={t('noPosts')}
                manageLabel={t('manage')} manageTo={ROUTES.ADMIN_NEWS} />
        </Card>
    )
}
