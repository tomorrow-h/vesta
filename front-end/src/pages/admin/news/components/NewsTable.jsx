import ActionButton from "@/components/admin/action-button";
import { useLocale, useTranslations } from '../../../../admin/tailadmin/i18n'
import { TableCell, TableRow } from '../../../../admin/tailadmin/components/ui/table'
import ContentTable from '../../../../components/admin/content-table'
import StatusBadge from '../../../../components/admin/status-badge'
import UserCell from '../../../../components/admin/user-cell'
import { shortDate } from '../../../../services/newsService.js'
import { routeTo } from '../../../../routes/paths'
import { NEWS_STATUS } from '../../../../config/content.js'

export default function NewsTable({ posts, categories, loading, onDelete }) {
    const t = useTranslations('contentAdmin.news')
    const locale = useLocale()
    const categoryName = id => categories.find(item => item.id === id)?.name || t('uncategorized')
    const columns = [
        { key: 'post', label: t('post') },
        { key: 'category', label: t('category') },
        { key: 'date', label: t('date') },
        { key: 'status', label: t('statusLabel') },
        { key: 'actions', label: t('actions'), className: 'content-table__actions' },
    ]

    return (
        <ContentTable
            columns={columns}
            loading={loading}
            loadingText={t('loading')}
            isEmpty={!posts.length}
            emptyTitle={t('empty')}
            emptyText={t('emptyHint')}
            minWidth={920}
        >
            {posts.map(post => (
                <TableRow key={post.id}>
                    <TableCell>
                        <UserCell name={post.title} secondary={`/${post.slug}`} image={post.cover || null} />
                    </TableCell>
                    <TableCell>{categoryName(post.categoryId)}</TableCell>
                    <TableCell className="content-table__nowrap">
                        {post.publishedAt ? shortDate(post.publishedAt, locale) : <span className="content-muted">{t('unpublished')}</span>}
                    </TableCell>
                    <TableCell>
                        <StatusBadge status={post.status}>{t(`status.${post.status}`, { defaultValue: post.status })}</StatusBadge>
                    </TableCell>
                    <TableCell className="content-table__actions">
                        <div className="admin-row-actions">
                          <ActionButton action="edit" label={t('edit')} to={routeTo.adminNewsEdit(post.id)} />
                          <ActionButton action="seo" label={t('seo')} to={routeTo.adminNewsSeo(post.id)} />
                          {post.status === NEWS_STATUS.PUBLISHED && (
                            <ActionButton action="external" label={t('viewPublic')} to={routeTo.newsDetail(post.slug)} target="_blank" />
                          )}
                          <ActionButton action="delete" label={t('delete')} onClick={() => onDelete(post)} />
                        </div>
                    </TableCell>
                </TableRow>
            ))}
        </ContentTable>
    )
}
