// shared banner: pixel road with walking mercenaries, trees, torches and embers (all drawn by pixmerc itself)
(function () {
  const cv = document.getElementById('hero'); if (!cv || !window.PixMerc) return;
  const P = PixMerc, W = window.PixWorld, g = cv.getContext('2d'), H = 48, S = 2;
  let w = 0, px = null, ground = null, walkers = [], embers = [], t = 0, last = performance.now(), acc = 0;
  const classes = ['warrior', 'mage', 'archer', 'rogue', 'knight', 'monk', 'bard', 'samurai', 'gunner', 'necro', 'alchemist', 'summoner', 'cleric'];
  const rnd = P.rng(20261204);
  function blit(c, ox, oy) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = c.get(x, y); if (v === -1) continue; const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= w || Y >= H) continue; px[Y * w + X] = v; } }
  function build() {
    w = Math.ceil(cv.clientWidth / S) || 400; cv.width = w; cv.height = H; px = new Int32Array(w * H);
    ground = new Int32Array(w * H).fill(-1);
    const sky = [0x0f0c18, 0x15112a, 0x1b1636, 0x241c44]; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) ground[y * w + x] = sky[Math.min(3, Math.floor(y / 9))];
    const r = P.rng(77); for (let i = 0; i < w / 3; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * 24); ground[y * w + x] = r() > 0.85 ? 0xfff3b0 : 0x6a5fa0; }
    if (W) { const tl = (k, v) => W.drawTile(k, 'meadow', v, 255, 0); for (let x = 0; x < w; x += 16) { const a = tl('grass', (x >> 4) & 3), b = tl('dirt', (x >> 4) & 3); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { if (x + i < w) { ground[(H - 32 + j) * w + x + i] = a.get(i, j); ground[(H - 16 + j) * w + x + i] = b.get(i, j); } } }
      const props = []; for (let x = 8; x < w - 8; x += 40 + Math.floor(r() * 50)) props.push([r() > 0.45 ? 'tree' : 'bush', x]);
      for (const [k, x] of props) { const pr = W.drawProp(k, 'meadow', 0, 0); for (let y = 0; y < pr.h; y++) for (let xx = 0; xx < pr.w; xx++) { const v = pr.get(xx, y); const X = x + xx, Y = H - 30 - pr.h + 6 + y + (k === 'tree' ? 4 : 10); if (v !== -1 && X < w && Y >= 0 && Y < H) ground[Y * w + X] = v; } } }
    walkers = []; const n = Math.max(4, Math.min(11, Math.floor(w / 90)));
    for (let i = 0; i < n; i++) { const m = P.create(100 + i * 7, classes[(i * 5) % classes.length]); walkers.push({ m, x: (i / n) * (w + 60) - 30, sp: 14 + rnd() * 12, dir: 1 }); }
  }
  function ember(x, y) { embers.push({ x, y, vx: (rnd() - 0.5) * 6, vy: -8 - rnd() * 10, life: 0.6 + rnd() * 0.8 }); }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt; requestAnimationFrame(frame); if (acc < 0.09) return; const d = acc; acc = 0; t += d;
    px.set(ground);
    for (const k of walkers) { k.x += k.sp * d; if (k.x > w + 30) k.x = -34; const fr = P.animFrames(k.m, 'walk'); const sp = P.renderSprite(k.m, 'walk', Math.floor(t * 7 + k.sp) % fr); blit(sp, Math.round(k.x), H - 34); }
    if (W && !cv._torch) cv._torch = [0, 1].map((f) => W.drawProp('torch', 'meadow', 0, f));
    if (cv._torch) for (let x = 40; x < w; x += 170) { const tc = cv._torch[Math.floor(t * 5) & 1]; blit(tc, x, H - 33 - tc.h + 8); if (rnd() < 0.5) ember(x + 8, H - 33 - tc.h + 10); }
    for (const e of embers) { e.x += e.vx * d; e.y += e.vy * d; e.life -= d; const X = Math.round(e.x), Y = Math.round(e.y); if (X >= 0 && Y >= 0 && X < w && Y < H) px[Y * w + X] = e.life > 0.5 ? 0xffe38a : e.life > 0.25 ? 0xff9a2a : 0xc8321a; } embers = embers.filter((e) => e.life > 0);
    const id = g.createImageData(w, H); for (let i = 0; i < px.length; i++) { const v = px[i]; id.data[i * 4] = v >> 16 & 255; id.data[i * 4 + 1] = v >> 8 & 255; id.data[i * 4 + 2] = v & 255; id.data[i * 4 + 3] = 255; } g.putImageData(id, 0, 0);
  }
  build(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 150); }); requestAnimationFrame(frame);
})();
