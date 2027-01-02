import { linkLabel } from '../noteLinks';

// Template contents stay inert. Only text and explicitly mapped structures leave the template.
export function formattedPaste(html: string) {
  if (!html || html.length > 1000000 || html.includes('\0')) return '';
  const template = document.createElement('template');
  template.innerHTML = html;
  return formattedContent(template.content);
}

export class UnsupportedTable extends Error {}

export function formattedContent(
  root: DocumentFragment,
  literal = (text: string) => linkLabel(text).replace(/([#+.-])/g, '\\$1'),
  maxLength = Infinity,
) {
  root
    .querySelectorAll(
      'script,style,svg,math,noscript,iframe,object,embed,template,head,title,[hidden]',
    )
    .forEach((n) => n.remove());
  function children(node: Node): string {
    let result = '';
    for (const child of node.childNodes) {
      result += render(child);
      if (result.length > maxLength) throw new RangeError();
    }
    return result;
  }
  function render(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      // Read only the whitespace hint. The CSP blocks applying clipboard styles.
      const style = node.parentElement?.closest('[style*="white-space" i]')?.getAttribute('style');
      const preserve =
        /(?:^|;)\s*white-space\s*:\s*(?:pre(?:-wrap|-line)?|break-spaces)\s*(?:!important\s*)?(?:;|$)/i.test(
          style ?? '',
        );
      const lines = preserve ? text.split(/\r\n?|[\n\u2028]/) : [text];
      return lines.map((line) => literal(line.replace(/\s+/g, ' '))).join('  \n');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.localName;
    if (tag === 'pre' || tag === 'code') {
      const text = el.textContent ?? '';
      const fence = '`'.repeat(
        Math.max(
          tag === 'pre' ? 3 : 1,
          (text.match(/`+/g) ?? []).reduce<number>((max, run) => Math.max(max, run.length + 1), 0),
        ),
      );
      return tag === 'pre'
        ? '\n\n' + fence + '\n' + text.replace(/\n$/, '') + '\n' + fence + '\n\n'
        : fence + ' ' + text.replace(/\n/g, ' ') + ' ' + fence;
    }
    if (tag === 'br') return '  \n';
    if (tag === 'table') {
      const rows = Array.from((el as HTMLTableElement).rows, (r) =>
        Array.from(r.cells, (c) => {
          if (c.colSpan !== 1 || c.rowSpan !== 1 || c.querySelector('table'))
            throw new UnsupportedTable();
          return children(c)
            .trim()
            .replace(/\s*\n\s*/g, ' ');
        }),
      );
      const width = rows[0]?.length;
      if (!width || rows.some((r) => r.length !== width)) throw new UnsupportedTable();
      if (!el.querySelector('tr:first-child th')) rows.unshift(Array(width).fill(''));
      rows.splice(1, 0, Array(width).fill('---'));
      return '\n\n' + rows.map((row) => '| ' + row.join(' | ') + ' |').join('\n') + '\n\n';
    }
    if (tag === 'ol' || tag === 'ul') {
      let n = Number(el.getAttribute('start')) || 1;
      return (
        '\n\n' +
        Array.from(el.children)
          .filter((li) => li.localName === 'li')
          .map((li) => {
            const prefix = tag === 'ol' ? n++ + '. ' : '- ';
            return (
              prefix +
              children(li)
                .trim()
                .replace(/\n\s*\n/g, '\n')
                .replaceAll('\n', '\n' + ' '.repeat(prefix.length))
            );
          })
          .join('\n') +
        '\n\n'
      );
    }
    const body = children(el),
      trim = body.trim();
    if (!trim) return body;
    if (/^h[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(Number(tag[1])) + ' ' + trim + '\n\n';
    if (['p', 'div', 'section', 'article', 'header', 'footer', 'main'].includes(tag))
      return '\n\n' + trim + '\n\n';
    if (tag === 'blockquote') return '\n\n> ' + trim.replaceAll('\n', '\n> ') + '\n\n';
    const mark = tag === 'strong' || tag === 'b' ? '**' : tag === 'i' || tag === 'em' ? '*' : '';
    return mark ? body.replace(trim, () => mark + trim + mark) : body;
  }
  return children(root).trim();
}
