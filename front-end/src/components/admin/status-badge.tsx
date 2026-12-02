import { Badge } from "@/admin/tailadmin/components/ui/badge";

type Tone = "success" | "warning" | "error" | "info" | "gray" | "primary";

/** Màu chung cho mọi trạng thái nội dung (tin tức, bình luận, liên hệ...). */
const STATUS_TONES: Record<string, Tone> = {
  published: "success",
  approved: "success",
  active: "success",
  replied: "success",
  draft: "warning",
  pending: "warning",
  unread: "info",
  read: "gray",
  archived: "gray",
  hidden: "gray",
  inactive: "gray",
  rejected: "error",
};

export default function StatusBadge({
  status,
  children,
}: {
  status: string;
  children: React.ReactNode;
}) {
  return (
    <Badge size="sm" color={STATUS_TONES[status] ?? "gray"}>
      {children}
    </Badge>
  );
}
