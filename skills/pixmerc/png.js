// minimal PNG writer for a pixmerc Canvas (node only). usage: require('./png.js')(canvas, scale) -> Buffer
const zlib = require('zlib'), P = require('../../src/pixmerc.js');
const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
const crc = (b) => { let r = 0xffffffff; for (const x of b) r = T[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
module.exports = function png(c, scale = 1) {
  const w = c.w * scale, h = c.h * scale, src = P.toRGBA(c), raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((Math.floor(y / scale)) * c.w + Math.floor(x / scale)) * 4, o = y * (w * 4 + 1) + 1 + x * 4; raw[o] = src[s]; raw[o + 1] = src[s + 1]; raw[o + 2] = src[s + 2]; raw[o + 3] = src[s + 3]; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
};
