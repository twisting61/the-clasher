/* Builds js/models-data.js from the shapes in this folder.
   Setup: npm install three@0.128.0 meshoptimizer@0.22, then: node tools/build-models.js */
const fs=require('fs'),path=require('path'),zlib=require('zlib');const{pack,MS}=require('./sculpt.js');
MS.ready.then(()=>{const M=require('./machines.js'),only=process.argv.slice(2),file=path.join(__dirname,'../js/models-data.js');let T=0,B=0;const out={};
 for(const k in M){if(only.length&&!only.includes(k))continue;try{const t=Date.now(),m=M[k](),b=pack(m);T+=m.i.length/3;out[k]=b;console.log(k.padEnd(9),m.v.length+'v',m.i.length/3+'t',Date.now()-t+'ms')}catch(e){console.log(k,'FAILED',e.stack.split('\n').slice(0,4).join('\n'))}}
 const list=Object.entries(out).map(([k,b])=>[k,b.length]),bin=zlib.deflateRawSync(Buffer.concat(Object.values(out)),{level:9});
 fs.writeFileSync(file,'/* Made by tools/build-models.js. Do not edit by hand. */\nconst MODEL_LIST='+JSON.stringify(list)+';\nconst MODEL_DATA="'+bin.toString('base64')+'";\n');console.log('triangles',T,'file MB',(fs.statSync(file).size/1e6).toFixed(2))});
