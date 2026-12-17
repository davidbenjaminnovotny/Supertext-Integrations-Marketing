/**
 * The wording and addresses of www.supertext.com (neo site, December 2026), so both sites say the
 * same: the footer's legal, contact and company links, the footer note, the login
 * label and supertext.com's localized paths. Texts are supertext.com's own (not machine
 * translations); update them here when supertext.com changes.
 *
 * supertext.com has English, Swiss German (/de-CH), German for Germany (/de-DE, same wording and
 * paths), French and Italian. Other site languages use the closest one (baseLanguage: Swiss German
 * dialects → de-CH, all others → English).
 */
import { baseLanguage, siteLanguage } from './i18n.js';

const BASE = 'https://www.supertext.com';

const TEXTS = {
  en: {
    login: 'Log in',
    // Legal notice, privacy policy, contact
    main: [['Legal notice', '/imprint'], ['Privacy policy', '/neo/privacy'], ['Contact', '/contact']],
    // T&Cs, company, phone and email
    more: [['T&Cs', '/neo/gtc'], ['About us', '/about-supertext'], ['Work at Supertext', '/work-at-supertext'], ['Register as a freelancer', 'https://supertext.com/services/en/startapplication'], ['CH: +41 43 500 33 80', 'tel:+41435003380'], ['DE: +49 30 201 696 100', 'tel:+4930201696100'], ['hello@supertext.com', 'mailto:hello@supertext.com']],
    note: 'Proudly built and hosted in Switzerland',
  },
  de: {
    login: 'Anmelden',
    // Legal notice, privacy policy, contact
    main: [['Impressum', '/impressum'], ['Datenschutzerklärung', '/neo/datenschutz'], ['Kontakt', '/kontakt']],
    // T&Cs, company, phone and email
    more: [['AGB', '/neo/agb'], ['Über uns', '/ueber-supertext'], ['Arbeiten bei Supertext', '/arbeiten-bei-supertext'], ['Als Freelancer:in registrieren', 'https://supertext.com/services/de/startapplication'], ['CH: +41 43 500 33 80', 'tel:+41435003380'], ['DE: +49 30 201 696 100', 'tel:+4930201696100'], ['hello@supertext.com', 'mailto:hello@supertext.com']],
    note: 'Mit Stolz in der Schweiz entwickelt und gehostet',
  },
  fr: {
    login: 'Se connecter',
    // Legal notice, privacy policy, contact
    main: [['Mentions légales', '/mentions-legales'], ['Déclaration de protection des données', '/neo/confidentialite'], ['Contact', '/contact']],
    // T&Cs, company, phone and email
    more: [['CGV', '/neo/cgv'], ['À propos de nous', '/a-propos-supertext'], ['Travailler chez Supertext', '/travailler-chez-supertext'], ['S’inscrire en tant que freelance', 'https://supertext.com/services/fr/startapplication'], ['CH: +41 43 500 33 80', 'tel:+41435003380'], ['DE: +49 30 201 696 100', 'tel:+4930201696100'], ['hello@supertext.com', 'mailto:hello@supertext.com']],
    note: 'Fièrement développé et hébergé en Suisse',
  },
  it: {
    login: 'Accedi',
    // Legal notice, privacy policy, contact
    main: [['Colophon', '/imprint'], ['Informativa sulla protezione dei dati', '/neo/privacy'], ['Contatti', '/contatto']],
    // T&Cs, company, phone and email
    more: [['CGC', '/neo/cg'], ['Chi siamo', '/supertext-sul-web'], ['Lavora da Supertext', '/lavorare-da-supertext'], ['Registrati come freelance', 'https://supertext.com/services/it/startapplication'], ['CH: +41 43 500 33 80', 'tel:+41435003380'], ['DE: +49 30 201 696 100', 'tel:+4930201696100'], ['hello@supertext.com', 'mailto:hello@supertext.com']],
    note: 'Sviluppo e hosting 100% svizzeri',
  },
};

/** supertext.com's paths per language, for the English paths the CMS links to. */
const PATHS = {
  'about-supertext': { de: 'ueber-supertext', fr: 'a-propos-supertext', it: 'supertext-sul-web' },
  contact: { de: 'kontakt', it: 'contatto' },
  subscriptions: { de: 'abos', fr: 'abonnements', it: 'abbonamenti' },
  enterprise: {},
  'integrations/api': {},
  'documentation/api': { en: 'neo/documentation/api', de: 'neo/dokumentation/api', fr: 'neo/documentation/api', it: 'neo/documentazione/api' },
  'neo/documentation/api': { de: 'neo/dokumentation/api', it: 'neo/documentazione/api' },
  imprint: { de: 'impressum', fr: 'mentions-legales' },
  gtc: { en: 'neo/gtc', de: 'neo/agb', fr: 'neo/cgv', it: 'neo/cg' },
  privacy: { en: 'neo/privacy', de: 'neo/datenschutz', fr: 'neo/confidentialite', it: 'neo/privacy' },
};

/** supertext.com's locale prefix for a site language: en, de-CH, de-DE, fr, it. */
export function supertextLocale(locale) {
  const base = baseLanguage(locale);
  if (base !== 'de') return base;
  return /^de-(DE|AT)$/i.test(siteLanguage(locale).lang) ? 'de-DE' : 'de-CH';
}

/** True where supertext.com has the reader's language itself (not only the closest one). */
export const hasSupertextWording = (locale) => siteLanguage(locale).lang.split('-')[0] === baseLanguage(locale);

const texts = (locale) => TEXTS[baseLanguage(locale)] || TEXTS.en;

/** Full addresses and tel:/mailto: links stay as they are; paths go to supertext.com in the reader's language. */
const ABSOLUTE = ['http:', 'https:', 'tel:', 'mailto:'];
const href = (path, locale) => (ABSOLUTE.some((prefix) => path.startsWith(prefix)) ? path : `${BASE}/${supertextLocale(locale)}${path}`);
const link = ([label, path], locale) => ({ label, url: href(path, locale) });

/**
 * A www.supertext.com/en/… address in the reader's language, where supertext.com has that page
 * (PATHS); other addresses are returned unchanged.
 */
export function localizeSupertextUrl(url, locale) {
  const m = /^https:\/\/www\.supertext\.com\/en\/([^?#]+?)\/?([?#].*)?$/.exec(url || '');
  if (!locale || !m || !(m[1] in PATHS)) return url;
  const base = baseLanguage(locale);
  const path = PATHS[m[1]][base] ?? m[1];
  return `${BASE}/${supertextLocale(locale)}/${path}${m[2] || ''}`;
}

/** supertext.com's links in the footer, the footer note and the login label. */
export function supertextFooter(locale) {
  const m = texts(locale);
  return {
    home: `${BASE}/${supertextLocale(locale)}`,
    main: m.main.map((l) => link(l, locale)),
    more: m.more.map((l) => link(l, locale)),
    note: m.note,
    login: m.login,
  };
}

export const SOCIAL = [
  { label: 'YouTube', url: 'https://www.youtube.com/@supertext' },
  { label: 'Meetup', url: 'https://www.meetup.com/language-ai-meetup/' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/supertext-group' },
];
