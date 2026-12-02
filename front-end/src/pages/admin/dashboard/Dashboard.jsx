import { useLocale } from "@/admin/tailadmin/i18n";
import { useUiTranslations } from "@/i18n/ui";
import { Link } from 'react-router'
import { ROUTES, routeTo } from '../../../routes/paths'
import { useEffect, useState } from 'react'
import adminOrderService from '../../../services/adminOrderService'
import { productService } from '../../../services/productService'
import { newsService } from '../../../services/newsService.js'
import { siteContentService } from '../../../services/siteContentService.js'
import { NEWS_STATUS, COMMENT_STATUS } from '../../../config/content.js'
import ManagementPage from '@/components/admin/management-page'
import { Card } from '@/admin/tailadmin/components/ui/card'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/admin/tailadmin/components/ui/table'
import { Button } from '@/admin/tailadmin/components/ui/button'
import { formatCurrency, formatDate, getStatus } from '../order/OrderManagement'

function getTotal(response) {
  return response?.data?.pagination?.total ?? null
}

export default function Dashboard() {
  const locale = useLocale();
  const tUi = useUiTranslations();
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    let active = true
    Promise.allSettled([
      productService.getAll({ page: 1, limit: 1 }),
      adminOrderService.getAll({ page: 1, limit: 5 }),
      newsService.listAdminPosts(),
      newsService.listAdminComments(),
      newsService.listAdminCategories(),
      siteContentService.listContacts({ limit: 1 }),
    ]).then(results => {
      if (!active) return
      const get = index => results[index].status === 'fulfilled' ? results[index].value : null
      const posts = get(2)?.data?.items
      const comments = get(3)?.data?.items
      const categories = get(4)?.data?.items
      const contacts = get(5)?.data?.counts
      const sales = get(1)?.data?.sales
      setSummary({
        products: getTotal(get(0)),
        orders: getTotal(get(1)),
        completedOrders: sales?.completed_count,
        completedAmount: sales?.completed_amount,
        news: posts?.filter(item => item.status === NEWS_STATUS.PUBLISHED).length,
        comments: comments?.filter(item => item.status === COMMENT_STATUS.PENDING).length,
        contacts: contacts?.unread,
        categories: categories?.length,
        recentOrders: get(1)?.data?.items,
      })
    })
    return () => { active = false }
  }, [])

  const stats = [
    { label: tUi("products"), value: summary?.products, to: ROUTES.ADMIN_PRODUCTS },
    { label: tUi("orders"), value: summary?.orders, to: ROUTES.ADMIN_ORDERS },
    { label: tUi("completedOrders"), value: summary?.completedOrders, to: ROUTES.ADMIN_SALES_HISTORY },
    {
      label: tUi("totalValueOfCompletedOrders"),
      value: summary?.completedAmount == null ? null : formatCurrency(summary.completedAmount, locale),
      to: ROUTES.ADMIN_SALES_HISTORY,
    },
    { label: tUi("publishedArticles"), value: summary?.news, to: ROUTES.ADMIN_NEWS },
    { label: tUi("commentsAwaitingReview"), value: summary?.comments, to: ROUTES.ADMIN_COMMENTS },
    { label: tUi("unreadInquiries"), value: summary?.contacts, to: ROUTES.ADMIN_CONTACT },
    { label: tUi("newsCategories"), value: summary?.categories, to: ROUTES.ADMIN_NEWS_CATEGORIES },
  ]

  return (
    <ManagementPage title={tUi("overview")} description={tUi("productsOrdersAndStoreContent")}>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3" aria-busy={!summary}>
        {stats.map(stat => (
          <Link className="admin-surface block rounded-xl hover:border-brand-500" key={stat.label} to={stat.to}>
            <p className="admin-text-muted text-sm">{stat.label}</p>
            <strong className="mt-1 block text-lg break-words tabular-nums sm:text-2xl">{stat.value ?? (summary ? '—' : '…')}</strong>
          </Link>
        ))}
      </div>
      {summary && stats.some(stat => stat.value == null) && (
        <p role="status" className="admin-text-muted text-sm">{tUi("someFiguresCouldNotBeLoadedFrom")}</p>
      )}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <h3 className="font-semibold">{tUi("recentOrders")}</h3>
          <Button variant="outline" nativeButton={false} render={<Link to={ROUTES.ADMIN_ORDERS} />}>
            {tUi("viewAll")}</Button>
        </div>
        {summary?.recentOrders?.length ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {[tUi("orderNumber3"), tUi("customer"), tUi("orderedOn"), tUi("status"), tUi("total")].map(label => (
                    <TableCell key={label} isHeader className="whitespace-nowrap px-5 py-3 text-start">{label}</TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.recentOrders.map(order => (
                  <TableRow key={order.id} className="border-t border-gray-200 dark:border-gray-700">
                    <TableCell className="whitespace-nowrap px-5 py-3">
                      <Link className="text-brand-600 underline dark:text-brand-400" to={routeTo.adminOrderDetail(order.id)}>{order.order_code}</Link>
                    </TableCell>
                    <TableCell className="px-5 py-3">{order.customer_name}</TableCell>
                    <TableCell className="whitespace-nowrap px-5 py-3">{formatDate(order.placed_at, locale)}</TableCell>
                    <TableCell className="whitespace-nowrap px-5 py-3">{tUi(getStatus(order.order_status).label)}</TableCell>
                    <TableCell className="whitespace-nowrap px-5 py-3">{formatCurrency(order.total_amount, locale)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="admin-text-muted px-5 pb-4 text-sm" role="status">
            {!summary ? tUi("loadingOrders") : summary.recentOrders ? tUi("noOrdersYet") : tUi("unableToLoadOrders2")}
          </p>
        )}
      </Card>
    </ManagementPage>
  )
}
