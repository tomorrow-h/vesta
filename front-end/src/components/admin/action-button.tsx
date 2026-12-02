import type { MouseEventHandler } from "react";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { CheckIcon, GearIcon, SearchIcon } from "@/admin/tailadmin/icons";
import LinkButton from "./link-button";

const paths = {
  delete: <path d="M3 6h18M9 6V4h6v2m4 0-1 14H6L5 6m5 4v6m4-6v6" />,
  edit: <path d="m14 6 4 4M4 20l4.5-1L20 7.5 16.5 4 5 15.5 4 20Z" />,
  show: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
  hide: <><path d="m3 3 18 18M10.5 6.1 12 6c6 0 10 6 10 6a19 19 0 0 1-3.1 3.2M6.5 7.5A18 18 0 0 0 2 12s4 6 10 6a11 11 0 0 0 5-1.2" /></>,
  external: <path d="M13 4h7v7m0-7-9 9m-2-8H5v14h14v-4" />,
};
const existingIcons = { settings: GearIcon, approve: CheckIcon, seo: SearchIcon };

type Action = keyof typeof paths | keyof typeof existingIcons;
type Props = {
  action: Action;
  label: string;
  disabled?: boolean;
  busy?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  to?: string;
  target?: string;
};

export default function ActionButton({ action, label, disabled, busy, onClick, to, target }: Props) {
  const Icon = existingIcons[action as keyof typeof existingIcons];
  const icon = Icon ? (
    <Icon aria-hidden="true" className="size-4" />
  ) : (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[action as keyof typeof paths]}
    </svg>
  );
  const props = {
    variant: action === "delete" ? "destructive" as const : "outline" as const,
    size: "icon-xs" as const,
    title: label,
    "aria-label": label,
  };

  return to ? (
    <LinkButton {...props} to={to} target={target}>{icon}</LinkButton>
  ) : (
    <Button {...props} type="button" disabled={disabled || busy} aria-busy={busy} onClick={onClick}>
      {icon}
    </Button>
  );
}
