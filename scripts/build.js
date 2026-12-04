// builds dist/pixmerc.mjs (ESM) from the UMD source
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../src/pixmerc.js','utf8');
const body=src.replace(/\}\)\(this\);\s*$/,'})(root);');
const esm=`const module = { exports: {} }; const root = {};\n${body}\nconst P = module.exports.create ? module.exports : root.PixMerc;\nexport default P;\nexport const { Canvas, create, randomMerc, drawSprite, drawPortrait, renderSprite, spriteAtlas, portraitAtlas, quantize, buildPalette, toRGBA, blitTo, EXPRESSIONS, ANIMS, OPTIONS } = P;\n`;
fs.mkdirSync(__dirname+'/../dist',{recursive:true});fs.writeFileSync(__dirname+'/../dist/pixmerc.mjs',esm);console.log('built');
