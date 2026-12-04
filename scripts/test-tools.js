const T = require('../src/pixmerc-tools.js'), W = require('../src/pixmerc-world.js'), P = require('../src/pixmerc.js'); let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
(async () => {
  // rng / noise
  const a = T.RNG.rng(5), b = T.RNG.rng(5); ok(a() === b(), 'rng det'); ok(T.RNG.noise2(1.3, 2.7, 1) === T.RNG.noise2(1.3, 2.7, 1), 'noise det');
  for (let i = 0; i < 200; i++) { const v = T.RNG.fbm2(i * 0.37, i * 0.11, 3); ok(v >= 0 && v <= 1, 'fbm range'); }
  // audio
  for (const k of Object.keys(T.Audio.SFX)) { const s = T.Audio.sfx(k, 3); ok(s.length > 100 && s.some((v) => Math.abs(v) > 0.01) && s.every((v) => Math.abs(v) <= 1), 'sfx ' + k); }
  for (const k of Object.keys(T.Audio.SONGS)) { const s = T.Audio.renderSong(T.Audio.SONGS[k]); ok(s.length > 22050 * 2 && s.some((v) => Math.abs(v) > 0.01) && s.every((v) => Math.abs(v) <= 1), 'song ' + k); }
  ok(Math.abs(T.Audio.noteFreq('A4') - 440) < 1e-9, 'A4'); const wav = T.Audio.toWav(T.Audio.sfx('coin')); ok(String.fromCharCode(...wav.slice(0, 4)) === 'RIFF', 'wav');
  // font
  await T.Text.loadFont(require('../src/galmuri9-data.js')); ok(T.Text.Font.glyphs.size > 12000, 'glyph count'); ok(T.Text.measure('용병 ABC') > 20, 'measure');
  const c = new P.Canvas(80, 14); T.Text.drawText(c, '가나다 안녕 Hello', 1, 1, 0xffffff); ok(c.px.filter((v) => v !== -1).length > 60, 'text pixels');
  for (const ch of '각힣똠뷁ㄱㅎ한글!?') ok(T.Text.Font.glyphs.has(ch.codePointAt(0)), 'glyph ' + ch);
  ok(T.Text.wrap('가나다라마바사아자차카타파하', 40).length > 1, 'wrap');
  // light/particles
  const lc = new P.Canvas(32, 32); lc.rect(0, 0, 32, 32, 0xc0c0c0); T.Light.applyLighting(lc, [{ x: 16, y: 16, r: 12 }], { ambient: 0.2 }); ok((lc.get(16, 16) & 255) > (lc.get(0, 0) & 255), 'light center brighter');
  for (const k of Object.keys(T.Light.PARTICLES)) { const e = new T.Light.Emitter(k, 32, 32, 2), pc = new P.Canvas(64, 64); for (let i = 0; i < (T.Light.PARTICLES[k].burst ? 4 : 40); i++) e.update(1 / 30); e.draw(pc); ok(e.list.length > 0 && pc.px.some((v) => v !== -1), 'particles ' + k); }
  // feel
  const h = new T.Feel.HitStop(); h.trigger(0.1); ok(h.step(0.05) === 0 && h.step(0.06) === 0 && h.step(0.05) === 0.05, 'hitstop');
  const sk = new T.Feel.Shake(1); sk.trigger(4, 0.2); let any = false; for (let i = 0; i < 10; i++) { const [x, y] = sk.update(0.016); if (x || y) any = true; } ok(any, 'shake'); for (let i = 0; i < 30; i++) sk.update(0.016); ok(sk.update(0.016).every((v) => v === 0), 'shake ends');
  const ft = new T.Feel.FloatText(); ft.add(123, 20, 20, { crit: true }); for (let i = 0; i < 10; i++) ft.update(0.02); const fc = new P.Canvas(48, 40); ft.draw(fc); ok(fc.px.some((v) => v !== -1), 'floattext'); for (let i = 0; i < 100; i++) ft.update(0.02); ok(ft.list.length === 0, 'floattext expires');
  for (const k of ['fade', 'wipe', 'circle', 'pixelate', 'blinds']) { const tc = new P.Canvas(32, 32); tc.rect(0, 0, 32, 32, 0xff0000); T.Feel.transition(tc, k, 1); if (k !== 'pixelate') ok(tc.px.every((v) => v === 0), 'transition full ' + k); const t0 = new P.Canvas(32, 32); t0.rect(0, 0, 32, 32, 0xff0000); T.Feel.transition(t0, k, 0); ok(t0.px.every((v) => v === 0xff0000), 'transition zero ' + k); }
  // ui
  const m = W.generateValid('field', 40, 30, 4, { theme: 'meadow' }); const mm = T.UI.minimap(m, { player: m.spawn }); ok(mm.w === 82 && mm.h === 62, 'minimap');
  const bb = T.UI.bubble('안녕하세요, 용병단에 오신 것을 환영합니다!', { maxW: 100, style: 'bubble' }); ok(bb.w > 20 && bb.px.some((v) => v !== -1), 'bubble');
  const dlg = new T.UI.Dialogue(['첫 줄입니다', { name: 'A', text: '둘째 줄' }]); dlg.update(0.1); ok(!dlg.done, 'typing'); dlg.advance(); ok(dlg.done, 'skip'); ok(dlg.advance() && dlg.speaker === 'A', 'next'); dlg.advance(); ok(!dlg.advance(), 'end');
  console.log('ok tools', n);
})();
