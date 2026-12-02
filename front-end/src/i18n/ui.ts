import { getTranslations, useTranslations } from "@/admin/tailadmin/i18n";
import type { TranslationValues } from "@/admin/tailadmin/i18n/types";

export const useUiTranslations = () => useTranslations("ui");

export function translateUi(key: string, values?: TranslationValues) {
  return getTranslations("ui")(key, values);
}
