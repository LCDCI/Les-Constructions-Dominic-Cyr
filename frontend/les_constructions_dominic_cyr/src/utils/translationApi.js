import localTranslations from 'virtual:local-translations';

const getLocalTranslations = (language, pageName) => {
  const languageTranslations = localTranslations[language.toLowerCase()] || {};
  return pageName
    ? languageTranslations[pageName.toLowerCase()] || {}
    : languageTranslations;
};

export const fetchTranslations = async (language = 'fr') => {
  return getLocalTranslations(language);
};

export const fetchPageTranslations = async (pageName, language = 'fr') => {
  return getLocalTranslations(language, pageName);
};

export const fetchNamespaceTranslations = async (
  namespace,
  language = 'fr'
) => {
  return getLocalTranslations(language, namespace);
};
