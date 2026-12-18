import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { cookieUtils } from './cookieUtils';
import { fetchTranslations, fetchPageTranslations } from './translationApi';
import { normalizeLanguage } from './language';

const getInitialLanguage = () => {
  const fromCookie = cookieUtils.getLanguage();
  const normalized = normalizeLanguage(fromCookie);
  if (fromCookie && fromCookie !== normalized) {
    cookieUtils.setLanguage(normalized);
  }
  return normalized;
};

const initialLanguage = getInitialLanguage();

const initialization = i18n.use(initReactI18next).init({
  supportedLngs: ['en', 'fr'],
  fallbackLng: 'fr',
  lng: initialLanguage,
  ns: [
    'translation',
    'lots',
    'projectoverview',
    'livingenvironment',
    'houses',
    'mysite',
    'lotmetadata',
    'projectmetadata',
    'quotes',
  ],
  defaultNS: 'translation',
  load: 'languageOnly',
  resources: {
    en: { translation: {} },
    fr: { translation: {} },
  },
  react: {
    useSuspense: false,
    bindI18n: 'languageChanged loaded',
  },
  interpolation: {
    escapeValue: false,
  },
});

const loadTranslations = async (language = null) => {
  const lang = normalizeLanguage(language || getInitialLanguage());
  const [
    allTranslations,
    lotsTranslations,
    livingEnvironmentTranslations,
    homeTranslations,
    navbarTranslations,
    quotesTranslations,
  ] = await Promise.all([
    fetchTranslations(lang),
    fetchPageTranslations('lots', lang),
    fetchPageTranslations('livingenvironment', lang),
    fetchPageTranslations('home', lang),
    fetchPageTranslations('navbar', lang),
    fetchPageTranslations('quotes', lang),
  ]);

  if (allTranslations) {
    Object.entries(allTranslations).forEach(([ns, bundle]) => {
      i18n.addResourceBundle(lang, ns, bundle, true, true);
    });
  }

  if (lotsTranslations) {
    i18n.addResourceBundle(lang, 'lots', lotsTranslations, true, true);
  }

  if (livingEnvironmentTranslations) {
    i18n.addResourceBundle(
      lang,
      'livingenvironment',
      livingEnvironmentTranslations,
      true,
      true
    );
  }

  if (homeTranslations) {
    i18n.addResourceBundle(lang, 'home', homeTranslations, true, true);

    const globalTranslations = {};
    if (homeTranslations.nav) {
      globalTranslations.nav = homeTranslations.nav;
    }
    if (homeTranslations.footer) {
      globalTranslations.footer = homeTranslations.footer;
    }
    if (Object.keys(globalTranslations).length > 0) {
      i18n.addResourceBundle(
        lang,
        'translation',
        globalTranslations,
        true,
        true
      );
    }
  }

  if (navbarTranslations) {
    i18n.addResourceBundle(lang, 'navbar', navbarTranslations, true, true);
    i18n.addResourceBundle(
      lang,
      'translation',
      { navbar: navbarTranslations },
      true,
      true
    );
  }

  if (quotesTranslations) {
    i18n.addResourceBundle(lang, 'quotes', quotesTranslations, true, true);
  }

  i18n.emit('loaded');
};

export const i18nReady = Promise.resolve(initialization).then(() =>
  loadTranslations(initialLanguage)
);

const originalChangeLanguage = i18n.changeLanguage.bind(i18n);
i18n.changeLanguage = async (lng, callback) => {
  const lang = normalizeLanguage(lng);
  cookieUtils.setLanguage(lang);

  const hasResources = i18n.hasResourceBundle(lang, 'translation');
  const bundle = i18n.getResourceBundle(lang, 'translation');

  if (!hasResources || !bundle || Object.keys(bundle).length === 0) {
    await loadTranslations(lang);
  }

  return originalChangeLanguage(lang, callback);
};

export default i18n;
