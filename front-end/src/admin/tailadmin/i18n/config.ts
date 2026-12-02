import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import ICU from "i18next-icu";
import resourcesToBackend from "i18next-resources-to-backend";
import { initReactI18next } from "react-i18next";

import { routing } from "./routing";

i18n
  .use(ICU)
  .use(LanguageDetector)
  .use(
    // Vite code-splits one chunk per locale JSON.
    resourcesToBackend((lng: string) => import(`../messages/${lng}.json`)),
  )
  .use(initReactI18next)
  .init({
    supportedLngs: [...routing.locales],
    fallbackLng: routing.defaultLocale,
    load: "languageOnly", // "en-US" -> "en"
    ns: ["translation"],
    defaultNS: "translation",
    keySeparator: ".",
    nsSeparator: false, // keys/values may contain ":"
    returnNull: false,
    returnObjects: false,
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ["localStorage"],
      lookupLocalStorage: "admin-locale",
      caches: ["localStorage"],
    },
    react: { useSuspense: true },
  });

export default i18n;
