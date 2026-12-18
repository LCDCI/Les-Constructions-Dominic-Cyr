export const normalizeLanguage = language => {
  const normalized = String(language || '').toLowerCase();
  return normalized.startsWith('en') ? 'en' : 'fr';
};
