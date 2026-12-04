const module = { exports: {} }; const root = {};
// pixmerc: parts-assembly pixel mercenary generator (MIT). Pure JS, no deps; browser + node.
// Buffers are {w,h,px: Uint32Array of 0xRRGGBB or -1 for transparent}.
(function (root) {
  const hex = (s) => parseInt(s.slice(1), 16);
  const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  const pack = (r, g, b) => ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  const mix = (c, t, k) => { const a = rgb(c), b = rgb(t); return pack(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); };
  const shade = (c, k = 0.28) => mix(c, 0x1a1030, k);
  const light = (c, k = 0.22) => mix(c, 0xfff4d8, k);

  function Canvas(w, h) { this.w = w; this.h = h; this.px = new Int32Array(w * h).fill(-1); }
  Canvas.prototype.get = function (x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.px[y * this.w + x]; };
  Canvas.prototype.set = function (x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; };
  // fill a mask function with auto shading: top edge light, bottom/right edge dark
  Canvas.prototype.fillMask = function (inMask, base, opt = {}) {
    const sh = opt.shade ?? shade(base), hi = opt.hi ?? light(base);
    const pts = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (inMask(x, y)) pts.push([x, y]);
    for (const [x, y] of pts) {
      let c = base;
      if (!opt.flat) {
        if (!inMask(x, y + 1) || !inMask(x + 1, y + 1) && !inMask(x + 1, y)) c = sh;
        else if (!inMask(x + 1, y) && !opt.noSideShade) c = sh;
        else if (!inMask(x, y - 1) || (!inMask(x - 1, y) && !opt.noSideShade && y < 99)) c = hi;
      }
      this.set(x, y, c);
    }
  };
  Canvas.prototype.rect = function (x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); };
  Canvas.prototype.rectS = function (x, y, w, h, base, opt) { this.fillMask((a, b) => a >= x && a < x + w && b >= y && b < y + h, base, opt); };
  Canvas.prototype.pts = function (list, c) { for (const [x, y] of list) this.set(x, y, c); };
  // rounded blob
  const blob = (cx, cy, rw, rh, p = 3) => (x, y) => Math.pow(Math.abs(x + 0.5 - cx) / rw, p) + Math.pow(Math.abs(y + 0.5 - cy) / rh, p) <= 1;
  // 1px outline pass: each outline pixel = darkened neighbour color
  Canvas.prototype.outline = function (col) {
    const add = [];
    for (let y = -1; y <= this.h; y++) for (let x = -1; x <= this.w; x++) {
      if (this.get(x, y) !== -1) continue;
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => this.get(x + a, y + b)).filter((v) => v !== -1);
      if (n.length) add.push([x, y, col ?? mix(n[0], 0x100818, 0.78)]);
    }
    for (const [x, y, c] of add) this.set(x, y, c);
  };

  // ---------- palettes ----------
  const SKIN = { fair: hex('#f4cfae'), tan: hex('#d9a073'), brown: hex('#a56a43'), dark: hex('#6e4429'), orc: hex('#7ca356'), pale: hex('#d7d3e6') };
  const HAIR = { black: hex('#2a2330'), brown: hex('#6b4128'), blond: hex('#e2b653'), red: hex('#b8412f'), white: hex('#e8e6ef'), blue: hex('#3f68b8'), green: hex('#4f8a4a'), pink: hex('#d6709f') };
  const CLASS = {
    warrior: { main: hex('#8f9aae'), trim: hex('#c0452f'), under: hex('#5b3d3d') },
    archer: { main: hex('#4f8a4a'), trim: hex('#8a5a2d'), under: hex('#5f4a32') },
    mage: { main: hex('#5a4bb0'), trim: hex('#e2b653'), under: hex('#3a2f78') },
    cleric: { main: hex('#e9e6ef'), trim: hex('#d9a93b'), under: hex('#b9b3c9') },
    rogue: { main: hex('#3e4457'), trim: hex('#b8412f'), under: hex('#2a2d3d') },
  };
  const VARIANTS = {
    warrior: [{}, { main: hex('#6f86b8'), trim: hex('#e2b653') }, { main: hex('#a08a6a'), trim: hex('#3f6aa8') }, { main: hex('#5f6678'), trim: hex('#8a3fb8'), under: hex('#3a3a4a') }],
    archer: [{}, { main: hex('#8a6a3f'), trim: hex('#4f8a4a') }, { main: hex('#3f6a8a'), trim: hex('#e2b653') }, { main: hex('#6a4f8a'), trim: hex('#a8d65f') }],
    mage: [{}, { main: hex('#b8412f'), trim: hex('#ffe27a'), under: hex('#7a2a24') }, { main: hex('#2f8a8a'), trim: hex('#e9e6ef'), under: hex('#1f5a5a') }, { main: hex('#3a3a58'), trim: hex('#d6709f'), under: hex('#24243a') }],
    cleric: [{}, { main: hex('#cfe6d8'), trim: hex('#4f9a6a'), under: hex('#9ab8a8') }, { main: hex('#e8d9c4'), trim: hex('#b8412f'), under: hex('#bba98f') }, { main: hex('#d9d6f2'), trim: hex('#5a4bb0'), under: hex('#a8a4cf') }],
    rogue: [{}, { main: hex('#5a3f3f'), trim: hex('#e2b653'), under: hex('#3a2626') }, { main: hex('#2f5a4a'), trim: hex('#a8d65f'), under: hex('#1f3a30') }, { main: hex('#4a4a5a'), trim: hex('#5fd3e6'), under: hex('#2a2a38') }],
  };
  const CLS = (m) => Object.assign({}, CLASS[m.cls], VARIANTS[m.cls][m.variant || 0]);
  const METAL = hex('#b5bdcc'), WOOD = hex('#8a5a2d'), GOLD = hex('#e8b948'), WHITE = hex('#fafafa'), INK = hex('#241a2e');

  // ---------- head ----------
  // box: x0,y0,w,h of the face. big=true for portrait detail.
  function drawHead(c, x0, y0, w, h, m, expr, big) {
    const skin = SKIN[m.skin], cx = x0 + w / 2, cy = y0 + h / 2;
    const mask = blob(cx, cy, w / 2, h / 2, 3.2);
    // ears
    if (m.ears === 'pointed') {
      const ey = y0 + Math.floor(h * 0.4);
      c.fillMask((x, y) => (x === x0 - 1 && y >= ey - 1 && y <= ey + 1) || (x === x0 - 2 && y === ey - 1) || (x === x0 + w && y >= ey - 1 && y <= ey + 1) || (x === x0 + w + 1 && y === ey - 1), skin, { flat: true });
      c.pts([[x0 - 1, ey + 1], [x0 + w, ey + 1]], shade(skin));
    } else if (m.ears === 'round') {
      const ey = y0 + Math.floor(h * 0.45);
      c.rect(x0 - 1, ey, 1, 2, shade(skin, 0.1)); c.rect(x0 + w, ey, 1, 2, shade(skin, 0.18));
    }
    c.fillMask(mask, skin, { noSideShade: true });
    // hair back layer for long hair
    drawHairBack(c, x0, y0, w, h, m, big);
    // face re-fill is not needed: hair back drawn only outside the face mask
    c.fillMask(mask, skin, { noSideShade: true });
    drawFace(c, x0, y0, w, h, m, expr, big);
    drawHairFront(c, x0, y0, w, h, m, big, mask);
    if (m.beard) drawBeard(c, x0, y0, w, h, m, big, mask);
    if (m.ears === 'cat') {
      const hc = HAIR[m.hair];
      c.fillMask((x, y) => (x >= x0 + 1 && x <= x0 + 3 && y === y0 - 1 - 0 && 1) || (x >= x0 + 1 && x <= x0 + 2 && y === y0 - 2) || (x >= x0 + w - 4 && x <= x0 + w - 2 && y === y0 - 1) || (x >= x0 + w - 3 && x <= x0 + w - 2 && y === y0 - 2), hc, { flat: true });
      c.pts([[x0 + 2, y0 - 1], [x0 + w - 3, y0 - 1]], hex('#e89aa6'));
    }
    if (m.horns) {
      const hc = hex('#d8cdb0');
      c.pts([[x0 + 2, y0 - 1], [x0 + 1, y0 - 2], [x0, y0 - 3], [x0 + w - 3, y0 - 1], [x0 + w - 2, y0 - 2], [x0 + w - 1, y0 - 3]], hc);
    }
    drawHeadgear(c, x0, y0, w, h, m, big);
    if (m.scar && big) c.pts([[x0 + w - 5, y0 + 5], [x0 + w - 4, y0 + 6], [x0 + w - 4, y0 + 7], [x0 + w - 3, y0 + 8]], hex('#b8584f'));
  }

  function drawHairBack(c, x0, y0, w, h, m, big) {
    const hc = HAIR[m.hair], st = m.hairStyle;
    if (st === 'long') {
      const len = big ? 8 : 5;
      c.fillMask((x, y) => x >= x0 - 1 && x < x0 + w + 1 && y >= y0 + 1 && y < y0 + h + len - 1 && !(x >= x0 + 1 && x < x0 + w - 1 && y > y0 + h - 2), hc);
    } else if (st === 'bun') {
      c.fillMask(blob(x0 + w / 2, y0 - 1.5, 2.6, 2.6, 2), hc);
    } else if (st === 'ponytail') {
      c.fillMask((x, y) => x >= x0 + w - 1 && x <= x0 + w + 1 && y >= y0 + 2 && y <= y0 + h + 1 && (x < x0 + w + 1 || y < y0 + h), hc);
    }
  }

  function drawHairFront(c, x0, y0, w, h, m, big, faceMask) {
    const hc = HAIR[m.hair], st = m.hairStyle;
    if (st === 'bald') return;
    const top = y0 - (big ? 1 : 1), fringe = big ? 4 : 3;
    const inHairCap = (x, y) => faceMask(x, y) || (y >= top && y < y0 + 1 && x >= x0 && x < x0 + w);
    let mk;
    if (st === 'mohawk') {
      mk = (x, y) => (x >= x0 + w / 2 - 2 && x < x0 + w / 2 + 2 && y >= y0 - 3 && y < y0 + 3) || (faceMask(x, y) && y < y0 + 1);
    } else if (st === 'spiky') {
      mk = (x, y) => {
        if (faceMask(x, y) && y < y0 + fringe - (((x - x0) % 3 === 1) ? 1 : 0)) return true;
        const k = (x - x0) % 3; return x >= x0 && x < x0 + w && ((y === y0 - 1 && k !== 2) || (y === y0 - 2 && k === 1));
      };
    } else {
      // cap + side locks; fringe zigzag
      mk = (x, y) => {
        if (!(x >= x0 - 1 && x < x0 + w + 1)) return false;
        if (y >= top && y < y0 + 1 && (faceMask(x, y + 1) || faceMask(x, y) || (y > top && x >= x0 && x < x0 + w))) return true;
        if (faceMask(x, y) && y < y0 + fringe - (((x - x0) % 3 === 0) ? 0 : ((x - x0) % 3 === 1 ? 1 : 0))) return true;
        if ((x === x0 || x === x0 + w - 1) && faceMask(x, y) && y < y0 + h * 0.55) return true;
        return false;
      };
    }
    c.fillMask(mk, hc, { noSideShade: true });
  }

  function drawBeard(c, x0, y0, w, h, m, big, mask) {
    const hc = HAIR[m.hairBeard ?? m.hair];
    c.fillMask((x, y) => mask(x, y) && y >= y0 + h - (big ? 5 : 3) && (x < x0 + 2 || x >= x0 + w - 2 || y >= y0 + h - (big ? 3 : 2)) && !(y === y0 + h - (big ? 5 : 3) && x > x0 + 2 && x < x0 + w - 3 && big), hc, { noSideShade: true });
  }

  function drawHeadgear(c, x0, y0, w, h, m, big) {
    const g = m.headgear; if (!g) return;
    const cl = CLS(m);
    if (g === 'helm') {
      const col = METAL;
      c.fillMask((x, y) => x >= x0 - 1 && x < x0 + w + 1 && y >= y0 - 3 && y < y0 + (big ? 5 : 3) && blob(x0 + w / 2, y0 + 1.5, w / 2 + 1.2, 5.2, 2)(x, y), col);
      c.rect(x0 + Math.floor(w / 2) - 1, y0 + 2, 2, big ? 6 : 4, shade(col, 0.15)); // nasal guard
      c.pts([[x0 + Math.floor(w / 2), y0 - 4], [x0 + Math.floor(w / 2) - 1, y0 - 3]], cl.trim);
      if (big) c.rect(x0 + Math.floor(w / 2) - 1, y0 - 4, 2, 2, cl.trim);
    } else if (g === 'wizard') {
      const bw = w + 6, bx = x0 - 3;
      c.fillMask((x, y) => y === y0 - 1 && x >= bx && x < bx + bw, cl.main);
      c.fillMask((x, y) => y === y0 - 2 && x >= bx + 2 && x < bx + bw - 2, cl.main);
      const peak = big ? 5 : 4, base = big ? 3 : 2;
      c.fillMask((x, y) => { const r = y0 - base - y; return r >= 0 && r < peak && Math.abs(x + 0.5 - (x0 + w / 2 + r * 0.25)) <= (peak - r) * (w / 2 / peak) * 1.15 + 0.4; }, cl.main);
      c.rect(x0 + 1, y0 - (big ? 3 : 2), w - 2, 1, cl.trim);
    } else if (g === 'hood') {
      const col = cl.main;
      c.fillMask((x, y) => { const f = blob(x0 + w / 2, y0 + h / 2 + 0.5, w / 2 + 2, h / 2 + 2.3, 2.6)(x, y); const inner = blob(x0 + w / 2, y0 + h / 2 + 1.5, w / 2 - 1, h / 2 - 1.2, 3)(x, y); return f && !inner && y < y0 + h + 1; }, col);
    } else if (g === 'headband') {
      c.rect(x0, y0 + 2, w, 1, cl.trim);
      c.pts([[x0 + w, y0 + 3], [x0 + w + 1, y0 + 4], [x0 + w, y0 + 4]], cl.trim);
    } else if (g === 'circlet') {
      c.rect(x0 + 1, y0 + 1, w - 2, 1, GOLD); c.pts([[x0 + Math.floor(w / 2), y0]], hex('#5fd3e6'));
    }
  }

  // ---------- face ----------
  function drawFace(c, x0, y0, w, h, m, e, big) {
    const skin = SKIN[m.skin], dk = INK, ex1 = x0 + Math.round(w * 0.25), ex2 = x0 + w - Math.round(w * 0.25) - (big ? 3 : 1);
    const ey = y0 + Math.round(h * (big ? 0.5 : 0.52)), mx = x0 + Math.floor(w / 2) - (big ? 2 : 1), my = y0 + h - (big ? 4 : 3);
    const eyeCol = m.eye ?? dk;
    if (!big) { // sprite scale: tiny readable face
      const E = (x, y, col = eyeCol) => c.set(x, y, col);
      const ey2 = ey;
      if (e === 'happy') { c.pts([[ex1, ey2 + 1], [ex1 + 1, ey2], [ex2, ey2 + 1], [ex2 + 1, ey2]], dk); }
      else if (e === 'angry') { E(ex1, ey2 + 1); E(ex1 + 1, ey2 + 1); E(ex2, ey2 + 1); E(ex2 + 1, ey2 + 1); c.pts([[ex1, ey2 - 1], [ex1 + 1, ey2], [ex2 + 1, ey2 - 1], [ex2, ey2]], dk); }
      else if (e === 'fear') { c.rect(ex1, ey2 - 1, 2, 3, WHITE); c.rect(ex2, ey2 - 1, 2, 3, WHITE); E(ex1, ey2); E(ex2 + 1, ey2); }
      else if (e === 'closed') { c.pts([[ex1, ey2 + 1], [ex1 + 1, ey2 + 1], [ex2, ey2 + 1], [ex2 + 1, ey2 + 1]], dk); }
      else if (e === 'dead') { c.pts([[ex1, ey2], [ex1 + 1, ey2 + 1], [ex1 + 1, ey2], [ex1, ey2 + 1], [ex2, ey2], [ex2 + 1, ey2 + 1], [ex2 + 1, ey2], [ex2, ey2 + 1]], dk); }
      else if (e === 'sad') { c.rect(ex1, ey2, 1, 2, eyeCol); c.rect(ex2 + 1, ey2, 1, 2, eyeCol); c.pts([[ex1, ey2 - 1], [ex1 + 1, ey2 - 2], [ex2 + 1, ey2 - 1], [ex2, ey2 - 2]], dk); c.pts([[ex1, ey2 + 2], [ex1, ey2 + 3]], hex('#8fd0ff')); }
      else if (e === 'sly') { c.rect(ex1, ey2, 1, 2, eyeCol); c.rect(ex2 + 1, ey2 + 1, 1, 1, eyeCol); c.pts([[ex2, ey2], [ex2 + 1, ey2]], shade(skin, 0.4)); }
      else if (e === 'hungry') { c.rect(ex1, ey2, 1, 2, eyeCol); c.rect(ex2 + 1, ey2, 1, 2, eyeCol); c.pts([[ex1, ey2], [ex2 + 1, ey2]], WHITE); }
      else if (e === 'dominant') { c.rect(ex1, ey2, 1, 2, hex('#e8b948')); c.rect(ex2 + 1, ey2, 1, 2, hex('#e8b948')); c.pts([[ex1, ey2 - 1], [ex2 + 1, ey2 - 1]], shade(skin, 0.45)); }
      else { c.rect(ex1, ey2, 1, 2, eyeCol); c.rect(ex2 + 1, ey2, 1, 2, eyeCol); }
      const mc = e === 'happy' ? hex('#8a3a3a') : shade(skin, 0.55);
      if (e === 'happy') c.pts([[mx, my - 1], [mx + 1, my], [mx + 2, my - 1]], mc); else if (e === 'closed' || e === 'dead') c.pts([[mx + 1, my]], mc); else if (e === 'sad') c.pts([[mx, my], [mx + 1, my - 1], [mx + 2, my]], mc); else if (e === 'hungry') { c.rect(mx + 1, my - 1, 2, 2, hex('#7a2430')); c.set(mx + 3, my + 1, hex('#8fd0ff')); } else if (e === 'sly') c.pts([[mx, my], [mx + 1, my], [mx + 2, my - 1]], mc); else if (e === 'dominant') c.pts([[mx, my], [mx + 1, my], [mx + 2, my - 1]], mc); else if (e === 'angry') c.pts([[mx, my], [mx + 1, my - 1], [mx + 2, my]], mc); else if (e === 'fear') c.rect(mx + 1, my - 1, 1, 2, mc); else c.pts([[mx + 1, my]], mc);
      return;
    }
    // portrait scale
    const L = (x, y, col = dk) => c.set(x, y, col), R = (x, y, w, h, col) => c.rect(x, y, w, h, col);
    const bc = shade(HAIR[m.hair], 0.05);
    const eL = x0 + Math.round(w * 0.2), eR = x0 + w - Math.round(w * 0.2) - 3; // 3px eyes
    const blush = mix(skin, hex('#ff6b7a'), 0.45);
    const eyeBase = () => { R(eL, ey, 3, 2, eyeCol); R(eR, ey, 3, 2, eyeCol); L(eL, ey, WHITE); L(eR, ey, WHITE); };
    if (e === 'calm') {
      eyeBase(); R(eL, ey - 2, 3, 1, bc); R(eR, ey - 2, 3, 1, bc); R(mx, my, 4, 1, hex('#9a4f4f'));
    } else if (e === 'happy') {
      L(eL, ey + 1); L(eL + 1, ey); L(eL + 2, ey + 1); L(eR, ey + 1); L(eR + 1, ey); L(eR + 2, ey + 1);
      R(eL, ey - 2, 3, 1, bc); R(eR, ey - 2, 3, 1, bc);
      R(mx - 1, my - 1, 6, 1, hex('#8a2f3a')); R(mx, my, 4, 2, hex('#8a2f3a')); R(mx + 1, my + 1, 2, 1, hex('#e46a6a')); R(mx, my - 1, 4, 1, WHITE);
      R(eL - 1, ey + 3, 2, 1, blush); R(eR + 2, ey + 3, 2, 1, blush);
    } else if (e === 'angry') {
      eyeBase(); R(eL, ey, 3, 1, hex('#fafafa')); R(eL, ey + 1, 3, 1, hex('#c0302f')); R(eR, ey, 3, 1, hex('#fafafa')); R(eR, ey + 1, 3, 1, hex('#c0302f'));
      L(eL, ey - 2, bc); L(eL + 1, ey - 2, bc); L(eL + 2, ey - 1, bc); L(eL, ey - 3, bc); L(eR + 2, ey - 2, bc); L(eR + 1, ey - 2, bc); L(eR, ey - 1, bc); L(eR + 2, ey - 3, bc);
      L(eL + 2, ey); L(eR, ey);
      R(mx, my + 1, 4, 1, hex('#5a1f2a')); L(mx - 1, my + 2, hex('#9a4f4f')); L(mx + 4, my + 2, hex('#9a4f4f')); R(mx + 1, my, 2, 1, WHITE);
      c.pts([[x0 + w - 4, y0 + 2], [x0 + w - 3, y0 + 2], [x0 + w - 3, y0 + 3]], hex('#e0453a'));
    } else if (e === 'fear') {
      R(eL, ey - 1, 3, 3, WHITE); R(eR, ey - 1, 3, 3, WHITE); L(eL + 1, ey, dk); L(eR + 1, ey, dk);
      R(eL, ey - 3, 3, 1, bc); R(eR, ey - 3, 3, 1, bc); L(eL, ey - 2, bc); L(eR + 2, ey - 2, bc);
      R(mx + 1, my, 2, 2, hex('#4a1f2a')); R(mx, my + 2, 4, 1, hex('#9a4f4f'));
      c.pts([[x0 + w - 2, y0 + 3], [x0 + w - 2, y0 + 4], [x0 + w - 3, y0 + 5]], hex('#6fc3ff')); c.set(x0 + w - 2, y0 + 5, hex('#bfe6ff'));
      R(eL - 1, ey + 3, 7 + 0, 0, skin);
    } else if (e === 'sly') {
      R(eL, ey, 3, 2, eyeCol); R(eR, ey, 3, 2, eyeCol); R(eL, ey, 3, 1, shade(skin, 0.35)); R(eR, ey, 3, 1, shade(skin, 0.35)); L(eL + 1, ey + 1, hex('#c8ff9a')); L(eR + 1, ey + 1, hex('#c8ff9a'));
      R(eL, ey - 2, 3, 1, bc); L(eR, ey - 2, bc); L(eR + 1, ey - 3, bc); L(eR + 2, ey - 3, bc);
      R(mx, my, 3, 1, hex('#9a4f4f')); L(mx + 3, my - 1, hex('#9a4f4f')); L(mx + 4, my - 2, hex('#9a4f4f')); L(mx + 1, my + 1, WHITE);
    } else if (e === 'hungry') {
      eyeBase(); R(eL, ey - 1, 3, 1, WHITE); R(eR, ey - 1, 3, 1, WHITE); L(eL + 1, ey - 1, dk); L(eR + 1, ey - 1, dk); L(eL + 1, ey, hex('#ffe9a8')); L(eR + 1, ey, hex('#ffe9a8'));
      R(eL, ey - 3, 3, 1, bc); R(eR, ey - 3, 3, 1, bc);
      R(mx - 1, my - 1, 6, 3, hex('#7a2430')); R(mx, my - 1, 4, 1, WHITE); R(mx + 1, my + 1, 2, 1, hex('#e46a6a')); L(mx + 4, my + 2, hex('#8fd0ff')); L(mx + 4, my + 3, hex('#8fd0ff'));
    } else if (e === 'dominant') {
      R(eL, ey, 3, 2, hex('#e8b948')); R(eR, ey, 3, 2, hex('#e8b948')); L(eL + 1, ey, dk); L(eR + 1, ey, dk); R(eL, ey - 1, 3, 1, shade(skin, 0.4)); R(eR, ey - 1, 3, 1, shade(skin, 0.4));
      L(eL, ey - 3, bc); L(eL + 1, ey - 2, bc); L(eL + 2, ey - 2, bc); L(eR + 2, ey - 3, bc); L(eR + 1, ey - 2, bc); L(eR, ey - 2, bc);
      R(mx, my + 1, 4, 1, hex('#9a4f4f')); L(mx + 4, my, hex('#9a4f4f'));
      c.pts([[x0 + 1, ey + 2], [x0 + 2, ey + 2]], shade(skin, 0.2));
    }
  }

  // ---------- body ----------
  function drawBody(c, m, o = {}) {
    const cl = CLS(m), skin = SKIN[m.skin], cx = 16, bob = o.bob ?? 0;
    const hy = 5 + bob; // head top
    // back layer: cape / quiver
    if (m.cls === 'rogue' || m.cls === 'warrior' && m.cape) c.rectS(cx - 6, hy + 11, 12, 11, m.cls === 'rogue' ? shade(cl.main, 0.2) : cl.trim, {});
    if (m.cls === 'archer') { c.rectS(cx + 2, hy + 9, 3, 9, WOOD); c.pts([[cx + 3, hy + 8], [cx + 4, hy + 7], [cx + 2, hy + 8]], hex('#e8d9b0')); }
    // legs
    const legC = cl.under, bootC = hex('#4a3426');
    const lL = o.legL ?? 0, lR = o.legR ?? 0;
    c.rectS(cx - 3, hy + 19, 3, 5 - lL, legC); c.rectS(cx, hy + 19, 3, 5 - lR, legC);
    c.rectS(cx - 4, hy + 23 - lL, 4, 3, bootC); c.rectS(cx, hy + 23 - lR, 4, 3, bootC);
    // torso
    const torso = (x, y) => x >= cx - 5 && x < cx + 5 && y >= hy + 11 && y < hy + 20 && !(y === hy + 19 && (x === cx - 5 || x === cx + 4));
    c.fillMask(torso, m.cls === 'cleric' || m.cls === 'mage' ? cl.main : cl.main);
    if (m.cls === 'mage' || m.cls === 'cleric') { // robe skirt wider
      c.fillMask((x, y) => x >= cx - 6 + (y - hy - 19 > 3 ? 1 : 0) && x < cx + 6 - (y - hy - 19 > 3 ? 1 : 0) && y >= hy + 19 && y < hy + 25, cl.main);
      c.rect(cx - 5, hy + 24, 10, 1, cl.trim);
      c.pts([[cx - 3, hy + 25], [cx - 2, hy + 25], [cx + 2, hy + 25], [cx + 1, hy + 25]], bootC);
    }
    // belt + trim
    c.rect(cx - 5, hy + 17, 10, 1, cl.trim); c.pts([[cx, hy + 17]], GOLD);
    if (m.cls === 'warrior') { // chest plate highlight + pauldrons
      c.rect(cx - 2, hy + 12, 4, 4, light(cl.main, 0.25)); c.pts([[cx - 1, hy + 13], [cx, hy + 13]], cl.trim);
      c.rectS(cx - 7, hy + 11, 3, 3, METAL); c.rectS(cx + 4, hy + 11, 3, 3, METAL);
    } else if (m.cls === 'archer') { c.rect(cx - 5, hy + 11, 10, 2, cl.trim); c.pts([[cx - 1, hy + 13], [cx - 2, hy + 14], [cx - 3, hy + 15], [cx - 4, hy + 16]], cl.trim); }
    else if (m.cls === 'mage') { c.rect(cx - 1, hy + 11, 2, 8, cl.trim); c.pts([[cx - 4, hy + 14], [cx + 3, hy + 14]], light(cl.main)); }
    else if (m.cls === 'cleric') { c.rect(cx - 1, hy + 12, 2, 5, cl.trim); c.rect(cx - 2, hy + 13, 4, 1, cl.trim); }
    else if (m.cls === 'rogue') { c.pts([[cx - 4, hy + 12], [cx - 3, hy + 13], [cx + 3, hy + 12], [cx + 2, hy + 13]], cl.trim); c.rect(cx - 5, hy + 18, 10, 1, hex('#222')); }
    // arms
    const sleeve = m.cls === 'warrior' ? METAL : cl.main;
    const armY = hy + 12 + (o.armL ?? 0), armY2 = hy + 12 + (o.armR ?? 0);
    c.rectS(cx - 7, armY, 2, 6, sleeve, { noSideShade: false }); c.rectS(cx + 5, armY2, 2, 6, sleeve);
    c.rect(cx - 7, armY + 5, 2, 1, skin); c.rect(cx + 5, armY2 + 5, 2, 1, skin);
    // head
    drawHead(c, cx - 6, hy, 12, 11, m, o.expr ?? 'calm', false);
    // weapons (own layer so attacks can move it)
    const wc = new Canvas(32, 32);
    const wy = hy + 8;
    if (m.cls === 'warrior' && m.weapon === 'axe') {
      wc.rect(cx + 7, wy - 5, 1, 14, WOOD); wc.fillMask((x, y) => x >= cx + 8 && x <= cx + 10 && y >= wy - 6 && y <= wy - 1 && !(x === cx + 10 && (y === wy - 6 || y === wy - 1)), METAL); wc.rect(cx + 8, wy - 6, 1, 6, light(METAL, 0.5));
      wc.fillMask(blob(cx - 8, hy + 17, 3.2, 4.2, 2.2), hex('#7a3a2f')); wc.rect(cx - 9, hy + 15, 2, 4, GOLD);
    } else if (m.cls === 'warrior' && m.weapon === 'spear') {
      wc.rect(cx + 7, wy - 9, 1, 20, WOOD); wc.rect(cx + 7, wy - 13, 1, 4, METAL); wc.pts([[cx + 6, wy - 10], [cx + 8, wy - 10], [cx + 7, wy - 14]], WHITE); wc.pts([[cx + 6, wy - 9], [cx + 8, wy - 9]], cl.trim);
    } else if (m.cls === 'cleric' && m.weapon === 'mace') {
      wc.rect(cx + 7, hy + 7, 1, 18, WOOD); wc.fillMask(blob(cx + 7.5, hy + 5, 2.6, 2.6, 2), METAL); wc.pts([[cx + 5, hy + 5], [cx + 10, hy + 5], [cx + 7, hy + 2]], WHITE);
    } else if (m.cls === 'warrior') {
      wc.rect(cx + 6, wy - 6, 2, 12, METAL); wc.rect(cx + 6, wy - 6, 1, 12, light(METAL, 0.5)); wc.rect(cx + 4, wy + 6, 6, 1, GOLD); wc.rect(cx + 6, wy + 7, 2, 2, WOOD); wc.pts([[cx + 6, wy - 7]], WHITE);
      wc.fillMask(blob(cx - 8, hy + 17, 3.2, 4.2, 2.2), hex('#7a3a2f')); wc.rect(cx - 9, hy + 15, 2, 4, GOLD);
    } else if (m.cls === 'archer') {
      wc.fillMask((x, y) => { const dx = x - (cx - 6), dy = y - (hy + 13); return Math.abs(Math.hypot(dx * 0.7, dy) - 6.5) < 0.7 && x <= cx - 6; }, WOOD, { flat: true });
      wc.fillMask((x, y) => x === cx - 6 && y >= hy + 7 && y <= hy + 19, hex('#ece0c0'), { flat: true });
    } else if (m.cls === 'mage') {
      wc.rect(cx + 7, hy + 4, 1, 21, WOOD); wc.rect(cx + 6, hy + 1, 3, 3, hex('#5fd3e6')); wc.pts([[cx + 7, hy + 1]], WHITE); wc.pts([[cx + 6, hy + 4], [cx + 8, hy + 4]], WOOD);
    } else if (m.cls === 'cleric') {
      wc.rect(cx + 7, hy + 5, 1, 20, WOOD); wc.rect(cx + 6, hy + 2, 3, 1, GOLD); wc.rect(cx + 7, hy + 1, 1, 4, GOLD); wc.rect(cx + 6, hy + 3, 3, 1, GOLD);
    } else if (m.cls === 'rogue') {
      wc.rect(cx + 6, wy + 2, 1, 6, METAL); wc.rect(cx + 5, wy + 8, 3, 1, WOOD); wc.rect(cx - 8, wy + 2, 1, 5, METAL); wc.rect(cx - 9, wy + 7, 3, 1, WOOD);
    }
    const wdx = o.wdx ?? 0, wdy = o.wdy ?? 0;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = wc.get(x, y); if (v !== -1) c.set(x + wdx, y + wdy, v); }
    if (o.tint) for (let i = 0; i < c.px.length; i++) if (c.px[i] !== -1) c.px[i] = mix(c.px[i], o.tint, 0.38);
    if (o.flash) for (let i = 0; i < c.px.length; i++) if (c.px[i] !== -1) c.px[i] = mix(c.px[i], 0xffffff, 0.7);
    c.outline();
  }

  function drawPortrait(m, expr) {
    const c = new Canvas(24, 24), cl = CLS(m);
    // shoulders
    c.fillMask((x, y) => y >= 20 && x >= 3 && x < 21 && blob(12, 26, 10, 7, 2)(x, y), cl.main);
    c.rect(11, 20, 2, 1, SKIN[m.skin]);
    if (m.cls === 'warrior') { c.rect(2, 21, 5, 3, METAL); c.rect(17, 21, 5, 3, METAL); c.rect(10, 22, 4, 2, light(cl.main, 0.3)); c.set(11, 22, cl.trim); c.set(12, 22, cl.trim); }
    else if (m.cls === 'archer') { c.rect(4, 21, 16, 1, cl.trim); for (let i = 0; i < 4; i++) c.set(8 + i, 21 + i, cl.trim); c.rect(10, 20, 4, 1, shade(cl.main, 0.3)); }
    else if (m.cls === 'mage') { c.rect(9, 20, 6, 1, cl.trim); c.rect(11, 21, 2, 3, cl.trim); }
    else if (m.cls === 'cleric') { c.rect(9, 20, 6, 1, cl.trim); c.rect(11, 21, 2, 3, cl.trim); c.rect(10, 22, 4, 1, cl.trim); }
    else if (m.cls === 'rogue') { c.rect(8, 20, 8, 2, hex('#b8412f')); c.rect(9, 22, 2, 2, hex('#b8412f')); }
    drawHead(c, 5, m.headgear === 'wizard' ? 8 : 7, 14, m.headgear === 'wizard' ? 13 : 14, m, expr, true);
    c.outline();
    return c;
  }
  function drawSprite(m, o) {
    o = o || {}; let c = new Canvas(32, 32); drawBody(c, m, o);
    if (o.rot) { // lie down: rotate 90deg clockwise, snap to floor
      const r = new Canvas(32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = c.get(x, y); if (v !== -1) r.set(31 - y, x, v); }
      let maxY = 0; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (r.get(x, y) !== -1) maxY = Math.max(maxY, y);
      const t = new Canvas(32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = r.get(x, y); if (v !== -1) t.set(x + (o.rotDx ?? 0), y + (30 - maxY), v); } c = t;
    }
    if (o.dx || o.dy) { const t = new Canvas(32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = c.get(x, y); if (v !== -1) t.set(x + (o.dx || 0), y + (o.dy || 0), v); } c = t; }
    if (o.fx) for (const f of o.fx) drawFx(c, f[0], f[1], f[2] || 0, m);
    return c;
  }
  // ---------- effects (drawn after outline, no outline) ----------
  const GLY = { z: ['###', '..#', '.#.', '#..', '###'].map((r) => r) };
  function drawFx(c, name, t, k, m) {
    const W = 0xffffff, Y = hex('#ffe27a'), CY = hex('#7fe3ff'), GR = hex('#7dff9a'), BL = hex('#8fd0ff'), P = (x, y, col) => c.set(x, y, col);
    const plus = (x, y, col) => { P(x, y, col); P(x - 1, y, col); P(x + 1, y, col); P(x, y - 1, col); P(x, y + 1, col); };
    if (name === 'zzz') { const sz = [[3, 3], [4, 4], [5, 5]]; for (let i = 0; i < 2; i++) { const bx = 22 + i * 4 + t, by = 2 - i * 0 + (1 - i) * 4 - t; const z = ['###', '.#.', '###']; z.forEach((r, j) => [...r].forEach((ch, i2) => ch === '#' && P(bx + i2, by + j, i ? hex('#cfd8ff') : W))); } }
    else if (name === 'spark') { const pts = [[6, 6], [26, 8], [4, 18], [27, 20], [9, 26], [23, 4]]; pts.forEach(([x, y], i) => { const on = (i + t) % 3; if (on === 0) plus(x, y - ((t + i) % 2), Y); else if (on === 1) P(x, y, W); }); }
    else if (name === 'heal') { for (let i = 0; i < 4; i++) { const x = [8, 24, 12, 21][i], y = 26 - ((t * 4 + i * 7) % 26); plus(x, y, GR); P(x, y, W); } }
    else if (name === 'halo') { for (let x = 11; x <= 20; x++) { if (x === 11 || x === 20) P(x, 3, Y); else P(x, x < 13 || x > 18 ? 2 : 1, Y); } }
    else if (name === 'orb') { const ox = 23, oy = 2 + (k || 0), r = [1, 2, 3, 3][t % 4]; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = x * x + y * y; if (d <= r * r) P(ox + x, oy + y, d <= (r - 1) * (r - 1) ? W : CY); } if (t >= 2) { P(ox - r - 2, oy, CY); P(ox + r + 2, oy, CY); P(ox, oy - r - 2, CY); P(ox, oy + r + 2, CY); } }
    else if (name === 'burst') { const cx = 23, cy = 3, R = 4 + t * 2; for (let a = 0; a < 16; a++) { const ang = a * Math.PI / 8; P(Math.round(cx + Math.cos(ang) * R), Math.round(cy + Math.sin(ang) * R), a % 2 ? W : CY); } }
    else if (name === 'slash') { const arcs = [[[22, 4], [24, 5], [25, 7], [26, 9]], [[20, 6], [23, 8], [25, 11], [26, 14], [26, 17]], [[10, 20], [14, 22], [19, 23], [24, 22], [27, 19]]]; (arcs[t] || []).forEach(([x, y], i) => { P(x, y, W); P(x - 1, y, hex('#cfe6ff')); }); }
    else if (name === 'arrows') { for (let i = 0; i < 3; i++) { const y = 14 - t * 5 - i * 4 + (i % 2), x = 6 + i * 3; if (y > -2) { c.rect(x, y, 1, 4, hex('#e8d9b0')); P(x, y - 1, W); P(x - 1, y, W); P(x + 1, y, W); P(x, y + 4, hex('#c0452f')); } } }
    else if (name === 'arrow1') { const y = 12 - t * 6; c.rect(10, y, 1, 4, hex('#e8d9b0')); P(10, y - 1, W); P(9, y, W); P(11, y, W); }
    else if (name === 'potion') { const y = t ? 8 : 13, x = t ? 20 : 25; c.rect(x, y, 2, 3, hex('#e0453a')); P(x, y - 1, hex('#cfd8ff')); P(x + 1, y - 1, hex('#cfd8ff')); P(x, y, hex('#ff9a8f')); }
    else if (name === 'bolt') { const x = 24 + t * 6; const col = [CY, W]; for (let i = 0; i < 3; i++) P(x - i * 2, 4 + (k || 0), col[i % 2]); c.rect(x, 3, 2, 3, W); P(x + 2, 4, CY); P(x - 1, 4, CY); for (let i = 0; i < 4; i++) P(x - 3 - i, 4 + (i % 2), CY); }
    else if (name === 'shot') { const y = 13; for (let i = 0; i < 5; i++) P(3 - i + (t ? -1 : 0) + 1, y, i < 2 ? W : 0xb8c0d8); P(1, y - 1, W); P(1, y + 1, W); if (!t) { P(4, y - 2, Y); P(4, y + 2, Y); } }
    else if (name === 'dash') { for (let i = 0; i < 4; i++) { const y = 10 + i * 4, len = 5 + (i + t) % 3 * 2; for (let x = 0; x < len; x++) P(x + (i % 2) * 2, y, x > len - 3 ? 0x8a8fa8 : W); } }
    else if (name === 'sweat') { P(22, 6 + t, BL); P(22, 7 + t, BL); P(21, 8 + t, W); }
    else if (name === 'exclaim') { c.rect(16, 0 + t, 2, 3, Y); P(16, 4 + t, Y); P(17, 4 + t, Y); }
    else if (name === 'stars') { const a = (t % 4) * Math.PI / 2; for (let i = 0; i < 3; i++) { const an = a + i * 2.1; P(Math.round(16 + Math.cos(an) * 6), Math.round(2 + Math.sin(an) * 1.6), Y); } }
    else if (name === 'heart') { [[14, 2], [15, 1], [16, 2], [17, 1], [18, 2], [15, 3], [16, 4], [17, 3]].forEach(([x, y]) => P(x, y - t, hex('#ff5d7a'))); }
    else if (name === 'coins') { for (let i = 0; i < 3; i++) { const y = 10 - ((t * 3 + i * 4) % 10); P(5 + i * 10, y, Y); P(6 + i * 10, y, Y); P(5 + i * 10, y + 1, hex('#b78a1f')); P(6 + i * 10, y + 1, hex('#b78a1f')); } }
    else if (name === 'dust') { for (let i = 0; i < 3; i++) P(8 + i * 8 + (t % 2) * 2 - (i % 2), 30 - (i + t) % 2, hex('#b9aec9')); }
    else if (name === 'rain') { for (let i = 0; i < 5; i++) P(3 + i * 6, ((t * 5 + i * 4) % 14) + 1, BL); }
  }


  // ---------- random merc ----------
  function rng(seed) { let s = (seed >>> 0) || 1; s = Math.imul(s ^ (s >>> 16), 0x45d9f3b); s = Math.imul(s ^ (s >>> 16), 0x45d9f3b); s = (s ^ (s >>> 16)) >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function randomMerc(seed, cls, over) {
    over = over || {};
    const r = rng(seed), pick = (a) => a[Math.floor(r() * a.length)];
    const classes = Object.keys(CLASS); cls = cls || pick(classes);
    let race = pick(['human', 'human', 'human', 'elf', 'orc', 'beast', 'horned']); if (over.race) race = over.race;
    const m = { cls, race };
    m.skin = race === 'orc' ? 'orc' : race === 'horned' ? 'pale' : pick(['fair', 'tan', 'brown', 'dark']);
    m.ears = race === 'elf' ? 'pointed' : race === 'beast' ? 'cat' : 'round';
    m.horns = race === 'horned';
    m.hair = pick(Object.keys(HAIR)); m.hairStyle = pick(['short', 'short', 'long', 'spiky', 'bun', 'ponytail', 'mohawk', 'long', 'spiky']);
    m.beard = (r() < 0.3 && race !== 'elf' && m.hairStyle !== 'long') || (race === 'orc' && r() < 0.5);
    m.scar = r() < 0.25;
    m.eye = pick([INK, INK, hex('#2a4a8a'), hex('#2f6a3a'), hex('#7a3a1a')]);
    m.headgear = { warrior: pick(['helm', null, 'headband']), archer: pick(['hood', null, 'headband']), mage: 'wizard', cleric: pick(['circlet', null]), rogue: pick(['hood', null, 'headband']) }[cls];
    if (m.headgear === 'hood' || m.headgear === 'wizard') { if (m.hairStyle === 'mohawk' || m.hairStyle === 'spiky') m.hairStyle = 'short'; }
    if (m.headgear === 'helm') m.hairStyle = m.hairStyle === 'bald' ? 'bald' : 'short';
    if (m.headgear === 'wizard' && m.hairStyle === 'bun') m.hairStyle = 'long';
    m.weapon = cls === 'warrior' ? pick(['sword', 'sword', 'axe', 'spear']) : cls === 'cleric' ? pick(['staff', 'mace']) : undefined;
    m.cape = r() < 0.5; m.race = race; m.variant = Math.floor(r() * 4);
    const { race: _r, ...rest } = over; Object.assign(m, rest);
    if ('headgear' in over && over.headgear === null) m.headgear = null;
    return m;
  }


  // ---------- animation ----------
  const EXPRESSIONS = ['calm', 'happy', 'angry', 'fear', 'sly', 'hungry', 'dominant'];
  const ANIMS = {
    idle: [{ bob: 0 }, { bob: 1, armL: 1, armR: 1 }],
    walk: [{ legL: 1, armL: 1, armR: -1, bob: 0 }, { bob: 1 }, { legR: 1, armL: -1, armR: 1, bob: 0 }, { bob: 1 }],
    run: [{ legL: 2, armL: 2, armR: -2, dx: 1, bob: 0, fx: [['dust', 0]] }, { bob: -1, legL: 1, legR: 1, dx: 1 }, { legR: 2, armL: -2, armR: 2, dx: 1, bob: 0, fx: [['dust', 1]] }, { bob: -1, legL: 1, legR: 1, dx: 1 }],
    attack: [], // alias: class default, see ATTACK_DEFAULT
    atk_slash: [{ armR: -4, wdx: 1, wdy: -4, bob: 0 }, { armR: 2, wdx: 3, wdy: 2, bob: 1, expr: 'angry', fx: [['slash', 0]] }, { armR: 2, wdx: 4, wdy: 3, bob: 1, expr: 'angry', fx: [['slash', 1]] }, { armR: 0, wdx: 1, wdy: 0, bob: 0 }],
    atk_thrust: [{ dx: -1, armR: -1, wdx: -2, wdy: 0, bob: 1 }, { dx: 2, armR: -2, wdx: 5, wdy: -1, bob: 1, expr: 'angry', fx: [['dash', 0]] }, { dx: 3, armR: -2, wdx: 7, wdy: -1, bob: 1, expr: 'angry', fx: [['dash', 1], ['spark', 0]] }, { dx: 0, armR: 0, wdx: 1, wdy: 0, bob: 0 }],
    atk_smash: [{ armR: -6, wdx: 0, wdy: -8, bob: 0, expr: 'angry' }, { armR: -7, wdx: 1, wdy: -10, bob: -2, expr: 'angry', legL: 1, legR: 1 }, { armR: 4, wdx: 3, wdy: 4, bob: 2, expr: 'angry', fx: [['dust', 0], ['spark', 1]] }, { armR: 2, wdx: 3, wdy: 4, bob: 1, fx: [['dust', 1]] }],
    atk_shoot: [{ armL: -3, armR: -3, bob: 0, expr: 'calm' }, { armL: -4, armR: -4, bob: 0, expr: 'angry' }, { armL: -4, armR: -3, bob: 0, expr: 'angry', fx: [['shot', 0]] }, { armL: -3, armR: -3, bob: 0, fx: [['shot', 1]] }],
    atk_cast: [{ armR: -4, wdy: -3, expr: 'calm' }, { armR: -5, wdy: -4, expr: 'angry', fx: [['orb', 1, -4]] }, { armR: -3, wdy: -2, wdx: 1, expr: 'angry', fx: [['bolt', 0]] }, { armR: -3, wdy: -2, expr: 'happy', fx: [['bolt', 1]] }],
    atk_combo: [{ armR: -4, wdx: 1, wdy: -4, bob: 0 }, { armR: 2, wdx: 3, wdy: 2, bob: 1, expr: 'angry', fx: [['slash', 0]] }, { armR: -1, wdx: -1, wdy: -2, bob: 0, dx: 1 }, { armR: 2, wdx: 5, wdy: 1, bob: 1, dx: 2, expr: 'angry', fx: [['slash', 2], ['dash', 0]] }],
    skill: [], // class specific, see SKILLS
    guard: [{ armL: -4, armR: -4, bob: 1, wdy: -2, wdx: -3, expr: 'angry' }, { armL: -5, armR: -5, bob: 1, wdy: -3, wdx: -3, expr: 'angry', fx: [['spark', 0]] }],
    dodge: [{ dx: -3, bob: 1, armL: 1, expr: 'fear', legL: 1 }, { dx: -5, bob: 2, armL: 2, armR: 1, expr: 'fear', legL: 2, fx: [['dust', 1]] }],
    hit: [{ flash: true, expr: 'fear', wdx: -1, bob: 1 }],
    down: [{ dx: 1, bob: 1, expr: 'fear', armL: -3, armR: -3, fx: [['stars', 0]] }, { rot: true, expr: 'dead', armL: -1, armR: 1, legL: 0 }, { rot: true, expr: 'dead', fx: [['stars', 1]] }],
    rest: [{ bob: 3, legL: 3, legR: 3, expr: 'closed', fx: [['zzz', 0]] }, { bob: 3, legL: 3, legR: 3, armL: 1, armR: 1, expr: 'closed', fx: [['zzz', 1]] }, { bob: 3, legL: 3, legR: 3, expr: 'calm', fx: [['zzz', 2]] }],
    victory: [{ bob: 0, armL: -6, armR: -6, expr: 'happy', wdy: -5, fx: [['spark', 0]] }, { bob: -3, legL: 1, legR: 1, armL: -7, armR: -7, expr: 'happy', wdy: -7, fx: [['spark', 1]] }, { bob: -4, legL: 2, legR: 2, armL: -7, armR: -7, expr: 'happy', wdy: -8, fx: [['spark', 2]] }, { bob: 0, armL: -6, armR: -6, expr: 'happy', wdy: -5, fx: [['spark', 0]] }],
    jump: [{ bob: 2, legL: 2, legR: 2, armL: 1, armR: 1 }, { bob: -4, armL: -4, armR: -4, legL: 0, legR: 0 }, { bob: -1, legL: 1, legR: 1, armL: -2, armR: -2 }],
    talk: [{ armR: -2, expr: 'happy' }, { armR: 1, armL: -1, expr: 'calm', bob: 1 }],
    sad: [{ bob: 1, expr: 'sad', armL: 1, armR: 1 }, { bob: 2, expr: 'sad', armL: 2, armR: 2, fx: [['rain', 0]] }],
    ready: [{ wdx: 3, wdy: -2, bob: 1, legL: 1, legR: 1, armR: -2, expr: 'angry' }, { wdx: 3, wdy: -3, bob: 2, legL: 1, legR: 1, armR: -2, expr: 'angry' }],
    chant: [{ armR: -3, wdy: -2, expr: 'calm', fx: [['orb', 0, -3]] }, { armR: -4, wdy: -3, expr: 'closed', fx: [['orb', 1, -4], ['spark', 1]] }],
    item: [{ armR: -3, bob: 0, fx: [['potion', 0]] }, { armR: -5, bob: 0, expr: 'closed', fx: [['potion', 1]] }, { armR: -1, bob: 0, expr: 'happy', fx: [['heal', 1], ['spark', 2]] }],
    escape: [{ dx: -2, legL: 2, armL: 2, armR: -2, expr: 'fear', fx: [['sweat', 0], ['dust', 0]] }, { dx: -2, bob: -1, legL: 1, legR: 1, expr: 'fear', fx: [['dust', 1]] }, { dx: -2, legR: 2, armL: -2, armR: 2, expr: 'fear', fx: [['sweat', 1], ['dust', 0]] }, { dx: -2, bob: -1, legL: 1, legR: 1, expr: 'fear', fx: [['dust', 1]] }],
    weak: [{ bob: 3, legL: 2, legR: 2, armL: 2, armR: 2, expr: 'sad', fx: [['sweat', 0]] }, { bob: 4, legL: 2, legR: 2, armL: 3, armR: 3, expr: 'sad', fx: [['sweat', 1]] }],
    abnormal: [{ dx: -1, tint: 0x6fbf5a, expr: 'sad', fx: [['stars', 0]] }, { dx: 1, bob: 1, tint: 0x6fbf5a, expr: 'sad', fx: [['stars', 1]] }],
    sleep: [{ rot: true, expr: 'closed', fx: [['zzz', 0]] }, { rot: true, expr: 'closed', fx: [['zzz', 1]] }],
    bow: [{ bob: 0, expr: 'calm' }, { bob: 2, expr: 'closed', armL: 1, armR: 1 }, { bob: 0, expr: 'happy' }],
    alert: [{ bob: 0, expr: 'fear', fx: [['exclaim', 0]] }, { bob: -2, expr: 'fear', legL: 1, legR: 1, fx: [['exclaim', 1]] }],
  };
  // class-specific skill motions (4 frames)
  const ATTACK_DEFAULT = { warrior: 'atk_slash', archer: 'atk_shoot', mage: 'atk_cast', cleric: 'atk_smash', rogue: 'atk_thrust' };
  const frameList = (m, n) => (n === 'skill' ? SKILLS[m.cls] : n === 'attack' ? ANIMS[ATTACK_DEFAULT[m.cls]] : ANIMS[n]);
  const SKILLS = {
    warrior: [{ armR: -5, wdx: 0, wdy: -7, bob: 1, expr: 'angry' }, { armR: -6, wdx: 1, wdy: -9, bob: -1, expr: 'angry', legL: 1, fx: [['spark', 0]] }, { armR: 3, wdx: 4, wdy: 3, bob: 1, expr: 'angry', fx: [['slash', 1]] }, { armR: 3, wdx: 4, wdy: 4, bob: 1, expr: 'angry', fx: [['slash', 2], ['dust', 0]] }],
    archer: [{ armL: -3, armR: -3, bob: 0 }, { armL: -5, armR: -5, bob: 0, fx: [['arrow1', 0]] }, { armL: -5, armR: -4, bob: 0, expr: 'angry', fx: [['arrows', 0]] }, { armL: -4, armR: -3, bob: 0, expr: 'happy', fx: [['arrows', 1]] }],
    mage: [{ armR: -4, wdy: -3, expr: 'calm', fx: [['orb', 0, -3]] }, { armR: -5, wdy: -4, expr: 'angry', fx: [['orb', 1, -4]] }, { armR: -6, wdy: -5, expr: 'angry', fx: [['orb', 2, -5], ['spark', 0]] }, { armR: -6, wdy: -5, expr: 'happy', fx: [['burst', 1], ['spark', 1]] }],
    cleric: [{ armR: -4, wdy: -3, expr: 'calm', fx: [['halo', 0]] }, { armR: -5, wdy: -4, expr: 'calm', fx: [['halo', 0], ['heal', 0]] }, { armR: -5, wdy: -4, expr: 'happy', fx: [['halo', 0], ['heal', 1], ['spark', 1]] }, { armR: -4, wdy: -3, expr: 'happy', fx: [['halo', 0], ['heal', 2], ['heart', 0]] }],
    rogue: [{ dx: -2, bob: 2, armR: -1, wdx: -2, expr: 'sly' }, { dx: 3, bob: 1, armR: -3, wdx: 4, wdy: -1, expr: 'angry', fx: [['dash', 0]] }, { dx: 5, bob: 1, armR: -3, wdx: 6, wdy: -1, expr: 'angry', fx: [['dash', 1], ['slash', 1]] }, { dx: 1, bob: 0, expr: 'sly', wdx: 1 }],
  };
  function renderSprite(m, anim = 'idle', frame = 0, expr = 'calm') {
    const list = frameList(m, anim) || ANIMS.idle, o = Object.assign({ expr }, list[frame % list.length]);
    if (o.expr === undefined) o.expr = expr;
    return drawSprite(m, o);
  }
  // atlas: one row per animation, 32x32 cells. returns {canvas, meta}
  function spriteAtlas(m, expr = 'calm') {
    const cnt = (n) => frameList(m, n).length, names = Object.keys(ANIMS), cols = Math.max(...names.map(cnt));
    const at = new Canvas(cols * 32, names.length * 32), meta = {};
    names.forEach((n, r) => { meta[n] = { row: r, frames: cnt(n) }; Array.from({ length: cnt(n) }).forEach((_, f) => { const c = renderSprite(m, n, f, expr); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = c.get(x, y); if (v !== -1) at.set(f * 32 + x, r * 32 + y, v); } }); });
    return { canvas: at, meta };
  }
  const animFrames = (m, n) => frameList(m, n).length;
  function portraitAtlas(m) { const at = new Canvas(EXPRESSIONS.length * 24, 24); EXPRESSIONS.forEach((e, i) => { const c = drawPortrait(m, e); for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const v = c.get(x, y); if (v !== -1) at.set(i * 24 + x, y, v); } }); return { canvas: at, meta: { expressions: EXPRESSIONS, cell: 24 } }; }

  // ---------- palette limiting ----------
  let _pal = null;
  function buildPalette(n = 64, samples = 160) {
    const df = new Map();
    for (let i = 1; i <= samples; i++) {
      const m = randomMerc(i * 7919);
      for (const c of [drawSprite(m, {}), drawPortrait(m, EXPRESSIONS[i % 7])]) { const seen = new Set(c.px); seen.delete(-1); for (const v of seen) df.set(v, (df.get(v) || 0) + 1); }
    }
    return [...df.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map((e) => e[0]);
  }
  function quantize(c, palette) {
    palette = palette || (_pal = _pal || buildPalette());
    const out = new Canvas(c.w, c.h), cache = new Map();
    for (let i = 0; i < c.px.length; i++) {
      const v = c.px[i]; if (v === -1) continue;
      let q = cache.get(v);
      if (q === undefined) { const a = rgb(v); let best = 1e9; for (const p of palette) { const b = rgb(p), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < best) { best = d; q = p; } } cache.set(v, q); }
      out.px[i] = q;
    }
    return out;
  }
  function toRGBA(c) { const o = new Uint8ClampedArray(c.w * c.h * 4); for (let i = 0; i < c.px.length; i++) { const v = c.px[i]; if (v === -1) continue; o[i * 4] = v >> 16 & 255; o[i * 4 + 1] = v >> 8 & 255; o[i * 4 + 2] = v & 255; o[i * 4 + 3] = 255; } return o; }
  // draw a Canvas onto a 2D context (browser) at integer scale
  function blitTo(ctx, c, x = 0, y = 0, scale = 1) { const id = new ImageData(toRGBA(c), c.w, c.h); const t = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(c.w, c.h) : Object.assign(document.createElement('canvas'), { width: c.w, height: c.h })); t.getContext('2d').putImageData(id, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(t, x, y, c.w * scale, c.h * scale); }

  const OPTIONS = {
    classes: Object.keys(CLASS), races: ['human', 'elf', 'orc', 'beast', 'horned'], skins: Object.keys(SKIN), hairColors: Object.keys(HAIR),
    hairStyles: ['short', 'long', 'spiky', 'bun', 'ponytail', 'mohawk', 'bald'], headgear: [null, 'helm', 'wizard', 'hood', 'headband', 'circlet'], expressions: EXPRESSIONS, anims: Object.keys(ANIMS),
  };
  const create = (seed, cls, over) => randomMerc(seed, cls, over);
  const api = { Canvas, create, randomMerc, drawSprite, drawPortrait, renderSprite, spriteAtlas, portraitAtlas, quantize, buildPalette, toRGBA, blitTo, EXPRESSIONS, ANIMS, SKILLS, ATTACK_DEFAULT, animFrames, OPTIONS, SKIN, HAIR, CLASS, rng, hex };
  if (typeof module !== 'undefined') module.exports = api; else root.PixMerc = api;
})(root);
const P = module.exports.create ? module.exports : root.PixMerc;
export default P;
export const { Canvas, create, randomMerc, drawSprite, drawPortrait, renderSprite, spriteAtlas, portraitAtlas, quantize, buildPalette, toRGBA, blitTo, EXPRESSIONS, ANIMS, OPTIONS } = P;
