import { shortDate } from '../../services/newsService.js'
import { useTranslations, useLocale } from '../../admin/tailadmin/i18n'

export default function CommentList({ comments }) {
    const t = useTranslations('site.comments')
    const locale = useLocale()
    if (comments.length === 0) {
        return <p className="site-empty">{t('empty')}</p>
    }

    return (
        <div className="site-comments">
            {comments.map(comment => (
                <article className="site-comment" key={comment.id}>
                    <div className="site-comment__header">
                        <strong>{comment.name}</strong>
                        <time className="site-comment__date">{shortDate(comment.date, locale, t('unpublished'))}</time>
                    </div>
                    <p className="site-comment__content">{comment.content}</p>
                </article>
            ))}
        </div>
    )
}
