import { useTranslation } from "react-i18next";

function LanguageButton() {
    const { i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLanguage = i18n.language === "en" ? "ar" : "en";
        i18n.changeLanguage(newLanguage);
    };

    return (
        <button onClick={toggleLanguage}>
            {i18n.language === "en" ? "العربية" : "English"}
        </button>
    );
}

export default LanguageButton;