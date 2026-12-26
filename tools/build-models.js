/* Builds js/models-data.js from the shapes in this folder.
   Setup: npm install three@0.128.0 meshoptimizer@0.22, then: node tools/build-models.js */
const fs=require('fs'),path=require('path'),zlib=require('zlib');const K=require('./sculpt.js'),{pack,MS}=K;
/* people get a second, finer copy for the camp, the film and the shop pictures */
const CLOSE=['rifle','guard','medic','rocket','sniper','civ_a','civ_b','civ_c','civ_d','imp','imp2','imp3','imp4','spitter'],ONLY=['rhea','kato','nyra','general','witch'];
MS.ready.then(()=>{const M=require('./zombies.js'),only=process.argv.slice(2),file=path.join(__dirname,'../js/models-data.js');let T=0,B=0;const out={};
 for(const k in M){if(only.length&&!only.includes(k))continue;try{const t=Date.now();K.hi=ONLY.includes(k);const m=M[k](),b=pack(m);T+=m.i.length/3;out[k]=b;if(CLOSE.includes(k)){K.hi=true;const h=M[k]();out[k+'_h']=pack(h);T+=h.i.length/3;K.hi=false;console.log(k+'_h',h.v.length+'v',h.i.length/3+'t')}console.log(k.padEnd(9),m.v.length+'v',m.i.length/3+'t',Date.now()-t+'ms')}catch(e){console.log(k,'FAILED',e.stack.split('\n').slice(0,4).join('\n'))}}
 const list=Object.entries(out).map(([k,b])=>[k,b.length]),bin=zlib.deflateRawSync(Buffer.concat(Object.values(out)),{level:9});
 fs.writeFileSync(file,'/* Made by tools/build-models.js. Do not edit by hand. */\nconst MODEL_LIST='+JSON.stringify(list)+';\nconst MODEL_DATA="'+bin.toString('base64')+'";\n');console.log('triangles',T,'file MB',(fs.statSync(file).size/1e6).toFixed(2))});
