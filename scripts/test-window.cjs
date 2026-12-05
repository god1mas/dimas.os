const assert = require('node:assert/strict');
(async () => {
  const model = await import('../src/windowManager.ts');
  const area = { width: 1440, height: 852 };
  assert.deepEqual(model.clampBounds({ x: -40, y: 900, width: 2000, height: 120 }, area), { x: 0, y: 602, width: 1440, height: 250 });
  assert.deepEqual(model.modeBounds('left', area), { x: 0, y: 0, width: 720, height: 852 });
  assert.deepEqual(model.modeBounds('right', area), { x: 720, y: 0, width: 720, height: 852 });
  assert.deepEqual(model.modeBounds('maximized', area), { x: 0, y: 0, width: 1440, height: 852 });
  const origin = { x: 200, y: 100, width: 600, height: 500 };
  for (const direction of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
    const resized = model.resizeBounds(origin, direction, -25, -25, area);
    assert.ok(resized.width >= 360 && resized.height >= 250 && resized.x >= 0 && resized.y >= 0, direction);
  }
  let raw = '{rusak';
  global.localStorage = { getItem: () => raw, setItem: (_key, value) => { raw = value; }, removeItem: () => { raw = null; } };
  assert.deepEqual(model.readLayout(), {});
  raw = JSON.stringify({ projects: origin, invalid: { x: Infinity, y: 0, width: 2, height: 2 } });
  assert.deepEqual(model.readLayout(), { projects: origin });
  assert.equal(model.saveLayout({ projects: origin }), true);
  assert.deepEqual(model.readLayout(), { projects: origin });
  model.resetLayout(); assert.deepEqual(model.readLayout(), {});
  global.localStorage = { getItem: () => { throw Error('denied'); }, setItem: () => { throw Error('denied'); }, removeItem: () => { throw Error('denied'); } };
  assert.deepEqual(model.readLayout(), {}); assert.equal(model.saveLayout({}), false); model.resetLayout();
  console.log('PASS window bounds, eight resize directions, modes, validated storage and denied storage');
})().catch(error => { console.error(error); process.exitCode = 1; });
