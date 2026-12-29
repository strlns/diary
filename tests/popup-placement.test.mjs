import test from 'node:test';
import assert from 'node:assert/strict';
import { clipped, dock, placement, selectionAnchor } from '../frontend/editor/popupPlacement.ts';

const bounds = { left: 8, right: 382, top: 8, bottom: 836 };
const size = { width: 180, height: 44, minimum: 44 };
const line = (top) => ({ left: 35, top, bottom: top + 22 });

test('crossing the middle moves the mouse action by three pixels and keeps the touch bar stable', () => {
  const first = placement(bounds, line(410), 'selection', size);
  const next = placement(bounds, line(413), 'selection', size, first.side);
  assert.equal(first.x, 8);
  assert.equal(next.y - first.y, 3);
  const bar = dock(bounds, line(410), 374, 54);
  assert.equal(bar.y, 782);
  assert.deepEqual(dock(bounds, line(413), 374, 54, bar.side), bar);
  const upper = dock(bounds, line(710), 374, 54, bar.side);
  assert.equal(upper.y, 8);
  assert.equal(dock(bounds, line(90), 374, 54, upper.side).y, 782);
});

test('a shifted, narrow viewport must fit the whole action away from the selection', () => {
  const small = { left: 18, right: 322, top: 258, bottom: 442 };
  assert.deepEqual(dock(small, line(270), 304, 64), { x: 18, y: 378, height: 64, side: 'below' });
  assert.equal(dock(small, line(335), 304, 80), undefined);
  assert.equal(dock(small, line(270), 320, 44), undefined);
});

test('forward and backward selections use the active visible fragment and protect both lines', () => {
  const first = { left: 260, right: 400, top: 280, bottom: 300 };
  const last = { left: 0, right: 60, top: 300, bottom: 320 };
  const fragments = [first, last];
  assert.deepEqual(selectionAnchor(fragments, first, bounds), { left: 321, top: 280, bottom: 320 });
  assert.deepEqual(selectionAnchor(fragments, last, bounds), { left: 34, top: 280, bottom: 320 });
  assert.deepEqual(selectionAnchor(fragments, first, { ...bounds, top: 305 }), {
    left: 34,
    top: 305,
    bottom: 320,
  });
  assert.equal(selectionAnchor(fragments, last, { ...bounds, top: 320 }), undefined);
});

test('zero-width caret flips when the keyboard opens, then constrains only the list', () => {
  const caret = clipped({ left: 370, right: 370, top: 210, bottom: 232 }, bounds);
  const list = { ...size, height: 132 };
  assert.deepEqual(placement(bounds, caret, 'caret', list), {
    x: 202,
    y: 238,
    height: 132,
    side: 'below',
  });
  const narrow = { ...bounds, bottom: 250 };
  assert.equal(placement(narrow, caret, 'caret', list, 'below').y, 72);
  assert.equal(placement({ ...narrow, top: 150 }, caret, 'caret', list).height, 54);
  assert.equal(placement({ ...narrow, top: 190 }, caret, 'caret', list), undefined);
});
