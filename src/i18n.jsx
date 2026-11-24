
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import pl_pl from './lang/pl_pl.json';
import en_us from './lang/en_us.json';

const savedLanguage = localStorage.getItem('language')?.replace('_', '-') || 'pl-PL';

i18n.use(initReactI18next).init({
    resources: {
        'pl-PL': { translation: pl_pl },
        'en-US': { translation: en_us }
    },
    lng: savedLanguage,
    fallbackLng: 'pl-PL',
    interpolation: {
        escapeValue: false
    }
});

export default i18n;
