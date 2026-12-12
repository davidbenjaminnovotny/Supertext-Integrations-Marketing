import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { isExternal, localizeHref } from '@/lib/i18n';
import { localizeSupertextUrl } from '@/lib/supertextMenu';

/**
 * Strapi rich text (Markdown, with GitHub's tables, task lists and ~~strikethrough~~; a single ~ stays
 * text, as in "~25 KB"). Raw HTML is not rendered. Runs on the server only.
 */
export default function Markdown({ children, locale, className = 'prose' }) {
  if (!children) return null;
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[[remarkGfm, { singleTilde: false }]]}
        components={{
          a: ({ href, children: text }) => {
            const url = localizeSupertextUrl(localizeHref(href, locale), locale);
            return isExternal(url) ? (
              <a href={url} target="_blank" rel="noopener">{text}</a>
            ) : (
              <Link href={url}>{text}</Link>
            );
          },
          // Wide tables scroll sideways on phones instead of widening the page.
          table: ({ children: rows }) => (
            <div className="table-scroll">
              <table>{rows}</table>
            </div>
          ),
          // A size at the end of the file name (chart-800x420.svg) becomes width and height, so the page
          // doesn't shift when the image arrives.
          img: ({ src, alt }) => {
            const size = /-(\d{2,4})x(\d{2,4})\.[a-z]+$/i.exec(src || '');
            return <img src={src} alt={alt || ''} loading="lazy" decoding="async" {...(size && { width: size[1], height: size[2] })} />;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
