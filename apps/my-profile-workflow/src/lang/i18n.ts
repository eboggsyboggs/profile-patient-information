import i18n, { TFunction } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { SupportedLanguages } from '~types/language';
import enTranslations from './en.json';
import esTranslations from './es.json';

type Resources = {
  en: { translation: any };
  es: { translation: any };
};

export type AvailableLanguages = keyof Resources;

// the translations
const resources: Resources = {
  en: { translation: enTranslations },
  es: { translation: esTranslations },
};

export type TranslationBundleDict = {
  [key in SupportedLanguages]: Record<string, string>;
};

export const initI18n = (overrideLang?: SupportedLanguages): Promise<TFunction> => {
  return i18n
    .use(LanguageDetector)
    .use(initReactI18next) // passes i18n down to react-i18next
    .init({
      detection: {
        /**
         * Use the user's device language setting
         * This is especially useful for the native-mobile integration
         */
        caches: [],
        order: ['navigator'],
      },
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false, // react already safes from xss
      },
      keySeparator: false, // we do not use keys in form messages.welcome
      // removing lng key to allow the language detector to take over
      lng: overrideLang, // bypasses language detection when present
      nsSeparator: ':',
      react: {
        bindI18nStore: 'added', // re-render i18n hook when translations are added
        transKeepBasicHtmlNodesFor: ['br', 'strong', 'em', 'i', 'p'],
      },
      resources,
    });
};

interface Ii18nConfig {
  [name: string]: string;
}

/**
 * Adds new translations to i18n instance. Expects i18n to have been initialized.
 *
 * @param namespace - namespace to add new translations to
 * @param transBundleDict - translations dict shaped as: <language, Record<string, string>>
 * @returns promise that resolves to the number of bundles that were added
 */
export const addI18ntranslations = async (
  namespace: string,
  transBundleDict: TranslationBundleDict
): Promise<number> => {
  let bundlesAdded = 0;
  try {
    if (!i18n.hasLoadedNamespace(namespace)) {
      await i18n.loadNamespaces(namespace);
    }
    const langs = Object.keys(transBundleDict) as SupportedLanguages[];
    langs.forEach((lang: SupportedLanguages) => {
      if (!i18n.getResourceBundle(lang, namespace)) {
        i18n.addResourceBundle(lang, namespace, transBundleDict[lang], true);
        bundlesAdded += 1;
      }
    });
  } catch (e) {
    // do something better than console log this eventually
    console.error('error adding translations: ', e);
  } finally {
    return bundlesAdded;
  }
};

// This throws errors on missing copy, suitable for testing
export const setupI18nForTesting = (extraConfig?: Ii18nConfig): typeof i18n => {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next) // passes i18n down to react-i18next
    .init({
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false, // react already safes from xss
      },
      keySeparator: false, // we do not use keys in form messages.welcome
      missingKeyHandler: (lngs: readonly string[], ns: string, key: string) => {
        if (key === '') return;
        throw new Error(`The following key is missing: ${key}, namespace: ${ns}`);
      },
      resources,
      saveMissing: true, // required in order to use missingKeyHandler
      ...extraConfig,
    });
  return i18n;
};

export const changeLanguage = (language: SupportedLanguages): void => {
  const millisecondsPerYear = 31536000000; // 365 * 24 * 60 * 60 * 1000
  i18n.changeLanguage(language);
  const expires = new Date(Date.now() + millisecondsPerYear).toUTCString();
  document.cookie = `i18next=${language}; expires=${expires};`;
  localStorage.setItem('i18nextLng', language);
};
