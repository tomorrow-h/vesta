import type { ComponentType, SVGProps } from "react";

// Direct imports (not the `@/admin/tailadmin/icons` barrel) keep this module's graph small.
import VnFlagIcon from "@/admin/tailadmin/icons/flag-vn.svg?react";
import UsFlagIcon from "@/admin/tailadmin/icons/flag-us.svg?react";

import { type Locale, isRtl, routing } from "./routing";

export interface Language {
  id: Locale;
  /** Native display name. */
  name: string;
  /** Short code shown in compact UI (e.g. the dropdown trigger). */
  shortName: string;
  FlagIcon: ComponentType<SVGProps<SVGSVGElement>>;
  badge?: string;
}

export const languages: readonly Language[] = [
  { id: "vi", name: "Tiếng Việt", shortName: "VI", FlagIcon: VnFlagIcon },
  { id: "en", name: "English", shortName: "EN", FlagIcon: UsFlagIcon },
];

const defaultLanguage = languages.find(
  (l) => l.id === routing.defaultLocale,
) as Language;

export const getLanguage = (locale: Locale): Language =>
  languages.find((l) => l.id === locale) ?? defaultLanguage;

export { isRtl };
