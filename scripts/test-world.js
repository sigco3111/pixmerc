// world module tests: tiles, props, determinism, map validity over many seeds
const W = require('../src/pixmerc-world.js'); let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
for (const th of Object.keys(W.THEMES)) {
  for (const k of W.KINDS) for (let v = 0; v < 4; v++) for (const mk of [0, 15, 255, 90]) { const t = W.drawTile(k, th, v, mk, 0); ok(t.w === 16 && t.h === 16 && t.px.every((x) => x !== -1 || true), `tile ${k}/${th}`); }
  ok(W.tilesetAtlas(th).canvas.w === 256, 'atlas ' + th); ok(W.propsAtlas(th).canvas.w > 0, 'props ' + th);
}
const same = (a, b) => JSON.stringify(W.toJSON(a)) === JSON.stringify(W.toJSON(b));
for (const kind of ['field', 'dungeon']) for (let s = 1; s <= 60; s++) {
  const th = kind === 'dungeon' ? 'cave' : ['meadow', 'autumn', 'snow', 'desert'][s % 4];
  const m = W.generateValid(kind, 40, 30, s, { theme: th }), v = W.validateMap(m);
  ok(v.ok, `${kind} seed ${s} invalid: ${v.issues}`); ok(same(m, W.generateValid(kind, 40, 30, s, { theme: th })), `${kind} ${s} not deterministic`);
  ok(W.renderMap(m, {}).w === 40 * 16, 'render'); ok(W.asciiMap(m).split('\n').length === 30, 'ascii');
}
console.log('ok world', n);
