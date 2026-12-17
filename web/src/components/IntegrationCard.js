import Link from 'next/link';
import Mark from './Mark';

/** Every integration has its page, also the ones without a plugin yet (with the request button). */
export function integrationHref(item, locale) {
  return `/${locale}/integrations/${item.slug}`;
}

/**
 * One integration in a list: logo, name and what it does; the whole card is the link. `search` holds
 * only the words that aren't visible on the card: the search adds the card's text (ListSearch.js).
 */
export default function IntegrationCard({ item, locale, t, search, plain, heading: Heading = 'h3' }) {
  const live = !item.stage || item.stage === 'live';
  return (
    <article className="app-card" data-search={search}>
      <Mark slug={item.slug} name={item.system} logo={item.logoUrl} />
      <div>
        <Heading><Link href={integrationHref(item, locale)}>{item.system}</Link></Heading>
        <p>{item.summary}</p>
      </div>
      {!plain && live && <span className="app-card-action">{t.integrate}</span>}
      {item.stage === 'in_development' && <span className="app-card-note">{t.inDevelopment}</span>}
    </article>
  );
}
