import { Button } from '../../admin/tailadmin/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '../../admin/tailadmin/components/ui/dialog'

export default function ConfirmDeleteDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel,
    busyLabel,
    error,
    busy = false,
    onConfirm,
    onClose,
}) {
    // Mount only while open: a controlled base-ui Dialog that switches from
    // closed to open in the same click is closed again by its outside-press check.
    if (!open) return null

    return (
        <Dialog open onOpenChange={value => {
            if (!value && !busy) onClose()
        }}>
            <DialogContent showCloseButton={false}>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
                {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
                <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
                        {cancelLabel}
                    </Button>
                    <Button type="button" variant="destructive" disabled={busy} onClick={onConfirm}>
                        {busy ? busyLabel : confirmLabel}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
