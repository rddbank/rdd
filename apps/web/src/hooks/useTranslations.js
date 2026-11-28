import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { languages } from "@/src/app/languages";
import { translations } from "@/src/translations";

const TranslationContext = createContext(null);

function getTranslation(locale, keys) {
  let value = translations[locale];
  for (const k of keys) {
    value = value?.[k];
  }
  return value;
}

export function TranslationProvider({ children }) {
  const [currentLocale, setCurrentLocale] = useState("en");

  useEffect(() => {
    const savedLocale = localStorage.getItem("preferred-locale");
    if (savedLocale && languages.some((lang) => lang.code === savedLocale)) {
      setCurrentLocale(savedLocale);
    }
  }, []);

  const t = useCallback(
    (key) => {
      const keys = key.split(".");
      return (
        getTranslation(currentLocale, keys) || getTranslation("en", keys) || key
      );
    },
    [currentLocale],
  );

  const changeLanguage = useCallback((newLocale) => {
    localStorage.setItem("preferred-locale", newLocale);
    setCurrentLocale(newLocale);
  }, []);

  const value = useMemo(
    () => ({ t, currentLocale, changeLanguage, languages }),
    [t, currentLocale, changeLanguage],
  );

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslations() {
  const context = useContext(TranslationContext);
  const [fallbackLocale, setFallbackLocale] = useState("en");

  useEffect(() => {
    if (context) return;

    const savedLocale = localStorage.getItem("preferred-locale");
    if (savedLocale && languages.some((lang) => lang.code === savedLocale)) {
      setFallbackLocale(savedLocale);
    }
  }, [context]);

  if (context) return context;

  const t = (key) => {
    const keys = key.split(".");
    return (
      getTranslation(fallbackLocale, keys) || getTranslation("en", keys) || key
    );
  };

  const changeLanguage = (newLocale) => {
    localStorage.setItem("preferred-locale", newLocale);
    setFallbackLocale(newLocale);
  };

  return {
    t,
    currentLocale: fallbackLocale,
    changeLanguage,
    languages,
  };
}
