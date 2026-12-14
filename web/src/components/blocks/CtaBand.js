import CmsLink from '../CmsLink';
import { isHiddenLink } from '@/lib/hidden-links';

/** A call-to-action band; left out while all its buttons lead to hidden pages (lib/hidden-links.js). */
export default function CtaBand({ block, locale }) {
  const ctas = [block.primaryCta, block.secondaryCta].filter((cta) => cta?.url);
  if (ctas.length && ctas.every((cta) => isHiddenLink(cta.url))) return null;
  return (
    <section className="section">
      <div className="container">
        <div className={`cta cta-${block.tone || 'dark'}`}>
          <h2>{block.title}</h2>
          {block.text && <p>{block.text}</p>}
          <div className="btn-row center">
            <CmsLink link={block.primaryCta} locale={locale} />
            <CmsLink link={block.secondaryCta} locale={locale} style="secondary" />
          </div>
        </div>
      </div>
    </section>
  );
}
