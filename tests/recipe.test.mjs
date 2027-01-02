import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recipes, incomplete } from '../frontend/notes/recipe.ts';
import { setLanguage } from '../frontend/i18n.ts';

test('Recipe JSON-LD keeps quantities, grouping, and source order across blocks', () => {
  setLanguage('de');
  const a = {
    '@type': ['Thing', 'https://schema.org/Recipe'],
    name: 'Birnen',
    recipeIngredient: ['2 Birnen', '½ TL Zimt'],
    recipeInstructions: [{ '@type': 'HowToStep', text: 'Birnen teilen.' }, 'Mit Zimt bestreuen.'],
  };
  const b = {
    '@type': 'Recipe',
    name: 'Birnen',
    recipeIngredient: '1,5 kg Obst',
    recipeInstructions: [
      {
        '@type': 'HowToSection',
        name: 'Teig',
        itemListElement: ['Mischen.', { '@type': 'HowToStep', text: 'Bei 180 °C backen.' }],
      },
    ],
    image: 'https://example.invalid/ignore',
  };
  const result = recipes(['{', JSON.stringify([{ '@graph': [a] }, b]), '{"@type":"Recipe"}']);
  assert.equal(result.invalid, 2);
  assert.equal(result.found.length, 2);
  const [first, second] = result.found;
  assert.equal(
    first.body,
    '## Zutaten\n\n- 2 Birnen\n- ½ TL Zimt\n\n## Zubereitung\n\n1. Birnen teilen.\n2. Mit Zimt bestreuen.',
  );
  assert.equal(
    second.body,
    '## Zutaten\n\n- 1,5 kg Obst\n\n## Zubereitung\n\n### Teig\n\n1. Mischen.\n2. Bei 180 °C backen.',
  );
  assert.equal(incomplete(first), false);
});
test('Recipe fields are literal text and unsupported steps do not silently disappear', () => {
  setLanguage('en');
  const { found } = recipes([
    JSON.stringify({
      '@type': 'Recipe',
      recipeIngredient: ['[[Title]]', '<img src=x>', {}, ''],
      recipeInstructions: [{ '@id': 'https://example.invalid' }, 'Taste.'],
    }),
  ]);
  assert.equal(found[0].skipped, 3);
  assert.equal(incomplete(found[0]), true);
  assert.equal(
    found[0].body,
    '## Ingredients\n\n- \\[\\[Title\\]\\]\n- \\<img src\\=x\\>\n\n## Instructions\n\n1. Taste.',
  );
});
test('Recipe parsing bounds total bytes, depth, nodes and candidate count', () => {
  for (const blocks of [
    [' '.repeat(200000), ' '.repeat(70000)],
    ['['.repeat(35) + '0' + ']'.repeat(35)],
    [JSON.stringify(Array(20000).fill(1))],
    [JSON.stringify(Array(101).fill({ '@type': 'Recipe', recipeIngredient: 'apple' }))],
  ])
    assert.throws(() => recipes(blocks), /limit|komplex/);
});
