// pixmerc-zip: tiny store-only ZIP writer + PNG/download helpers for the demo pages (MIT)
(function(root){
function crcT() { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
const CT = crcT(); const crc32 = (u) => { let r = 0xffffffff; for (let i = 0; i < u.length; i++) r = CT[(r ^ u[i]) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
function zipStore(files) { // files: [{name, data:Uint8Array}] store-only zip
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const w16 = (v, n) => { v.push(n & 255, (n >> 8) & 255); }, w32 = (v, n) => { v.push(n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255); };
  for (const f of files) {
    const nm = enc.encode(f.name), cr = crc32(f.data), h = []; w32(h, 0x04034b50); w16(h, 20); w16(h, 0x0800); w16(h, 0); w16(h, 0); w16(h, 0x21); w32(h, cr); w32(h, f.data.length); w32(h, f.data.length); w16(h, nm.length); w16(h, 0);
    parts.push(new Uint8Array(h), nm, f.data);
    const c = []; w32(c, 0x02014b50); w16(c, 20); w16(c, 20); w16(c, 0x0800); w16(c, 0); w16(c, 0); w16(c, 0x21); w32(c, cr); w32(c, f.data.length); w32(c, f.data.length); w16(c, nm.length); w16(c, 0); w16(c, 0); w16(c, 0); w16(c, 0); w32(c, 0); w32(c, off);
    cen.push(new Uint8Array(c), nm); off += h.length + nm.length + f.data.length;
  }
  let cs = 0; for (const p of cen) cs += p.length; const e = []; w32(e, 0x06054b50); w16(e, 0); w16(e, 0); w16(e, files.length); w16(e, files.length); w32(e, cs); w32(e, off); w16(e, 0);
  return new Blob([...parts, ...cen, new Uint8Array(e)], { type: 'application/zip' });
}
const u8 = async (blob) => new Uint8Array(await blob.arrayBuffer());
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
const canvasBlob = (cv) => new Promise((res) => cv.toBlob(res, 'image/png'));
const textU8 = (t) => new TextEncoder().encode(t);
root.PixZip = { zipStore, crc32, u8, download, canvasBlob, textU8 };
})(this);
