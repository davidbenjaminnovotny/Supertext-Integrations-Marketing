import Link from 'next/link';
import CmsLink from './CmsLink';
import { Icon } from './Icons';
import MenuButton from './MenuButton';
import NavLink from './NavLink';
import { localizeHref, loginUrl } from '@/lib/i18n';
import { hasSupertextWording, supertextFooter } from '@/lib/supertextMenu';

const ICONS = { integrations: 'integrations', sdk: 'sdk', support: 'support', news: 'news', roadmap: 'roadmap' };
const iconFor = ({ url }) => (url.includes('github.com') ? 'code' : ICONS[url.split('/').pop()] || 'docs');
const MENU_ID = 'site-menu';

/**
 * The top bar: logo, this site's pages (CMS navigation, lib/navigation.js), login and "Get your API
 * key". On small screens the same menu is a drawer, with the links to the API documentation and GitHub.
 */
export default function Header({ global, navigation, locale, t }) {
  // Supertext's login page in the reader's language, whatever address the CMS has.
  // Its label is supertext.com's where supertext.com has the reader's language.
  const login = global?.loginLink && {
    href: loginUrl(locale),
    label: hasSupertextWording(locale) ? supertextFooter(locale).login : global.loginLink.label,
  };
  const loginLink = login && <a className="btn btn-small btn-login" href={login.href} target="_blank" rel="noopener">{login.label}</a>;
  const name = global?.siteName || 'Supertext';
  return (
    <>
      <MenuButton label={t.menu} menuId={MENU_ID} />
      <header className="topbar">
        <div className="site-menu" id={MENU_ID}>
          <Link href={`/${locale}`} className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/supertext-wordmark.svg" alt={name} width={162} height={30} />
          </Link>
          <nav className="site-nav" aria-label={t.menu}>
            {navigation.pages.map((page) => (
              <NavLink key={page.url} href={localizeHref(page.url, locale)} home={iconFor(page) === 'integrations' ? `/${locale}` : undefined}>
                <Icon name={iconFor(page)} />
                {page.label}
              </NavLink>
            ))}
          </nav>
          <nav className="site-nav extra-nav" aria-label={name}>
            {navigation.external.map((link) => (
              <CmsLink key={link.url} link={link} locale={locale} className="">
                <Icon name={iconFor(link)} />
                {link.label}
                <Icon name="external" className="external" />
              </CmsLink>
            ))}
            {loginLink}
          </nav>
        </div>
        <Link href={`/${locale}`} className="small-logo" data-behind-menu="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/supertext-symbol.svg" alt={name} width={28} height={28} />
        </Link>
        <div className="bar-actions" data-behind-menu="">
          {loginLink}
          <CmsLink link={global?.headerCta} locale={locale} className="btn btn-small btn-mint" />
        </div>
      </header>
    </>
  );
}
