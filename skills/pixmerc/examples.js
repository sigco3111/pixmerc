// Runnable examples for skills/pixmerc/SKILL.md.  node skills/pixmerc/examples.js [outdir]
const fs = require('fs'), path = require('path');
const P = require('../../src/pixmerc.js'), W = require('../../src/pixmerc-world.js'), T = require('../../src/pixmerc-tools.js'), png = require('./png.js');
const out = process.argv[2] || 'skill-out'; fs.mkdirSync(out, { recursive: true }); const log = [];
// 1. a mercenary: seed + job (+ optional overrides). Same inputs always give the same result.
const merc = P.create(42, 'samurai', { weapon: 'katana', hairStyle: 'ponytail' });
const frame = P.renderSprite(merc, 'atk_iai', 2);                 // 32x32 Canvas, one frame
fs.writeFileSync(path.join(out, 'merc_frame.png'), png(frame, 8));
const atlas = P.spriteAtlas(merc); fs.writeFileSync(path.join(out, 'merc_atlas.png'), png(atlas.canvas, 2)); // atlas.meta[anim] = {row, frames}
fs.writeFileSync(path.join(out, 'merc.json'), JSON.stringify({ spec: merc, atlas: atlas.meta }));
log.push(`merc ${merc.cls}/${merc.weapon} atlas ${atlas.canvas.w}x${atlas.canvas.h} anims ${Object.keys(atlas.meta).length}`);
// 2. a map: field or dungeon, always validated (retries, then repairs)
const map = W.generateValid('dungeon', 40, 30, 1234, { theme: 'cave' });
const v = W.validateMap(map);
fs.writeFileSync(path.join(out, 'map.png'), png(W.renderMap(map, { markers: true }), 1));
fs.writeFileSync(path.join(out, 'map.json'), JSON.stringify(W.toJSON(map)));
fs.writeFileSync(path.join(out, 'map_ascii.txt'), W.asciiMap(map, { reach: true }));
log.push(`map valid=${v.ok} walkable=${v.walkable} reachable=${v.reachable} usedSeed=${map.meta.baseSeed} attempts=${map.meta.attempts}`);
// 3. tiles and props
fs.writeFileSync(path.join(out, 'tileset_snow.png'), png(W.tilesetAtlas('snow').canvas, 2));
fs.writeFileSync(path.join(out, 'house.png'), png(W.drawProp('house', 'meadow'), 4));
// 4. sound (Float32Array samples -> WAV bytes)
fs.writeFileSync(path.join(out, 'coin.wav'), T.Audio.toWav(T.Audio.sfx('coin', 1)));
fs.writeFileSync(path.join(out, 'town.wav'), T.Audio.toWav(T.Audio.renderSong(T.Audio.SONGS.town)));
// 5. Korean pixel text (font data must be loaded once, async)
(async () => {
  await T.Text.loadFont(require('../../src/galmuri9-data.js'));
  const txt = T.Text.textCanvas('용병단 HP 120/340', 0xffe08a, { outline: 0x2a1d3a }); fs.writeFileSync(path.join(out, 'text.png'), png(txt, 4));
  // 6. lit scene + particles + UI
  const scene = W.renderMap(map, {}); T.Light.applyLighting(scene, [{ x: 100, y: 100, r: 70 }], { ambient: 0.2 });
  const fire = new T.Light.Emitter('fire', 100, 110, 3); for (let i = 0; i < 20; i++) fire.update(1 / 30); fire.draw(scene);
  fs.writeFileSync(path.join(out, 'lit.png'), png(scene, 1));
  fs.writeFileSync(path.join(out, 'minimap.png'), png(T.UI.minimap(map, { scale: 3 }), 2));
  fs.writeFileSync(path.join(out, 'bubble.png'), png(T.UI.bubble('길드에 온 걸 환영해!', { style: 'bubble', maxW: 90 }), 4));
  log.push('text/lit/minimap/bubble ok'); console.log(log.join('\n')); console.log('files:', fs.readdirSync(out).join(' '));
})();
