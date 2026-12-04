// node scripts/export.js <seed> [class] [outdir]  -> PNG sheets for one merc
const fs=require('fs'),zlib=require('zlib'),P=require('../src/pixmerc.js');
function crc(b){let t=[],c,r=0xffffffff;for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}for(const x of b)r=t[(r^x)&255]^(r>>>8);return(r^0xffffffff)>>>0}
function ck(t,d){const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])}
function png(c){const w=c.w,h=c.h,rgba=Buffer.from(P.toRGBA(c));const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){rgba.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4)}const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',ih),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))])}
const seed=+process.argv[2]||1,cls=process.argv[3]||undefined,out=process.argv[4]||'out';fs.mkdirSync(out,{recursive:true});
const m=P.create(seed,cls),a=P.spriteAtlas(m),p=P.portraitAtlas(m);
fs.writeFileSync(out+'/sprite_atlas.png',png(a.canvas));fs.writeFileSync(out+'/portraits.png',png(p.canvas));
fs.writeFileSync(out+'/merc.json',JSON.stringify({spec:m,sprites:a.meta,portraits:p.meta},null,1));console.log('wrote',out);
