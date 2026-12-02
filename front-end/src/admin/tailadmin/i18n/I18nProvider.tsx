import { Suspense, useEffect, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";

import i18n from "./config";
import { isLocale, isRtl, routing } from "./routing";

interface I18nProviderProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export default function I18nProvider({
  children,
  fallback = null,
}: I18nProviderProps) {
  useEffect(() => {
    const root = document.documentElement;
    const previousLang = root.getAttribute("lang");
    const previousDir = root.getAttribute("dir");
    const syncDocument = (lng: string) => {
      const locale = isLocale(lng) ? lng : routing.defaultLocale;
      root.lang = locale;
      root.dir = isRtl(locale) ? "rtl" : "ltr";
    };
    syncDocument(i18n.resolvedLanguage ?? routing.defaultLocale);
    i18n.on("languageChanged", syncDocument);
    return () => {
      i18n.off("languageChanged", syncDocument);
      if (previousLang === null) root.removeAttribute("lang");
      else root.lang = previousLang;
      if (previousDir === null) root.removeAttribute("dir");
      else root.dir = previousDir;
    };
  }, []);
  return (
    <I18nextProvider i18n={i18n}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </I18nextProvider>
  );
}
