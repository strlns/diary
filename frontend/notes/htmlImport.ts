import { formattedContent, UnsupportedTable } from '../editor/formattedPaste';
import { l } from '../i18n';
import { recipes } from './recipe';
import { literal, limit, maxBody, ImportError } from './importText';

export async function readHtml(file: File) {
  if (!/\.html?$/i.test(file.name)) throw new ImportError(l('Select a single .html or .htm file.'));
  if (file.size > 1024 * 1024) throw limit();
  let source: string;
  try {
    source = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new ImportError(l('Unreadable UTF-8 file.'));
  }
  return source;
}

function checkTree(root: DocumentFragment) {
  const stack: [Node, number][] = [[root, 0]];
  let count = 0;
  while (stack.length) {
    const [parent, depth] = stack.pop()!;
    for (const child of parent.childNodes) {
      if (++count > 20000 || depth >= 64) throw limit();
      // Template children live in a separate fragment (possibly another realm).
      const nested =
        child.nodeType === Node.ELEMENT_NODE && (child as Element).localName === 'template'
          ? (child as HTMLTemplateElement).content
          : undefined;
      stack.push([nested ?? child, depth + 1]);
    }
  }
}

function plain(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE)
    return literal((node.textContent ?? '').replace(/\s+/g, ' '));
  const tag = (node as Element).localName;
  if (tag === 'br') return '\n';
  const inner = Array.from(node.childNodes, plain).join('');
  if (tag === 'td' || tag === 'th') return inner.trim() + ' · ';
  if (tag === 'tr') return '\n' + inner.trim().replace(/·$/, '') + '\n';
  return /^(p|div|li|h[1-6]|pre|table|section|article)$/.test(tag) ? '\n' + inner + '\n' : inner;
}

export function extractHtml(source: string) {
  if (source.length > 1000000) throw limit();
  if (
    source.startsWith('PK\x03\x04') ||
    /^(%PDF-|MIME-Version:)/i.test(source) ||
    source.includes('\0')
  )
    throw new ImportError(l('Unreadable UTF-8 file.'));
  const template = document.createElement('template');
  template.innerHTML = source;
  const root = template.content;
  checkTree(root);
  root
    .querySelectorAll('svg,math,noscript,iframe,object,embed,template')
    .forEach((n) => n.remove());
  const blocks = Array.from(root.querySelectorAll('script:not([src])'))
    .filter(
      (n) =>
        n.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
        n.getAttribute('type')?.trim().toLowerCase() === 'application/ld+json',
    )
    .map((n) => n.textContent ?? '');
  const { found, invalid } = recipes(blocks);
  const omitted = root.querySelectorAll(
    'form,button,textarea,input,select,img,picture,audio,video,canvas',
  );
  omitted.forEach((n) => n.remove());
  root
    .querySelectorAll('script,style,link,meta,base,title,head,[hidden],[aria-hidden="true" i]')
    .forEach((n) => n.remove());
  const heading = root.querySelector('h1,h2,h3,h4,h5,h6')?.textContent?.trim() ?? '';
  let body: string;
  let simplified = false;
  try {
    body = formattedContent(root, literal, maxBody);
  } catch (error) {
    if (error instanceof RangeError) throw limit();
    if (!(error instanceof UnsupportedTable)) throw error;
    simplified = true;
    body = plain(root)
      .trim()
      .split(/\n+/)
      .map((s) => s.trim())
      .join('  \n');
  }
  if (body.length > maxBody) throw limit();
  if (!body && !found.length) throw new ImportError(l('No readable page text or recipe found.'));
  return { found, invalid, heading, body, simplified, omitted: omitted.length > 0 };
}
export type HtmlResult = ReturnType<typeof extractHtml>;
