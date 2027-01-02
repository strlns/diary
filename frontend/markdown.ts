import { l } from './i18n.ts';
import { linkPrivacy } from './linkPrivacy';
import { calendarDate } from './noteDates';
import DOMPurify from 'dompurify';
import { Marked, Tokenizer, type Tokens } from 'marked';
import { imageId, imageSize, type ImageSize } from './imageMarkdown';
import { legacyPattern, linkId, noteIdPattern, type NoteTarget } from './noteLinks';

function escape(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function markdown(source: string, title?: (id: string) => string | undefined) {
  try {
    return render(source, title);
  } catch {
    return {
      html: '<p>' + escape(l('Preview unavailable. Your Markdown is preserved.')) + '</p>',
      targets: [] as NoteTarget[],
      days: new Set<string>(),
      images: new Map<string, string>(),
    };
  }
}

// Consume an entire valid suffix only after Marked has recognized a local image.
// Never rewrite the source, code spans or arbitrary Markdown attributes.
class DiaryTokenizer extends Tokenizer {
  link(src: string) {
    const token = super.link(src);
    if (token?.type !== 'image' || !imageId(token.href)) return token;
    const suffix = imageSize(src.slice(token.raw.length));
    if (!suffix) return token;
    token.raw += suffix.raw;
    const { size } = suffix;
    return Object.assign(token, { size });
  }
}

// Fail closed for imports. The normal preview intentionally catches parser errors
// and renders some unsupported destinations as plain labels.
export function importPreview(source: string) {
  const result = render(source, undefined, true);
  const template = document.createElement('template');
  template.innerHTML = result.html;
  if (
    result.targets.length ||
    result.days.size ||
    result.images.size ||
    template.content.querySelector('a,button,[data-image]')
  )
    throw Error();
  return result.html;
}

function render(source: string, title?: (id: string) => string | undefined, importing = false) {
  const targets: NoteTarget[] = [];
  const days = new Set<string>(),
    images = new Map<string, string>();
  const linkSource = (raw: string, target: string) =>
    ' data-link-source="' + escape(raw) + '" data-link-target="/' + escape(target) + '"';
  function noteButton(target: NoteTarget, label: string, raw: string, href: string) {
    const index = targets.push(target) - 1;
    return (
      '<button type="button" data-wiki="' +
      index +
      '"' +
      linkSource(raw, href) +
      '>' +
      label +
      '</button>'
    );
  }
  const parser = new Marked({
    extensions: [
      {
        name: 'wiki',
        level: 'inline',
        start(src) {
          return src.indexOf('[[');
        },
        tokenizer(src) {
          const match = legacyPattern.exec(src);
          if (match?.[1].trim()) return { type: 'wiki', raw: match[0], text: match[1].trim() };
        },
        renderer(token) {
          if (noteIdPattern.test(token.text)) {
            const id = token.text;
            return noteButton(
              { id },
              escape(title?.(id) ?? l('Linked note')),
              token.raw,
              'diary-note:' + id,
            );
          }
          return noteButton({ title: token.text }, escape(token.text), token.raw, token.text);
        },
      },
    ],
    renderer: {
      tablecell(cell) {
        const prefix = /^:diary-(ul|ol|quote): /.exec(cell.text);
        const first = cell.tokens[0];
        if (!prefix || first?.type !== 'text' || !first.raw.startsWith(prefix[0])) return false;
        const tokens = [
          {
            ...first,
            raw: first.raw.slice(prefix[0].length),
            text: first.text.slice(prefix[0].length),
          },
          ...cell.tokens.slice(1),
        ];
        const body = this.parser.parseInline(tokens);
        const tag = cell.header ? 'th' : 'td';
        const align = cell.align ? ' align="' + cell.align + '"' : '';
        const content =
          prefix[1] === 'quote'
            ? '<blockquote>' + body + '</blockquote>'
            : '<' + prefix[1] + '><li>' + body + '</li></' + prefix[1] + '>';
        return '<' + tag + align + '>' + content + '</' + tag + '>';
      },
      checkbox: (token) => (token.checked ? '☑ ' : '☐ '),
      html: (token) => escape(token.text),
      image(token: Tokens.Image & { size?: ImageSize }) {
        const id = imageId(token.href);
        if (!id) return escape(token.text);
        images.set(id, token.text);
        const width = token.size?.width ? ' data-width="' + token.size.width + '"' : '';
        const height = token.size?.height ? ' data-height="' + token.size.height + '"' : '';
        return (
          '<span data-image="' + id + '"' + width + height + '>' + escape(token.text) + '</span>'
        );
      },
      link(token) {
        const id = linkId(token.href);
        if (id) {
          const label =
            this.parser.parseInline(token.tokens) || escape(title?.(id) ?? l('Linked note'));
          return noteButton({ id }, label, token.raw, token.href);
        }
        const label = this.parser.parseInline(token.tokens);
        if (token.href.startsWith('diary-day:')) {
          const day = token.href.slice('diary-day:'.length);
          if (!calendarDate(day)) return label;
          days.add(day);
          return (
            '<button type="button" data-day="' +
            day +
            '" title="' +
            escape(l('Open in diary')) +
            '"' +
            linkSource(token.raw, token.href) +
            '>' +
            (label || day) +
            '</button>'
          );
        }
        if (!/^https?:\/\//i.test(token.href)) return label;
        return (
          '<a rel="' +
          linkPrivacy.rel +
          '" referrerpolicy="' +
          linkPrivacy.referrerPolicy +
          '" target="_blank" href="' +
          escape(token.href) +
          '"' +
          linkSource(token.raw, token.href) +
          '>' +
          label +
          '</a>'
        );
      },
    },
  });
  parser.setOptions({ tokenizer: new DiaryTokenizer() });
  if (importing)
    parser.use({
      walkTokens(token) {
        if (['def', 'link', 'image', 'wiki', 'html'].includes(token.type)) throw Error();
      },
    });
  const html = DOMPurify.sanitize(parser.parse(source, { async: false }), {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'del',
      'ul',
      'ol',
      'li',
      'pre',
      'code',
      'blockquote',
      'hr',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'table',
      'thead',
      'tbody',
      'th',
      'td',
      'tr',
      'button',
      'a',
      'span',
    ],
    ALLOWED_ATTR: [
      'data-wiki',
      'data-day',
      'data-link-source',
      'data-link-target',
      'title',
      'data-image',
      'data-width',
      'data-height',
      'type',
      'href',
      'rel',
      'referrerpolicy',
      'target',
      'align',
    ],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
  return { html, targets, days, images };
}
