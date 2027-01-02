import { l, language } from './i18n.ts';
import { FileText } from 'lucide-preact';
import type { ComponentChildren } from 'preact';
import { useMemo } from 'preact/hooks';
import { markdown } from './markdown';

// Read the sanitized Markdown in an inert template. Only text, headings and
// note icons reach the preview, which can itself be inside a button.
function lines(source: string, titles: Map<string, string>) {
  const template = document.createElement('template');
  const { html, targets } = markdown(source);
  template.innerHTML = html;
  const result: ComponentChildren[] = [];
  let line: ComponentChildren[] = [];
  let heading = false;
  function flush() {
    if (line.some((part) => typeof part !== 'string' || part.trim())) {
      if (result.length) result.push('\n');
      result.push(heading ? <strong>{line}</strong> : line);
    }
    line = [];
  }
  function visit(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      (node.textContent ?? '').split('\n').forEach((part, i) => {
        if (i) flush();
        if (part) line.push(part);
      });
      return;
    }
    if (!(node instanceof Element)) return;
    if (node.hasAttribute('data-image')) return;
    if (node.hasAttribute('data-wiki')) {
      const target = targets[Number(node.getAttribute('data-wiki'))];
      // Explicit Markdown labels survive. UUID-only wiki links need the current title.
      const title =
        target && 'id' in target && node.getAttribute('data-link-source')?.startsWith('[[')
          ? titles.get(target.id)
          : undefined;
      if (title) line.push(title);
      else node.childNodes.forEach(visit);
      line.push(<FileText class="preview-icon" aria-label={l('Note')} />);
      return;
    }
    if (node.matches('tr')) {
      flush();
      Array.from(node.children).forEach((cell, index) => {
        if (index) line.push(' · ');
        cell.childNodes.forEach(visit);
      });
      flush();
      return;
    }
    const block = node.matches('h1,h2,h3,h4,h5,h6,p,li,blockquote,pre,br,hr');
    if (block) flush();
    const previous = heading;
    if (/^H[1-6]$/.test(node.tagName)) heading = true;
    node.childNodes.forEach(visit);
    if (block) flush();
    heading = previous;
  }
  template.content.childNodes.forEach(visit);
  flush();
  return result;
}

export function TextPreview({
  source,
  titles,
  fallback,
}: {
  source: string;
  titles: Map<string, string>;
  fallback?: string;
}) {
  const content = useMemo(() => (source ? lines(source, titles) : []), [source, titles, language]);
  return <span class="text-preview">{content.length ? content : fallback}</span>;
}
