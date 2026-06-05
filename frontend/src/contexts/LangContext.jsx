import React, { createContext, useContext, useEffect, useState } from 'react';
import { setLanguage } from '@/i18n';
import i18n from '@/i18n';

const LangContext = createContext({ lang: 'en', toggle: () => {}, set: () => {} });

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('mas_lang') || 'en');

  useEffect(() => {
    setLanguage(lang);
    localStorage.setItem('mas_lang', lang);
  }, [lang]);

  const toggle = () => setLang(prev => (prev === 'en' ? 'ar' : 'en'));
  const set = (l) => setLang(l);

  return (
    <LangContext.Provider value={{ lang, toggle, set, dir: lang === 'ar' ? 'rtl' : 'ltr' }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);
