
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";

const savedLanguage = localStorage.getItem("language");

const browserLanguage = navigator.language
    .toLowerCase()
    .startsWith("ar")
    ? "ar"
    : "en";

const initialLanguage =
    savedLanguage === "en" || savedLanguage === "ar"
        ? savedLanguage
        : browserLanguage;

const resources = {
    en: {
        translation: en
    },
    ar: {
        translation: ar
    }
};

const updateDocumentLanguage = (language) => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("language", language);
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: initialLanguage,
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

i18n.on("languageChanged", updateDocumentLanguage);

updateDocumentLanguage(initialLanguage);

export default i18n;
