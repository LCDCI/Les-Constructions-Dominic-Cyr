// eslint-disable-next-line import/named
import { describe, expect, it } from 'vitest';
import i18n, { i18nReady } from './i18n';
import { fetchPageTranslations } from './translationApi';
import { normalizeLanguage } from './language';

describe('normalizeLanguage', () => {
  it('uses French when the language is unset or unsupported', () => {
    expect(normalizeLanguage(undefined)).toBe('fr');
    expect(normalizeLanguage('de-DE')).toBe('fr');
  });

  it('normalizes French and English locale variants', () => {
    expect(normalizeLanguage('fr-CA')).toBe('fr');
    expect(normalizeLanguage('en-US')).toBe('en');
  });
});

describe('French translation startup', () => {
  it('defaults page translation lookups to French', async () => {
    const translations = await fetchPageTranslations('customerDashboard');

    expect(translations.title).toBe('Tableau de bord client');
  });

  it('preloads French page and navbar resources before the app starts', async () => {
    await i18nReady;

    expect(i18n.language).toBe('fr');
    expect(i18n.getResource('fr', 'customerdashboard', 'title')).toBe(
      'Tableau de bord client'
    );
    expect(
      i18n.getResource('fr', 'translation', 'navbar.sections.dashboard')
    ).toBe('Tableau de bord');
  });
});
