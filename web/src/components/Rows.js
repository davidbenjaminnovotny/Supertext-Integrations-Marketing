import Markdown from './Markdown';

/** Takes "**Name**: text" or "Name: text" apart; without a short name in front everything is the text. */
export function nameAndText(source) {
  const [, name, text] = /^(?:\*\*)?([^*.:]{2,60}?)(?:\*\*:|:\*\*|:)\s+(\S[\s\S]*)$/.exec(source) || [];
  // A lower case start is the rest of a sentence, not the explanation of a name.
  return name && (source.startsWith('**') || text[0] !== text[0].toLowerCase()) ? { name, text } : { text: source };
}

/** A list in two columns: a short name and what it means. Points without a name span both. */
export default function Rows({ items, locale }) {
  return (
    <ul className="rows">
      {items.map((item, i) => {
        const { name, text } = typeof item === 'string' ? nameAndText(item) : item;
        return (
          <li key={i} className={name ? undefined : 'single'}>
            {name && <b>{name}</b>}
            <Markdown locale={locale} className="row-text">{text}</Markdown>
          </li>
        );
      })}
    </ul>
  );
}
