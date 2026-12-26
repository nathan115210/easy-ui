/**
 * Lightweight assistive-label dictionary: `t(key, locale)`.
 * Only strings the components render themselves (screen-reader text) live here; product copy stays in the app.
 */
const dictionary = {
  en: { loading: 'Loading', error: 'Error', required: 'required', optional: 'optional' },
  sv: { loading: 'Laddar', error: 'Fel', required: 'obligatoriskt', optional: 'valfritt' },
  nb: { loading: 'Laster', error: 'Feil', required: 'påkrevd', optional: 'valgfritt' },
  da: { loading: 'Indlæser', error: 'Fejl', required: 'påkrævet', optional: 'valgfrit' },
  fi: { loading: 'Ladataan', error: 'Virhe', required: 'pakollinen', optional: 'valinnainen' },
  de: { loading: 'Wird geladen', error: 'Fehler', required: 'erforderlich', optional: 'optional' },
  zh: { loading: '加载中', error: '错误', required: '必填', optional: '选填' },
} as const;

export type EasyLocale = keyof typeof dictionary;
export type EasyLabelKey = keyof (typeof dictionary)['en'];

export const supportedLocales = Object.keys(dictionary) as EasyLocale[];

/** Resolve a BCP 47 tag ("sv-SE", "zh-Hans-CN") to a supported locale, falling back to English. */
export function resolveLocale(locale?: string): EasyLocale {
  const language = locale?.toLowerCase().split(/[-_]/)[0];
  return language && Object.hasOwn(dictionary, language) ? (language as EasyLocale) : 'en';
}

export function t(key: EasyLabelKey, locale?: string): string {
  return dictionary[resolveLocale(locale)][key];
}
