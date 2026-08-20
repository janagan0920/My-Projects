import React, { createContext, useContext, useState, useEffect } from 'react';
import { en } from '../locales/en';
import { ta } from '../locales/ta';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('appLang') || 'en');
    const [translations, setTranslations] = useState(language === 'ta' ? ta : en);

    useEffect(() => {
        localStorage.setItem('appLang', language);
        setTranslations(language === 'ta' ? ta : en);
    }, [language]);

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'ta' : 'en');
    };

    const t = (key) => {
        return translations[key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useTranslation = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useTranslation must be used within a LanguageProvider');
    }
    return context;
};
