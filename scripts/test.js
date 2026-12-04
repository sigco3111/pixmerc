const P=require('../src/pixmerc.js');let n=0;const ok=(c,m)=>{if(!c){console.error('FAIL',m);process.exit(1)}n++};
const a=P.create(5,'mage'),b=P.create(5,'mage');ok(JSON.stringify(a)===JSON.stringify(b),'deterministic');
for(const e of P.EXPRESSIONS)ok(P.drawPortrait(a,e).px.some(v=>v!==-1),'portrait '+e);
for(const an of P.OPTIONS.anims)for(let f=0;f<P.ANIMS[an].length;f++)ok(P.renderSprite(a,an,f).px.some(v=>v!==-1),an);
for(let s=1;s<=300;s++)for(const c of P.OPTIONS.classes){const m=P.create(s,c);const sp=P.drawSprite(m,{});ok(sp.w===32&&sp.px.some(v=>v!==-1),'seed '+s+c)}
const q=P.quantize(P.drawSprite(a,{}));ok(new Set(q.px).size<=65,'palette');
console.log('ok',n);
// --- 13 classes: every class has its own attack/skill motion, weapon options, portrait and distinct look
{
  const N = ['knight', 'monk', 'alchemist', 'bard', 'summoner', 'samurai', 'necro', 'gunner'];
  ok(P.OPTIONS.classes.length === 13, '13 classes');
  const sig = (m) => P.drawSprite(m, {}).px.join(',');
  const seen = new Set();
  for (const c of P.OPTIONS.classes) {
    ok(P.ATTACK_DEFAULT[c] && P.ANIMS[P.ATTACK_DEFAULT[c]].length >= 3, 'attack ' + c);
    ok(P.SKILLS[c] && P.SKILLS[c].length === 4, 'skill ' + c);
    ok(P.OPTIONS.weapons[c] || ['archer', 'mage', 'rogue'].includes(c), 'weapons ' + c);
    for (let v = 0; v < 4; v++) { const m = P.create(9, c, { variant: v }); const s = sig(m); ok(!seen.has(s), 'distinct ' + c + v); seen.add(s); }
    for (const w of P.OPTIONS.weapons[c] || [undefined]) { const m = P.create(4, c, w ? { weapon: w } : {}); for (const an of ['attack', 'skill']) for (let f = 0; f < P.animFrames(m, an); f++) { const sp = P.renderSprite(m, an, f); ok(sp.px.some((v) => v !== -1), `${c}/${w}/${an}/${f}`); } for (const e of P.EXPRESSIONS) ok(P.drawPortrait(m, e).px.some((v) => v !== -1), 'por ' + c + e); }
    for (const an of P.OPTIONS.anims) for (let f = 0; f < P.animFrames(P.create(2, c), an); f++) ok(P.renderSprite(P.create(2, c), an, f).px.some((v) => v !== -1), c + '/' + an);
  }
  for (const c of N) ok(P.drawSprite(P.create(3, c), {}).px.some((v) => v !== -1), 'new ' + c);
}
console.log('ok classes', n);
