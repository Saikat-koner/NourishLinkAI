import React, { createContext, useContext, useState, useEffect } from 'react';
import { ALL_LANGUAGES, INDIAN_LANGUAGES, FOREIGN_LANGUAGES, LanguageInfo, getTranslation } from '../utils/languageData.ts';

interface LanguageContextType {
  currentLanguage: string;
  currentLanguageInfo: LanguageInfo;
  setLanguage: (code: string) => void;
  t: (key: string) => string;
  indianLanguages: LanguageInfo[];
  foreignLanguages: LanguageInfo[];
  allLanguages: LanguageInfo[];
  isLanguageModalOpen: boolean;
  openLanguageModal: () => void;
  closeLanguageModal: () => void;
}

const defaultLangInfo = ALL_LANGUAGES.find((l) => l.code === 'en') || ALL_LANGUAGES[0];

const LanguageContext = createContext<LanguageContextType>({
  currentLanguage: 'en',
  currentLanguageInfo: defaultLangInfo,
  setLanguage: () => {},
  t: (key: string) => key,
  indianLanguages: INDIAN_LANGUAGES,
  foreignLanguages: FOREIGN_LANGUAGES,
  allLanguages: ALL_LANGUAGES,
  isLanguageModalOpen: false,
  openLanguageModal: () => {},
  closeLanguageModal: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<string>(() => {
    return localStorage.getItem('nourishlink_lang') || 'en';
  });
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('nourishlink_lang', currentLanguage);
  }, [currentLanguage]);

  const currentLanguageInfo =
    ALL_LANGUAGES.find((l) => l.code === currentLanguage) || defaultLangInfo;

  const setLanguage = (code: string) => {
    setCurrentLanguageState(code);
    setIsLanguageModalOpen(false);
  };

  const t = (key: string): string => {
    return getTranslation(key, currentLanguage);
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        currentLanguageInfo,
        setLanguage,
        t,
        indianLanguages: INDIAN_LANGUAGES,
        foreignLanguages: FOREIGN_LANGUAGES,
        allLanguages: ALL_LANGUAGES,
        isLanguageModalOpen,
        openLanguageModal: () => setIsLanguageModalOpen(true),
        closeLanguageModal: () => setIsLanguageModalOpen(false),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
