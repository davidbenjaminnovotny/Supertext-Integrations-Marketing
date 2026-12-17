import Markdown from '../Markdown';
import Rows from '../Rows';
import Split from '../Split';

/** Cuts Markdown at its "## " headings (not inside code): [{ title, body }]; the part before the first has no title. */
export function sections(markdown) {
  const out = [{ title: '', lines: [] }];
  let code = false;
  for (const line of String(markdown || '').split('\n')) {
    if (/^\s*```/.test(line)) code = !code;
    const title = !code && /^##\s+(.+?)\s*#*$/.exec(line)?.[1];
    if (title) out.push({ title, lines: [] });
    else out.at(-1).lines.push(line);
  }
  return out.map(({ title, lines }) => ({ title, body: lines.join('\n').trim() })).filter((s) => s.title || s.body);
}

/** The points of a text that is only a list of "**Name**: explanation", else null. */
export function namedPoints(body) {
  const points = body.split('\n').filter((line) => line.trim());
  return points.length > 1 && points.every((line) => /^[-*]\s+\*\*[^*]+\*\*:?\s/.test(line)) ? points.map((line) => line.replace(/^[-*]\s+/, '')) : null;
}

/** Text from the CMS: each section with its heading on the left; a list of named points becomes rows. */
export default function RichText({ block, locale, heads = {} }) {
  return sections(block.body).map(({ title, body }, i) => {
    const points = namedPoints(body);
    return (
      <Split key={i} title={title} text={heads[i]}>
        {points ? <Rows items={points} locale={locale} /> : <Markdown locale={locale}>{body}</Markdown>}
      </Split>
    );
  });
}
