import { Card } from '../../../../admin/tailadmin/components/ui/card'
import { Button } from '../../../../admin/tailadmin/components/ui/button'
import FeedbackAlert from '../../../../components/admin/feedback-alert'

/**
 * Card chứa một form nội dung: tiêu đề, mô tả, các trường và nút lưu riêng.
 * `action` là state từ useAsyncAction.
 */
export default function SectionCard({ title, description, icon, onSubmit, action, submitLabel, savingLabel, children }) {
    return (
        <Card className="content-section-card">
            <form onSubmit={onSubmit} className="content-section-card__form" noValidate>
                <header className="content-section-card__header">
                    {icon && <span className="content-section-card__icon" aria-hidden="true">{icon}</span>}
                    <div>
                        <h3>{title}</h3>
                        {description && <p>{description}</p>}
                    </div>
                </header>
                <div className="content-section-card__body">{children}</div>
                <FeedbackAlert type="error">{action.error}</FeedbackAlert>
                <FeedbackAlert type="success">{action.success}</FeedbackAlert>
                <footer className="content-section-card__footer">
                    <Button type="submit" disabled={action.busy}>
                        {action.busy ? savingLabel : submitLabel}
                    </Button>
                </footer>
            </form>
        </Card>
    )
}
