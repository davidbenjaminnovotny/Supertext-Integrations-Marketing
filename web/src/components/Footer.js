import CmsLink from './CmsLink';
import LanguageSwitcher from './LanguageSwitcher';
import { siteLanguage } from '@/lib/i18n';
import { footerPages } from '@/lib/navigation';
import { SOCIAL, hasSupertextWording, supertextFooter } from '@/lib/supertextMenu';

/** A text with [links](https://…): links open in a new tab. */
function WithLinks({ text }) {
  const parts = String(text || '').split(/(\[[^\]]+\]\([^)\s]+\))/);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return m ? <a key={i} href={m[2]} target="_blank" rel="noopener">{m[1]}</a> : part;
  });
}

const FooterLink = ({ link, locale }) =>
  /^(tel|mailto):/.test(link.url) ? <a href={link.url}>{link.label}</a> : <CmsLink link={link} locale={locale} className="" prefetch={false} />;

/**
 * The footer: one line with the links people look for, and under it, quieter, the language menu, the
 * pages that aren't in the menu (CMS footer columns) and supertext.com's company links, in
 * supertext.com's own wording (lib/supertextMenu.js).
 */
export default function Footer({ global, navigation, locale, t, newsGaps }) {
  const supertext = supertextFooter(locale);
  // The note in supertext.com's wording where it has the language, otherwise the CMS's translation.
  const note = hasSupertextWording(locale) ? supertext.note : String(global?.footerNote || '').replace(/\s*🇨🇭\s*$/u, '');
  const main = [...navigation.external, { label: 'supertext.com', url: supertext.home }, ...supertext.main];
  const more = [...footerPages(global?.footerColumns, navigation), ...supertext.more, ...SOCIAL];
  return (
    <footer className="footer">
      <div className="footer-line">
        <span>{note}</span>
        {main.map((link) => <FooterLink key={link.url} link={link} locale={locale} />)}
      </div>
      <div className="footer-line footer-more">
        <LanguageSwitcher locale={locale} label={t.language} newsGaps={newsGaps} />
        {more.map((link) => <FooterLink key={link.url} link={link} locale={locale} />)}
      </div>
      {/* Languages without a reviewed interface table are machine translations of the English site. */}
      {!siteLanguage(locale).strings && t.machineTranslated && (
        <p className="footer-translated"><WithLinks text={t.machineTranslated} /></p>
      )}
    </footer>
  );
}
