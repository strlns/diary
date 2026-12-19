import DOMPurify from 'dompurify';
import { Marked } from 'marked';

function escape(text: string) {
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

export function markdown(source: string) {
  try {
    return render(source);
  } catch {
    return { html: '<p>Vorschau nicht möglich. Der Markdown-Text bleibt erhalten.</p>', targets: [] as string[] };
  }
}

function render(source: string) {
  const targets: string[] = [];
  const parser = new Marked({
    extensions: [{
      name: 'wiki', level: 'inline',
      start(src) { return src.indexOf('[['); },
      tokenizer(src) {
        const match = /^\[\[([^\[\]\n]{1,160})\]\]/.exec(src);
        if (match?.[1].trim()) return { type: 'wiki', raw: match[0], text: match[1].trim() };
      },
      renderer(token) {
        targets.push(token.text);
        return '<button type="button" data-wiki="' + (targets.length-1) + '">' + escape(token.text) + '</button>';
      }
    }],
    renderer: {
      checkbox: token => token.checked ? '☑ ' : '☐ ',
      html: token => escape(token.text),
      image: token => escape(token.text),
      link(token) {
        const label = this.parser.parseInline(token.tokens);
        if (!/^https?:\/\//i.test(token.href)) return label;
        return '<a rel="noopener noreferrer" target="_blank" href="' + escape(token.href) + '">' + label + '</a>';
      }
    }
  });
  const html = DOMPurify.sanitize(parser.parse(source, { async: false }), {
    ALLOWED_TAGS: ['p','br','strong','em','del','ul','ol','li','pre','code','blockquote','hr','h1','h2',
      'h3','h4','h5','h6','table','thead','tbody','th','td','tr','button','a'],
    ALLOWED_ATTR: ['data-wiki','type','href','rel','target','align'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false
  });
  return { html, targets };
}
