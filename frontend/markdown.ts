import { calendarDate } from './noteDates';
import DOMPurify from 'dompurify';
import { Marked, Tokenizer, type Tokens } from 'marked';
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

type ImageSize = { width?: number; height?: number };

function attachmentId(href:string) {
  const id = href.startsWith('diary-image:') ? href.slice(12) : '';
  return noteIdPattern.test(id) ? id : undefined;
}

// Consume an entire valid suffix only after Marked has recognized a local image.
// Never rewrite the source, code spans or arbitrary Markdown attributes.
class DiaryTokenizer extends Tokenizer {
  link(src:string) {
    const token = super.link(src);
    if (token?.type!=='image' || !attachmentId(token.href)) return token;
    const suffix = /^\{[ \t]*(width|height)=([1-9]\d{0,3})(?:[ \t]+(width|height)=([1-9]\d{0,3}))?[ \t]*\}/.exec(src.slice(token.raw.length));
    if (!suffix) return token;
    const [raw,a,x,b,y] = suffix;
    if (a===b || +x>4096 || (b && +y>4096)) return token;
    const size:ImageSize = {[a]:+x};
    if (b) Object.assign(size,{[b]:+y});
    token.raw+=raw;
    return Object.assign(token,{size});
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
      image(token:Tokens.Image & {size?:ImageSize}) {
        const id = attachmentId(token.href);
        if (!id) return escape(token.text);
        const width = token.size?.width ? ' data-width="'+token.size.width+'"' : '';
        const height = token.size?.height ? ' data-height="'+token.size.height+'"' : '';
        return '<span data-image="'+id+'"'+width+height+'>'+escape(token.text)+'</span>';
      },
      link(token) {
        const id = linkId(token.href);
        if (id) return noteButton({id},this.parser.parseInline(token.tokens));
        const label = this.parser.parseInline(token.tokens);
        if (token.href.startsWith('diary-day:')) {
          const day = token.href.slice('diary-day:'.length);
          if (!calendarDate(day)) return label;
          return '<button type="button" data-day="'+day+'" title="Im Tagebuch öffnen">'+(label || day)+'</button>';
        }
        if (!/^https?:\/\//i.test(token.href)) return label;
        return '<a rel="noopener noreferrer" target="_blank" href="' + escape(token.href) + '">' + label + '</a>';
      }
    }
  });
  parser.setOptions({tokenizer:new DiaryTokenizer()});
  const html = DOMPurify.sanitize(parser.parse(source, { async: false }), {
    ALLOWED_TAGS: ['p','br','strong','em','del','ul','ol','li','pre','code','blockquote','hr','h1','h2',
      'h3','h4','h5','h6','table','thead','tbody','th','td','tr','button','a','span'],
    ALLOWED_ATTR: ['data-wiki','data-day','title','data-image','data-width','data-height','type','href','rel','target','align'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false
  });
  return { html, targets };
}
