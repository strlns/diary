import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import { noteIdPattern, legacyPattern, linkId, type NoteTarget } from './noteLinks';

function escape(text: string) {
  return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

export function markdown(source: string) {
  try {
    return render(source);
  } catch {
    return { html: '<p>Vorschau nicht möglich. Der Markdown-Text bleibt erhalten.</p>', targets: [] as NoteTarget[] };
  }
}

function render(source: string) {
  const targets: NoteTarget[] = [];
  function noteButton(target: NoteTarget, label: string) {
    const index = targets.push(target)-1;
    return '<button type="button" data-wiki="' + index + '">' + label + '</button>';
  }
  const parser = new Marked({
    extensions: [{
      name: 'wiki', level: 'inline',
      start(src) { return src.indexOf('[['); },
      tokenizer(src) {
        const match = legacyPattern.exec(src);
        if (match?.[1].trim()) return { type: 'wiki', raw: match[0], text: match[1].trim() };
      },
      renderer(token) {
        return noteButton({title:token.text},escape(token.text));
      }
    }],
    renderer: {
      checkbox: token => token.checked ? '☑ ' : '☐ ',
      html: token => escape(token.text),
      image(token) {
        const id = token.href.startsWith('diary-image:') ? token.href.slice(12) : '';
        if (!noteIdPattern.test(id)) return escape(token.text);
        return '<span data-image="'+id+'">'+escape(token.text)+'</span>';
      },
      link(token) {
        const id = linkId(token.href);
        if (id) return noteButton({id},this.parser.parseInline(token.tokens));
        const label = this.parser.parseInline(token.tokens);
        if (!/^https?:\/\//i.test(token.href)) return label;
        return '<a rel="noopener noreferrer" target="_blank" href="' + escape(token.href) + '">' + label + '</a>';
      }
    }
  });
  const html = DOMPurify.sanitize(parser.parse(source, { async: false }), {
    ALLOWED_TAGS: ['p','br','strong','em','del','ul','ol','li','pre','code','blockquote','hr','h1','h2',
      'h3','h4','h5','h6','table','thead','tbody','th','td','tr','button','a','span'],
    ALLOWED_ATTR: ['data-wiki','data-image','type','href','rel','target','align'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false
  });
  return { html, targets };
}
