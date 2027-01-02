import { l } from '../i18n.ts';
import { literal, limit, maxBody } from './importText.ts';

type RecordValue = Record<string, unknown>;
function object(value: unknown): value is RecordValue {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : value == null ? [] : [value];
}
function isType(data: RecordValue, name: string) {
  return list(data['@type']).some(
    (t) => t === name || t === 'https://schema.org/' + name || t === 'http://schema.org/' + name,
  );
}
function text(value: unknown) {
  return typeof value === 'string'
    ? value
        .replaceAll('\0', '�')
        .replace(/[\uD800-\uDFFF]/gu, '�')
        .replace(/\s+/g, ' ')
        .trim()
    : '';
}

function recipe(data: RecordValue) {
  const ingredients = list(data.recipeIngredient).map(text);
  let skipped = ingredients.filter((i) => !i).length;
  const items = ingredients.filter(Boolean).map((i) => '- ' + literal(i));
  const steps: string[] = [];
  let count = 0;
  let number = 0;
  function step(value: unknown) {
    if (object(value) && isType(value, 'HowToSection')) {
      const name = text(value.name);
      const children = list(value.itemListElement);
      if (!children.length) skipped++;
      if (name) steps.push('\n### ' + literal(name) + '\n');
      number = 0;
      children.forEach(step);
      return;
    }
    const line = text(object(value) && isType(value, 'HowToStep') ? value.text : value);
    if (!line) {
      skipped++;
      return;
    }
    count++;
    steps.push(++number + '. ' + literal(line));
  }
  if (typeof data.recipeInstructions === 'string') {
    const lines = data.recipeInstructions
      .trim()
      .split(/\r\n?|\n/)
      .map(text);
    if (lines.some(Boolean)) {
      count++;
      steps.push(lines.map(literal).join('  \n'));
    }
  } else list(data.recipeInstructions).forEach(step);
  if (!items.length && !count) return;
  const parts: string[] = [];
  const description = text(data.description);
  if (description) parts.push(literal(description));
  const details: string[] = [];
  for (const [key, label] of [
    ['recipeYield', 'Yield'],
    ['prepTime', 'Prep time'],
    ['cookTime', 'Cooking time'],
    ['totalTime', 'Total time'],
  ]) {
    const value = data[key];
    const line = typeof value === 'number' && Number.isFinite(value) ? String(value) : text(value);
    if (line) details.push(l(label) + ': ' + literal(line));
  }
  if (details.length) parts.push(details.join('  \n'));
  if (items.length) parts.push('## ' + l('Ingredients') + '\n\n' + items.join('\n'));
  if (count) parts.push('## ' + l('Instructions') + '\n\n' + steps.join('\n').trim());
  return {
    title: text(data.name),
    body: parts.join('\n\n'),
    skipped,
    missingIngredients: !items.length,
    missingSteps: !count,
  };
}

export type Recipe = NonNullable<ReturnType<typeof recipe>>;
export function incomplete(r: Recipe) {
  return r.missingIngredients || r.missingSteps || r.skipped > 0;
}

// Only project known fields from bounded JSON trees. No context or @id resolution.
export function recipes(blocks: string[]) {
  const found: Recipe[] = [];
  let invalid = 0;
  let nodes = 0;
  let size = 0;
  let bytes = 0;
  for (const block of blocks) {
    bytes += new TextEncoder().encode(block).length;
    if (bytes > 256 * 1024) throw limit();
    let root: unknown;
    try {
      root = JSON.parse(block);
    } catch {
      invalid++;
      continue;
    }
    const candidates: RecordValue[] = [];
    function visit(value: unknown, depth: number) {
      if (depth > 32 || ++nodes > 20000) throw limit();
      if (object(value) && isType(value, 'Recipe')) candidates.push(value);
      if (value && typeof value === 'object')
        for (const child of Object.values(value)) visit(child, depth + 1);
    }
    visit(root, 0);
    for (const candidate of candidates) {
      const item = recipe(candidate);
      if (!item) {
        invalid++;
        continue;
      }
      size += item.body.length;
      if (size > maxBody || found.length >= 100) throw limit();
      found.push(item);
    }
  }
  return { found, invalid };
}
