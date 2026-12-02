import {
  Alert,
  AlertDescription,
} from "@/admin/tailadmin/components/ui/alert";
import { Button } from "@/admin/tailadmin/components/ui/button";

/** Success / error message shown above admin forms and tables. */
export default function FeedbackAlert({
  type = "success",
  children,
  onClose,
  closeLabel,
}: {
  type?: "success" | "error";
  children: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
}) {
  if (!children) return null;
  return (
    <Alert
      className="admin-feedback"
      variant={type === "error" ? "destructive" : "success"}
      role={type === "error" ? "alert" : "status"}
    >
      <AlertDescription className="admin-feedback__text">
        {children}
      </AlertDescription>
      {onClose && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="admin-feedback__close"
          aria-label={closeLabel}
          onClick={onClose}
        >
          ×
        </Button>
      )}
    </Alert>
  );
}
