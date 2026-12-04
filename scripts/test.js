const P=require('../src/pixmerc.js');let n=0;const ok=(c,m)=>{if(!c){console.error('FAIL',m);process.exit(1)}n++};
const a=P.create(5,'mage'),b=P.create(5,'mage');ok(JSON.stringify(a)===JSON.stringify(b),'deterministic');
for(const e of P.EXPRESSIONS)ok(P.drawPortrait(a,e).px.some(v=>v!==-1),'portrait '+e);
for(const an of P.OPTIONS.anims)for(let f=0;f<P.ANIMS[an].length;f++)ok(P.renderSprite(a,an,f).px.some(v=>v!==-1),an);
for(let s=1;s<=300;s++)for(const c of P.OPTIONS.classes){const m=P.create(s,c);const sp=P.drawSprite(m,{});ok(sp.w===32&&sp.px.some(v=>v!==-1),'seed '+s+c)}
const q=P.quantize(P.drawSprite(a,{}));ok(new Set(q.px).size<=65,'palette');
console.log('ok',n);
