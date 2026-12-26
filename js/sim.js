/* ---------- BATTLE SIMULATION (no drawing in here) ---------- */
let G=null;
const ev=(k,x,z,o)=>{G.ev.push({k,x,z,...o})};
const say=(text,kind)=>G.ev.push({k:'say',text,kind});

const foeHealth=n=>Math.pow(1.18,n-1)*(1+Math.max(0,n-10)*.1);
function startLevel(S,n){
 const d=LEVELS[n-1],h=HEROES[S.hero],g=S.gear;
 const md=MODES[S.mode];
 G={S,n,d,md,t:0,state:'play',end:0,ev:[],foes:[],allies:[],shots:[],sea:!!BIOMES[d.biome].sea,tele:[],picks:[],objs:[],civs:[],evac:null,saved:0,died:0,people:0,obst:[],zones:[],bolts:[],
  kills:0,slain:0,cash:0,gems:0,cores:0,lost:0,boons:{},order:'follow',holdX:0,holdZ:0,
  spawnT:1.5,prog:0,phase:0,bosses:[],later:[],fallen:[],prizes:[],
  fh:foeHealth(n)*md.health,fd:md.damage*1.1*Math.pow(1.145,n-1)*(1+Math.max(0,n-12)*.05),
  inp:{x:0,z:0,aim:null}};
 for(const u in S.ups)for(const k in LEVELUPS[u].gives)G.boons[k]=(G.boons[k]||0)+LEVELUPS[u].gives[k]*S.ups[u];
 const hpMax=h.hp*Math.pow(GEAR.armor.step,g.armor)*Math.pow(1.25,boon('hp'));
 G.hero={hero:1,x:0,z:4,y:0,r:.9,rot:Math.PI,face:Math.PI,hp:hpMax,max:hpMax,def:h,cd:0,ph:0,dash:0,dashCd:0,inv:0,mv:0,spin:0,astral:0,horn:0,dome:0,slow:0,
  veh:null,vehCharge:.55,halo:hasPrize(S,'halo'),vx:0,vz:0,swing:0};
 G.cds={abil:4,heal:6,horn:8,sword:10,astral:15};
 // obstacles
 const rs=mul(n*977);
 for(let i=0;i<13;i++){const a=rs()*TAU,q=13+rs()*38,r=1.7+rs()*1.4;const x=Math.cos(a)*q,z=Math.sin(a)*q;
  if(G.obst.every(o=>hyp(o.x-x,o.z-z)>8))G.obst.push({x,z,r,s:rs(),a:rs()*TAU})}

 // streets: parked cars, a bus and trees along the roads
 if(BIOMES[d.biome].town){for(let i=0;i<22;i++){const al=i%2,s=rs()<.5?-1:1,t=(rs()*2-1)*46,x=al?t:s*6.3,z=al?s*6.3:t,tree=i%3===2,bus=i===4;if(Math.abs(t)<10||hyp(x,z)>50)continue;const q=tree?s*2.6:0,o={x:x+(al?0:q),z:z+(al?q:0),k:tree?'tree':bus?'bus':rs()<.55?'sedan':'suv',r:tree?.9:bus?2.6:1.75,sc:tree?1:1.12,s:rs(),a:(al?Math.PI/2:0)+(rs()<.5?Math.PI:0)+(rs()-.5)*.14,tint:PAINTS[rs()*PAINTS.length|0]};if(G.obst.every(p=>hyp(p.x-o.x,p.z-o.z)>p.r+o.r+2.2))G.obst.push(o)}}
 const clear=(x,z,q)=>{G.obst=G.obst.filter(o=>hyp(o.x-x,o.z-z)>q)};
 if(G.sea)G.obst=G.obst.filter(o=>o.z>shoreZ(o.x)+4);const ring=(c,q)=>[...Array(c)].map((_,i)=>{const a=i/c*TAU+.6;return[Math.sin(a)*q,Math.cos(a)*q]});
 if(d.type==='portals')ring(d.goal,34).forEach(([x,z])=>{clear(x,z,8);const hp=3000*G.fh*(1+n*.03);G.objs.push({k:'portal',foe:1,x,z,y:0,r:2.6,hp,max:hp,t:rnd(2)})});
 if(d.type==='defend'){clear(0,0,9);const hp=2100*Math.pow(1.16,n-1);G.objs.push({k:'reactor',x:0,z:0,y:0,r:2.6,hp,max:hp});G.hero.z=8}
 if(d.type==='rescue')ring(d.goal,33).forEach(([x,z])=>{clear(x,z,7);if(G.sea)z=Math.max(z,shoreZ(x)+7);G.objs.push({k:'cage',x,z,y:0,r:1.8,p:0})});
 placePeople(n,clear,rs);
 let i=0;for(const[k,c]of Object.entries(S.army))for(let j=0;j<c;j++)addAlly(k,i++);
 if(S.beast&&S.beasts[S.beast]!==undefined)addBeast(S.beast);
 if(d.type==='boss')G.later.push({t:9,f:()=>d.boss.forEach((k,i)=>spawnBoss(k,i))});
 return G}
/* small groups hide around the field. Reach them, and they follow you to the truck. */
function placePeople(n,clear,rs){const p=PEOPLE(n),ea=rs()*TAU;const ex=Math.cos(ea)*13,ez=Math.sin(ea)*13;G.evac={x:ex,z:ez,rot:ea+Math.PI/2};clear(ex,ez,8);
 for(let g=0;g<p.groups;g++){let x,z,t=0;do{const a=ea+(g+.5+rs()*.5)/p.groups*TAU,q=20+rs()*14;x=Math.cos(a)*q;z=Math.sin(a)*q}while(t++<20&&(G.sea&&z<shoreZ(x)+5||G.obst.some(o=>hyp(o.x-x,o.z-z)<4)||G.objs.some(o=>hyp(o.x-x,o.z-z)<9)));
  for(let i=0;i<p.size;i++)addCiv(x+Math.cos(i*2.2)*1.3,z+Math.sin(i*2.2)*1.3,g)}
 G.people=G.civs.length+(G.d.type==='rescue'?G.d.goal*3:0)}
function addCiv(x,z,g){const hp=62*Math.pow(1.13,G.n-1)*(G.S.mode==='easy'?2:1),k='civ_'+'abcd'[(G.civs.length+G.n)%4];const c={civ:1,k,g,x,z,y:0,r:.6,rot:rnd(TAU),hp,max:hp,st:'hide',ph:rnd(6),mv:0,i:G.civs.length,sp:rnd(9.6,10.8)};G.civs.push(c);return c}
function stepCiv(c,dt){const h=G.hero,e=G.evac;if(c.fl>0)c.fl-=dt;if(c.st==='hide'){c.mv*=.8;c.rot+=ang(Math.atan2(h.x-c.x,h.z-c.z)-c.rot)*Math.min(1,4*dt);if(!h.dead&&h.y<2&&hyp(h.x-c.x,h.z-c.z)<6.5){for(const o of G.civs)if(o.g===c.g&&o.st==='hide')o.st='follow';ev('found',c.x,c.z);if(!G.told){G.told=1;say('They will follow you. Bring them to the truck.','good')}}return}
 const near=hyp(e.x-c.x,e.z-c.z);if(c.st==='follow'&&near<12)c.st='board';if(c.st==='board'&&near<3.4){c.dead=c.safe=true;ev('saved',c.x,c.z);if(G.state!=='play')return;G.saved++;if(G.saved===G.people)say('Everyone is safe','good');return}
 let gx,gz;if(c.st==='board'){gx=e.x;gz=e.z}else{const a=h.face+Math.PI+((c.i%5)-2)*.42,q=2.6+(c.i%3)*1.1;gx=h.x+Math.sin(a)*q;gz=h.z+Math.cos(a)*q}
 for(const f of G.foes){const d=hyp(c.x-f.x,c.z-f.z);if(d<3.2&&!f.fly){gx+=(c.x-f.x)/(d||1)*2.4;gz+=(c.z-f.z)/(d||1)*2.4}}
 const dx=gx-c.x,dz=gz-c.z,d=hyp(dx,dz);if(d>.7){const s=Math.min(c.sp*(d>9?1.35:1),d*4);c.x+=dx/d*s*dt;c.z+=dz/d*s*dt;c.mv+=(clamp(s/8,0,1)-c.mv)*.2;c.ph+=dt*13*c.mv;c.rot+=ang(Math.atan2(dx,dz)-c.rot)*Math.min(1,10*dt)}else c.mv*=.8;bound(c,c.r)}
function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function addAlly(k,i,x,z,bonus){
 const u=UNITS[k],l=(G.S.ulv[k]||0)+(bonus||0),m=Math.pow(1.21,l);
 const row=k==='guard'?-1:1,a=(i*2.399);const q=2.6+1.05*Math.sqrt(i+1)*1.35;
 const o={ally:1,k,u,x:x??Math.cos(a)*q,z:z??G.hero.z+Math.sin(a)*q,y:u.fly||0,fly:u.fly,r:u.r||.7,rot:Math.PI,hp:u.hp*m,max:u.hp*m,dmg:u.dmg*m,m,
  sx:Math.cos(a)*q,sz:Math.sin(a)*q,cd:rnd(1),tt:rnd(.3),tg:null,ph:rnd(6),mv:0,i,heal:(u.heal||0)*m,row};
 G.allies.push(o);return o}
function addBeast(k){
 const b=BEASTS[k],l=G.S.beasts[k],m=Math.pow(1.23,l)*2;
 const o={ally:1,beast:1,k:'b_'+k,bk:k,u:b,x:3,z:G.hero.z+3,y:b.fly||0,fly:b.fly,r:1.3,rot:0,hp:b.hp*m,max:b.hp*m,dmg:b.dmg*m,m,sx:4,sz:2,cd:0,tt:0,tg:null,ph:0,mv:0,i:0,lv:l,scale:1+l*.05};
 G.allies.push(o)}

function spawnFoe(k,x,z,o={}){
 const f=FOES[k],hp=f.hp*G.fh*(o.hp||1);
 const e={foe:1,k,f,x,z,y:f.fly||0,fly:f.fly,r:f.r*(o.size||1),rot:0,hp,max:hp,dmg:f.dmg*G.fd*(o.dmg||1),ph:rnd(6),cd:rnd(.5,2),tt:0,tg:null,fl:0,slow:0,scale:o.size||rnd(.92,1.12),sp:f.speed*rnd(.9,1.1),mv:0,wind:0,look:Math.random()*4|0,bt:G.t,kx:0,kz:0,...o.x};
 G.foes.push(e);ev('spawn',x,z);return e}
function spawnBoss(k,i){
 const d=G.d,a=i*2.1,x=Math.sin(a)*22,z=-Math.cos(a)*22;
 const tough=(1.7+Math.max(0,G.n-5)*.2)*(k==='king'?.86:1);
 const names=['Rukh','Selvane','Dorn'];
 const b=spawnFoe(k,x,z,{hp:(d.hpMul||1)*tough,size:d.size||1,x:{boss:1,name:d.boss.length>1?names[i]:d.bossName,tint:d.boss.length>1?['#d2602a','#a45ad0','#3f9f8f'][i]:d.tint,phase:0,cd:2.5,act:null}});
 G.bosses.push(b);ev('boss',x,z);if(!i)say(d.bossName,'boss');return b}
function spawnAlpha(){
 const d=G.d,a=rnd(TAU),x=Math.cos(a)*30,z=Math.sin(a)*30;
 const mul={wolf:26,rhino:12,drake:15}[d.alpha]*(1.1+G.n*.05);
 const b=spawnFoe(d.alpha,x,z,{hp:mul,size:2.1*(d.size||1),dmg:1.4,x:{boss:1,alpha:1,name:d.alphaName,phase:0,cd:3,act:null,sp:FOES[d.alpha].speed*.85}});
 b.f={...b.f,ai:'boss'};b.r=2.6;G.bosses.push(b);ev('boss',x,z);say(d.alphaName,'boss')}

/* ----- damage ----- */
const boon=k=>G.boons[k]||0;
const heroMul=()=>Math.pow(GEAR.weapon.step,G.S.gear.weapon)*(1+.22*boon('dmg'))*(G.hero.horn>0?1.7:1);
const armyMul=()=>(1+.22*boon('army'))*(G.hero.horn>0?1.7:1);
function hurtFoe(f,dmg,o={}){
 if(f.dead)return;
 let c=false;if(o.hero&&Math.random()<.05+.12*boon('crit')){dmg*=2;c=true}
 if(o.hero&&boon('frost')&&!f.boss)f.slow=Math.max(f.slow||0,1+.5*boon('frost'));
 if(f.ward>0)dmg*=.35;
 f.hp-=dmg;f.fl=.12;
 if(o.hero||dmg>60)ev('dmg',f.x,f.z,{y:(f.y||0)+f.r*2,n:dmg,c});
 if(o.kb&&!f.boss&&f.f&&f.f.mass<4){f.kx+=o.kb*(o.dx||0);f.kz+=o.kb*(o.dz||0)}
 if(f.hp<=0)killFoe(f)}
function killFoe(f){
 f.dead=true;
 if(f.k==='portal'){ev('boom',f.x,f.z,{r:7,big:1});G.prog++;say(G.prog>=G.d.goal?'All nests destroyed':`Nest destroyed, ${G.d.goal-G.prog} to go`);for(let i=0;i<8;i++)drop('cash',f.x,f.z);drop('gem',f.x,f.z);return}
 const m=f.f.mass*G.d.pack;G.kills++;G.slain+=m;
 const before=G.S.slain;G.S.slain+=m;
 for(const p of PRIZES)if(before<p.at&&G.S.slain>=p.at){G.prizes.push(p.id);if(p.id==='halo')G.hero.halo=true;if(G.cds[p.id]!==undefined)G.cds[p.id]=0;ev('prize',0,0,{p})}
 ev('die',f.x,f.z,{f});
 if((G.d.type==='kill'||(G.d.type==='beasts'&&f.f.beast&&!f.boss)))G.prog++;
 const lucky=1.25;
 if(f.boss){for(let i=0;i<22;i++)drop('cash',f.x,f.z);for(let i=0;i<5;i++)drop('gem',f.x,f.z);if(f.f.beast)for(let i=0;i<7;i++)drop('core',f.x,f.z);ev('boom',f.x,f.z,{r:10,big:1})}
 else{
  if(Math.random()<.5*lucky)drop('cash',f.x,f.z);if(f.f.mass>=3)for(let i=0;i<3;i++)drop('cash',f.x,f.z);
  if(Math.random()<.018*(f.f.mass>=3?4:1))drop('gem',f.x,f.z);
  if(Math.random()<.035)drop('hp',f.x,f.z);
  if(f.f.beast&&Math.random()<.55)drop('core',f.x,f.z)}
 if(f.f.ai==='bomb'&&!f.quiet)blast(f.x,f.z,3.4,f.dmg*2.2,1)}
function drop(k,x,z){if(G.sea)z=Math.max(z,shoreZ(x)-.5);if(G.picks.length>220)return;const a=rnd(TAU),q=rnd(1,5);G.picks.push({k,x,z,y:.6,vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:rnd(5,9),t:0})}
function hurtFriend(o,dmg,src={}){
 if(o.dead||G.state!=='play')return;
 for(const z of G.zones)if(z.k==='dome'&&hyp(o.x-z.x,o.z-z.z)<z.r)return;
 if(o.civ){o.hp-=dmg*.5;o.fl=.12;if(o.hp<=0){o.dead=true;G.died++;ev('civdown',o.x,o.z,{f:o});say('We lost someone','bad');G.later.push({t:1.7,f:()=>{const z=spawnFoe('imp',o.x,o.z);z.look='abcd'.indexOf(o.k[4]);ev('turned',o.x,o.z)}})}return}
 if(o.k==='reactor'){o.hp-=dmg*.55;o.fl=.12;if(o.hp<=0){o.dead=true;ev('boom',o.x,o.z,{r:12,big:1});lose('The reactor was destroyed')}return}
 if(o.hero){
  if(o.inv>0||o.astral>0)return;
  if(o.veh){if(o.veh.d.fly&&!src.air)return;o.veh.hp-=dmg*.8;ev('hurt',o.x,o.z);if(o.veh.hp<=0){ev('boom',o.x,o.z,{r:6,big:1});blast(o.x,o.z,7,200*heroMul(),1);leaveVehicle();o.inv=1.2}return}
  o.hp-=dmg;o.fl=.15;ev('hurt',o.x,o.z,{hero:1,n:dmg});if(src.slow)o.slow=1.2;
  if(o.hp<=0){if(o.halo){o.halo=false;o.hp=o.max*.6;o.inv=2.5;say('The guardian halo saved you','good');ev('halo',o.x,o.z);blast(o.x,o.z,10,150*heroMul(),1)}else{o.hp=0;o.dead=true;ev('die',o.x,o.z,{f:o});lose('You fell in battle')}}
  return}
 if(o.fly&&!src.air)return;
 o.hp-=dmg*(src.air?.36:.52)/(1+.22*boon('army'));o.fl=.12;
 if(o.hp<=0){o.dead=true;ev('fall',o.x,o.z,{f:o});if(o.beast){G.later.push({t:14,f:()=>{const m=addBeast(o.bk);const b=G.allies[G.allies.length-1];b.x=G.hero.x+2;b.z=G.hero.z+2;ev('heal',b.x,b.z);say(`${BEASTS[o.bk].name} is back`)}});say(`${BEASTS[o.bk].name} is down for 14 seconds`,'bad')}else{G.lost++;G.fallen.push(o)}}}
function blast(x,z,r,dmg,quiet,hero){ // friendly explosion
 for(const f of G.foes)if(!f.dead){const d=hyp(f.x-x,f.z-z);if(d<r+f.r){if(f.f.ai==='bomb')f.quiet=quiet===1&&Math.random()<.4;hurtFoe(f,dmg*(1-.4*d/(r+f.r)),{hero,kb:8,dx:(f.x-x)/(d||1),dz:(f.z-z)/(d||1)})}}
 for(const o of G.objs)if(o.foe&&!o.dead&&hyp(o.x-x,o.z-z)<r+o.r)hurtFoe(o,dmg);
 ev('boom',x,z,{r})}
function lose(why){if(G.state!=='play')return;G.state='lost';G.why=why;G.end=2.6;say(why,'bad')}
function win(){if(G.state!=='play')return;G.state='won';G.end=3.4;for(const c of G.civs)if(c.st!=='hide'&&!c.dead){G.saved++;c.st='board'}G.hero.inv=99;say(G.n===20?'The earth is free':'Victory','win');
 for(const f of G.foes)if(!f.dead){f.quiet=1;f.dead=true;ev('die',f.x,f.z,{f})}G.tele=[];G.shots=G.shots.filter(s=>!s.foe)}

/* ----- finding targets ----- */
function nearFoe(x,z,range,mode){let b=null,bd=1e9;
 for(const f of G.foes){if(f.dead)continue;const d=hyp(f.x-x,f.z-z)-f.r;if(d>range)continue;const s=mode==='big'?-f.max+d:d;if(s<bd){bd=s;b=f}}
 for(const o of G.objs){if(!o.foe||o.dead)continue;const d=hyp(o.x-x,o.z-z)-o.r;if(d>range)continue;const s=mode==='big'?d:d+4;if(s<bd){bd=s;b=o}}
 return b}
function nearFriend(f){let b=null,bd=1e9;const c=(o,w)=>{if(o.dead||(o.fly&&!f.fly&&f.f.ai!=='range'&&f.f.ai!=='boss'))return;const d=hyp(o.x-f.x,o.z-f.z)*w;if(d<bd){bd=d;b=o}};
 const h=G.hero;if(!(h.astral>0))c({__proto__:h,fly:h.veh&&h.veh.d.fly},.85);if(b)b=h;
 for(const a of G.allies)c(a,a.k==='guard'?.55:a.beast?.8:1);
 for(const o of G.civs)if(o.st!=='hide')c(o,.75);
 for(const o of G.objs)if(o.k==='reactor')c(o,.6);
 return b}
function shoot(o,a,s){G.shots.push({x:o.x+Math.sin(a)*1.1,z:o.z+Math.cos(a)*1.1,y:(o.y||0)+1.3,vx:Math.sin(a)*s.v,vz:Math.cos(a)*s.v,life:s.range/s.v,r:s.r||.35,...s,a})}
function chainHit(x,z,y,range,dmg,jumps,o){const seen=new Set();let px=x,pz=z,py=y;
 for(let i=0;i<jumps;i++){let b=null,bd=i?9:range;for(const f of[...G.foes,...G.objs]){if(f.dead||!f.foe||seen.has(f))continue;const d=hyp(f.x-px,f.z-pz)-f.r;if(d<bd){bd=d;b=f}}if(!b)break;seen.add(b);
  G.bolts.push({x1:px,z1:pz,y1:py,x2:b.x,z2:b.z,y2:(b.y||0)+1.2,t:.16,c:'#9fe8ff'});hurtFoe(b,dmg*Math.pow(.88,i),o);px=b.x;pz=b.z;py=(b.y||0)+1.2}
 return seen.size}

/* ----- player powers ----- */
const cdr=()=>Math.pow(.86,boon('cdr'))*Math.pow(GEAR.core.step,G.S.gear.core);
const cdMax=k=>(k==='abil'?G.hero.def.cd:k==='astral'?ASTRAL.cd:PRIZES.find(p=>p.id===k).cd)*cdr();
const owns=k=>k==='abil'||(k==='astral'?G.S.astral:hasPrize(G.S,k));
function usePower(k){
 const h=G.hero;if(G.state!=='play'||h.dead||!owns(k)||G.cds[k]>0)return false;
 G.cds[k]=cdMax(k);const m=heroMul();
 if(k==='abil'){const t=G.S.hero;
  if(t==='rhea'){const c=crowd(26);for(let i=0;i<8;i++){const x=c.x+rnd(-7,7),z=c.z+rnd(-7,7);G.tele.push({s:'c',x,z,r:5,t:0,dur:.5+i*.13,good:1,dmg:120*m})}ev('jetpass',c.x,c.z)}
  if(t==='kato'){h.spin=3}
  if(t==='bastion'){G.zones.push({k:'dome',x:h.x,z:h.z,r:8.5,t:6})}
  if(t==='nyra'){for(let i=0;i<30;i++)G.later.push({t:i*.07,f:()=>{const l=G.foes.filter(f=>!f.dead&&hyp(f.x-h.x,f.z-h.z)<32);if(l.length){const f=pick(l);G.bolts.push({x1:f.x+rnd(-3,3),z1:f.z,y1:26,x2:f.x,z2:f.z,y2:0,t:.2,c:'#9fe8ff'});blast(f.x,f.z,3,85*m,0,1)}}})}
 }
 if(k==='heal'){for(const c of G.civs)c.hp=c.max;h.hp=Math.min(h.max,h.hp+h.max*.45);if(h.veh)h.veh.hp=Math.min(h.veh.max,h.veh.hp+h.veh.max*.3);for(const a of G.allies)a.hp=Math.min(a.max,a.hp+a.max*.6);
  for(const f of G.fallen.splice(0,4)){f.dead=false;f.hp=f.max*.7;f.x=h.x+rnd(-3,3);f.z=h.z+rnd(-3,3);G.allies.push(f);G.lost--}ev('healall',h.x,h.z)}
 if(k==='horn'){h.horn=8;ev('horn',h.x,h.z)}
 if(k==='sword'){const c=crowd(24),a=Math.atan2(c.x-h.x,c.z-h.z);h.rot=a;G.sword={t:0,a,dur:.55,hit:new Set(),n:0};ev('sword',h.x,h.z,{a})}
 if(k==='astral'){h.astral=7;ev('halo',h.x,h.z)}
 ev('power',h.x,h.z,{p:k});return true}
function crowd(range){const h=G.hero;let b={x:h.x+Math.sin(h.rot)*8,z:h.z+Math.cos(h.rot)*8},n=-1;for(const f of G.foes){if(f.dead||hyp(f.x-h.x,f.z-h.z)>range)continue;let c=f.boss?6:0;for(const g of G.foes)if(hyp(f.x-g.x,f.z-g.z)<6)c++;if(c>n){n=c;b=f}}return b}
function dash(){const h=G.hero;if(h.dashCd>0||h.veh||h.dead)return;const i=G.inp;let x=i.x,z=i.z;if(!x&&!z){x=Math.sin(h.face);z=Math.cos(h.face)}const l=hyp(x,z)||1;h.dx=x/l;h.dz=z/l;h.dash=.2;h.inv=Math.max(h.inv,.38);h.dashCd=2.2*Math.pow(.95,G.S.gear.boots)*Math.pow(.85,boon('speed'));ev('dash',h.x,h.z)}
function toggleVehicle(){const h=G.hero;if(h.dead||h.astral>0)return;if(h.veh){leaveVehicle();return}if(h.vehCharge<1)return;
 const k=G.S.vehicle,d=VEHICLES[k],l=G.S.veh[k]||0,m=Math.pow(1.16,l)*Math.pow(1.15,G.S.gear.armor);h.veh={k,d,hp:d.hp*m,max:d.hp*m,fuel:d.fuel,max2:d.fuel,mul:Math.pow(1.16,l),cd:0,b:0,st:1,rot:h.rot};h.vehCharge=0;h.inv=.8;h.spin=0;ev('vehicle',h.x,h.z);blast(h.x,h.z,6,60*heroMul())}
function leaveVehicle(){const h=G.hero;h.vehCharge=clamp(h.veh.fuel/h.veh.max2*.5,0,.5);h.veh=null;h.y=0;h.inv=Math.max(h.inv,.8);ev('vehicleOff',h.x,h.z)}
function cycleOrder(){const o=['follow','charge','hold'];G.order=o[(o.indexOf(G.order)+1)%3];G.holdX=G.hero.x;G.holdZ=G.hero.z;ev('order',G.hero.x,G.hero.z)}

/* ----- main step ----- */
function step(dt){
 G.t+=dt;const h=G.hero;
 if(G.state!=='play'){G.end-=dt;if(G.end<=0)G.done=true}
 for(const l of G.later)l.t-=dt;const due=G.later.filter(l=>l.t<=0);if(due.length){G.later=G.later.filter(l=>l.t>0);if(G.state==='play')due.forEach(l=>l.f())}
 for(const k in G.cds)if(G.cds[k]>0)G.cds[k]-=dt;
 stepHero(h,dt);
 if(G.sword)stepSword(dt);
 if(G.state==='play'){director(dt);objective(dt)}
 for(const a of G.allies)stepAlly(a,dt);
 for(const c of G.civs)if(!c.dead)stepCiv(c,dt);
 G.civs=G.civs.filter(c=>!c.dead);
 for(const f of G.foes)stepFoe(f,dt);
 separate();stepShots(dt);stepTele(dt);stepPicks(dt);
 for(const z of G.zones)z.t-=dt;G.zones=G.zones.filter(z=>z.t>0);
 for(const b of G.bolts)b.t-=dt;G.bolts=G.bolts.filter(b=>b.t>0);
 G.foes=G.foes.filter(f=>!f.dead);G.allies=G.allies.filter(f=>!f.dead);}

function stepHero(h,dt){
 for(const k of['inv','dashCd','horn','slow','fl','swing'])if(h[k]>0)h[k]-=dt;
 if(h.dead)return;
 const i=G.inp,v=h.veh;let l=hyp(i.x,i.z),ix=i.x,iz=i.z;if(l>1){ix/=l;iz/=l;l=1}
 let sp=v?v.d.speed:h.def.speed*Math.pow(GEAR.boots.step,G.S.gear.boots)*(1+.1*boon('speed'));
 if(h.horn>0)sp*=1.2;if(h.slow>0&&!v)sp*=.6;if(h.astral>0)sp*=1.35;if(h.spin>0)sp*=1.15;
 if(h.dash>0){h.dash-=dt;h.x+=h.dx*46*dt;h.z+=h.dz*46*dt}
 else{
  if(v&&v.k==='jet'){let want=l>.1?Math.atan2(ix,iz):v.rot;if(hyp(h.x,h.z)>AR-8&&h.x*Math.sin(v.rot)+h.z*Math.cos(v.rot)>0&&l<.1)want=Math.atan2(-h.x,-h.z);const da=ang(want-v.rot);v.bank=clamp(da,-1,1);v.rot+=clamp(da,-3.4*dt,3.4*dt);h.x+=Math.sin(v.rot)*sp*dt;h.z+=Math.cos(v.rot)*sp*dt;h.mv=1}
  else{const ax=v?5:14;h.vx+=(ix*sp-h.vx)*Math.min(1,ax*dt);h.vz+=(iz*sp-h.vz)*Math.min(1,ax*dt);h.x+=h.vx*dt;h.z+=h.vz*dt;h.mv=hyp(h.vx,h.vz)/sp;if(v&&h.mv>.1)v.rot+=ang(Math.atan2(h.vx,h.vz)-v.rot)*Math.min(1,8*dt)}
 }
 if(h.mv>.1)h.face=Math.atan2(v&&v.k==='jet'?Math.sin(v.rot):h.vx,v&&v.k==='jet'?Math.cos(v.rot):h.vz);
 h.ph+=dt*h.mv*13;h.y+=(((v&&v.d.fly)||(h.astral>0?2.5:0))-h.y)*Math.min(1,5*dt);
 bound(h,v?v.d.r:h.r);
 if(boon('regen'))h.hp=Math.min(h.max,h.hp+h.max*.012*boon('regen')*dt);
 if(G.md.heal)h.hp=Math.min(h.max,h.hp+h.max*G.md.heal*dt);
 const m=heroMul();
 if(!v)h.vehCharge=Math.min(1,h.vehCharge+dt/48);
 else{v.fuel-=dt;v.cd-=dt;if(v.fuel<=0){leaveVehicle();return}}
 // aim
 const d=v?v.d:h.def,rate=(d.rate)*(1+.16*boon('rate')),range=d.range+(d.atk==='blade'?boon('multi')*.8:0);
 let tg=null,a;
 if(i.aim){a=Math.atan2(i.aim.x-h.x,i.aim.z-h.z)}
 else{h.tt=(h.tt||0)-dt;if(h.tt<=0||!h.tg||h.tg.dead){h.tt=.15;h.tg=nearFoe(h.x,h.z,range+(d.atk==='blade'?1:0))}tg=h.tg;if(tg)a=Math.atan2(tg.x-h.x,tg.z-h.z)}
 if(a===undefined)h.rot+=ang(h.face-h.rot)*Math.min(1,10*dt);else h.rot+=ang(a-h.rot)*Math.min(1,18*dt);
 if(v&&v.k==='jet'){a=nearFoe(h.x+Math.sin(v.rot)*10,h.z+Math.cos(v.rot)*10,14)?v.rot:undefined}
 h.cd-=dt;const cdv=v?v:h;
 if(a!==undefined&&cdv.cd<=0&&!(h.spin>0)&&!(h.astral>0)&&G.state==='play'){cdv.cd=1/rate;const n=boon('multi'),dm=d.dmg*m*(v?v.mul:1);h.swing=.22;h.side=!h.side;
  const o={x:h.x,z:h.z,y:v&&v.d.fly?1:h.y};
  if(d.atk==='gun'){for(let j=0;j<=n;j++)shoot(o,a+(j-n/2)*.09+rnd(-.025,.025),{v:52,range,dmg:dm*(n?1.25/(1+n*.25)*(1):1),k:'bolt',hero:1,c:v?'#ffd27a':'#8ff0e4'});ev('shot',h.x,h.z,{a})}
  if(d.atk==='scatter'){for(let j=0;j<7+n*2;j++)shoot(o,a+rnd(-.3,.3),{v:rnd(38,50),range,dmg:dm,k:'bolt',hero:1,c:'#ffb45e',kb:7});ev('shotBig',h.x,h.z,{a})}
  if(d.atk==='cannon'||d.atk==='rocket'){for(let j=0;j<=n;j++)shoot(o,a+(j-n/2)*.14,{v:d.atk==='cannon'?46:34,range:range+2,dmg:dm,splash:d.splash,k:'shell',hero:1,c:'#ffb45e',r:.6});ev('shotBig',h.x,h.z,{a})}
  if(d.atk==='laser'){for(let j=0;j<=n;j++)shoot(o,a+(j-n/2)*.1,{v:70,range,dmg:dm,pierce:5,k:'laser',hero:1,c:'#ff7a9a',r:.6});ev('laser',h.x,h.z,{a})}
  if(d.atk==='chain'){chainHit(h.x+Math.sin(a),h.z+Math.cos(a),h.y+2.2,range,dm,4+n*2,{hero:1});ev('zap',h.x,h.z)}
  if(d.atk==='blade'){ev('slash',h.x,h.z,{a,r:range,s:h.side});let c=0;for(const f of G.foes)if(!f.dead){const q=hyp(f.x-h.x,f.z-h.z);if(q<range+f.r&&Math.abs(ang(Math.atan2(f.x-h.x,f.z-h.z)-a))<1.25){hurtFoe(f,dm,{hero:1,kb:9,dx:(f.x-h.x)/(q||1),dz:(f.z-h.z)/(q||1)});c++}}for(const ob of G.objs)if(ob.foe&&!ob.dead&&hyp(ob.x-h.x,ob.z-h.z)<range+ob.r)hurtFoe(ob,dm,{hero:1});h.hp=Math.min(h.max,h.hp+Math.min(6,c)*h.max*.0035)}
 }
 if(v){
  if(v.d.bombs){v.b-=dt;if(v.b<=0){v.b=.28;G.tele.push({s:'c',x:h.x,z:h.z,r:4.6,t:0,dur:.45,good:1,dmg:95*m*v.mul,q:1})}}
  if(v.d.stomp){v.st-=dt;if(v.st<=0&&h.mv>.2){v.st=1.6;blast(h.x,h.z,7,90*m*v.mul,0,1)}}
  if(v.d.ram)for(const f of G.foes)if(!f.dead&&!f.fly&&hyp(f.x-h.x,f.z-h.z)<v.d.r+f.r+.3&&!(f.ram>G.t)){f.ram=G.t+.4;hurtFoe(f,v.d.ram*m*v.mul*(.4+h.mv),{hero:1,kb:16,dx:Math.sin(h.face),dz:Math.cos(h.face)})}}
 if(h.spin>0){h.spin-=dt;h.rot+=dt*22;h.sc=(h.sc||0)-dt;h.inv=Math.max(h.inv,.05);if(h.sc<=0){h.sc=.16;for(const f of G.foes)if(!f.dead&&hyp(f.x-h.x,f.z-h.z)<8.5+f.r)hurtFoe(f,30*m,{hero:1,kb:2,dx:0,dz:0});for(const o of G.objs)if(o.foe&&!o.dead&&hyp(o.x-h.x,o.z-h.z)<8.5+o.r)hurtFoe(o,30*m);ev('slash',h.x,h.z,{a:h.rot,r:8.5,s:1})}}
 if(h.astral>0){h.astral-=dt;h.sc=(h.sc||0)-dt;if(h.sc<=0){h.sc=.22;const l=[...G.foes,...G.objs.filter(o=>o.foe)].filter(f=>!f.dead&&hyp(f.x-h.x,f.z-h.z)<22).sort((p,q)=>hyp(p.x-h.x,p.z-h.z)-hyp(q.x-h.x,q.z-h.z)).slice(0,7);for(const f of l){G.bolts.push({x1:h.x,z1:h.z,y1:h.y+1.5,x2:f.x,z2:f.z,y2:1,t:.18,c:'#fff2c0',w:2});hurtFoe(f,75*m,{hero:1})}if(l.length)ev('zap',h.x,h.z)}}
 const nb=boon('orbit');if(nb){h.oa=(h.oa||0)+dt*3.4;for(let j=0;j<nb;j++){const q=h.oa+j/nb*TAU,x=h.x+Math.cos(q)*5,z=h.z+Math.sin(q)*5;for(const f of G.foes)if(!f.dead&&hyp(f.x-x,f.z-z)<f.r+1&&!(f.orb>G.t)){f.orb=G.t+.45;hurtFoe(f,28*m,{hero:1})}}}
 if(boon('nova')){h.nv=(h.nv??4)-dt;if(h.nv<=0){h.nv=4;blast(h.x,h.z,6+boon('nova')*1.5,55*m*boon('nova'),0,1);ev('nova',h.x,h.z,{r:6+boon('nova')*1.5})}}}
function stepSword(dt){const s=G.sword,h=G.hero;s.t+=dt;const a=s.a+1.9-3.8*clamp(s.t/s.dur,0,1);s.cur=a;
 for(const f of G.foes)if(!f.dead&&!s.hit.has(f)){const d=hyp(f.x-h.x,f.z-h.z);if(d<26&&Math.abs(ang(Math.atan2(f.x-h.x,f.z-h.z)-a))<.45){s.hit.add(f);if(!f.boss)s.n+=f.f.mass*G.d.pack;hurtFoe(f,(f.boss?700:900)*heroMul(),{})}}
 for(const o of G.objs)if(o.foe&&!o.dead&&!s.hit.has(o)&&hyp(o.x-h.x,o.z-h.z)<26&&Math.abs(ang(Math.atan2(o.x-h.x,o.z-h.z)-a))<.45){s.hit.add(o);hurtFoe(o,700*heroMul())}
 if(s.t>=s.dur+.15){if(s.n)say(`Worldsplitter cut down ${s.n.toLocaleString('en-US')} zombies`,'good');G.sword=null}}
const dry=(o,m)=>{if(G.sea&&!((o.y||0)>1.5)&&!o.fly){const s=shoreZ(o.x)-m;if(o.z<s)o.z=s}};
const ang=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
function bound(o,r){dry(o,o.foe?7:1.2);const d=hyp(o.x,o.z);if(d>AR-r){o.x*=(AR-r)/d;o.z*=(AR-r)/d}
 if((o.y||0)<1.5){for(const b of G.obst){const q=hyp(o.x-b.x,o.z-b.z),m=b.r+r*.7;if(q<m){const k=m/(q||.01);o.x=b.x+(o.x-b.x)*k;o.z=b.z+(o.z-b.z)*k}}
 for(const b of G.objs){if(b.dead||b===o||b.k==='cage')continue;const q=hyp(o.x-b.x,o.z-b.z),m=b.r+r*.7;if(q<m){const k=m/(q||.01);o.x=b.x+(o.x-b.x)*k;o.z=b.z+(o.z-b.z)*k}}}}

function stepAlly(a,dt){
 const h=G.hero,u=a.u;a.cd-=dt;a.tt-=dt;if(a.fl>0)a.fl-=dt;
 if(a.tt<=0||(a.tg&&a.tg.dead)){a.tt=.25+rnd(.1);a.tg=nearFoe(a.x,a.z,a.beast?24:G.order==='charge'?40:u.range+(u.atk==='melee'?9:2),u.atk==='snipe'?'big':'')}
 let gx=h.x+a.sx,gz=h.z+a.sz;if(G.order==='hold'){gx=G.holdX+a.sx;gz=G.holdZ+a.sz}
 const t=a.tg&&!a.tg.dead?a.tg:null;let td=1e9;if(t)td=hyp(t.x-a.x,t.z-a.z)-t.r;
 const hd=hyp(h.x-a.x,h.z-a.z);
 const chase=t&&(a.beast?hd<30:G.order==='charge'||(u.atk==='melee'&&(G.order==='hold'?td<9:hd<13)));
 if(chase){if(td>u.range*.8){gx=t.x;gz=t.z}else{gx=a.x;gz=a.z}}
 let dx=gx-a.x,dz=gz-a.z,d=hyp(dx,dz),sp=u.speed*(h.horn>0?1.3:1)*(d>16?1.5:1);
 // step out of red marks
 for(const q of G.tele)if(!q.good&&q.s==='c'&&!a.fly){const e=hyp(a.x-q.x,a.z-q.z);if(e<q.r+.5&&a.i%3){dx=a.x-q.x||.1;dz=a.z-q.z;d=hyp(dx,dz)+5}}
 if(d>.9){const s=Math.min(sp,d*4);a.x+=dx/(hyp(dx,dz)||1)*s*dt;a.z+=dz/(hyp(dx,dz)||1)*s*dt;a.mv+=(clamp(s/u.speed,0,1)-a.mv)*.2;a.ph+=dt*13*a.mv}else a.mv*=.8;
 const fr=t&&td<u.range+1?Math.atan2(t.x-a.x,t.z-a.z):d>.9?Math.atan2(dx,dz):a.rot;a.rot+=ang(fr-a.rot)*Math.min(1,10*dt);
 bound(a,a.r);
 if(a.heal){a.hc=(a.hc||0)-dt;if(a.hc<=0){let b=null,w=.95;for(const o of[h,...G.allies])if(!o.dead&&o.hp/o.max<w&&hyp(o.x-a.x,o.z-a.z)<13){w=o.hp/o.max;b=o}if(b){a.hc=.8;b.hp=Math.min(b.max,b.hp+a.heal*(b.hero?.8:1.3));G.bolts.push({x1:a.x,z1:a.z,y1:1.4,x2:b.x,z2:b.z,y2:1.2,t:.25,c:'#9df0a0'})}}}
 if(t&&td<=u.range&&a.cd<=0&&G.state==='play'){a.cd=1/u.rate*rnd(.9,1.1);const m=armyMul(),q=Math.atan2(t.x-a.x,t.z-a.z),dm=a.dmg*m;a.at=.2;const o={x:a.x,z:a.z,y:a.fly?1.5:0};
  if(a.beast){if(u.aoe){blast(t.x,t.z,u.aoe,dm);if(a.bk==='drake')G.bolts.push({x1:a.x,z1:a.z,y1:a.y+1,x2:t.x,z2:t.z,y2:1,t:.2,c:'#7fb8ff',w:3})}else{hurtFoe(t,dm);ev('slash',a.x,a.z,{a:q,r:3.5,s:1})}}
  else if(u.atk==='melee'){hurtFoe(t,dm,{kb:6,dx:Math.sin(q),dz:Math.cos(q)})}
  else if(u.atk==='gun')shoot(o,q+rnd(-.05,.05),{v:46,range:u.range+2,dmg:dm,k:'bolt',c:'#ffe9a8'});
  else if(u.atk==='snipe'){shoot(o,q,{v:95,range:u.range+4,dmg:dm,pierce:2,k:'laser',c:'#d8f6ff'});ev('snipe',a.x,a.z)}
  else shoot(o,q,{v:u.atk==='cannon'?42:30,range:u.range+3,dmg:dm,splash:u.splash,k:'shell',c:'#ffb45e',r:.6})}
 if(a.at>0)a.at-=dt}

function stepFoe(f,dt){
 if(f.dead||G.state==='lost')return;
 if(f.fl>0)f.fl-=dt;if(f.slow>0)f.slow-=dt;if(f.ward>0)f.ward-=dt;f.cd-=dt;f.tt-=dt;
 if(f.kx||f.kz){f.x+=f.kx*dt;f.z+=f.kz*dt;f.kx*=.88;f.kz*=.88}
 if(f.tt<=0||!f.tg||f.tg.dead){f.tt=.45+rnd(.2);f.tg=nearFriend(f)}
 const t=f.tg;if(!t)return;
 if(f.f.ai==='boss'){stepBoss(f,t,dt);bound(f,f.r*.5);return}
 let dx=t.x-f.x,dz=t.z-f.z,d=hyp(dx,dz)||1;const gap=d-f.r-t.r,want=Math.atan2(dx,dz);
 let sp=f.sp*(f.slow>0?.5:1);
 if(f.wind>0){f.wind-=dt;f.mv*=.8;if(f.wind<=0&&f.do)f.do();return}
 if(f.run>0){f.run-=dt;f.x+=Math.sin(f.rot)*26*dt;f.z+=Math.cos(f.rot)*26*dt;f.ph+=dt*20;f.mv=1;friendsIn(f.x,f.z,f.r+.6,o=>{if(!(o.rh===f.rid)){o.rh=f.rid;hurtFriend(o,f.dmg)}});bound(f,f.r);return}
 f.rot+=ang(want-f.rot)*Math.min(1,7*dt);
 let go=1,range=f.f.range||0;
 if(f.f.ai==='range'||f.f.ai==='shaman'){go=gap>range*.8?1:gap<range*.45?-.6:0;
  if(f.cd<=0&&gap<range){f.at=.3;
   if(f.f.ai==='shaman'){f.cd=4;let n=0;for(const g of G.foes)if(g!==f&&!g.dead&&!g.boss&&hyp(g.x-f.x,g.z-f.z)<10){g.hp=Math.min(g.max,g.hp+g.max*.35);g.ward=2.5;n++}ev('ward',f.x,f.z,{r:10})}
   else if(f.k==='drake'){f.cd=2.6;for(let j=-1;j<=1;j++)shoot({x:f.x,z:f.z,y:1},want+j*.22,{v:15,range:22,dmg:f.dmg,k:'fire',foe:1,c:'#6fb2ff',r:.6,air:1})}
   else{f.cd=rnd(2,3);shoot(f,want,{v:14,range:22,dmg:f.dmg,k:'fire',foe:1,c:'#a8f03a',r:.5,air:1})}}}
 else if(f.f.ai==='melee'){if(gap<.7){go=0;if(f.cd<=0){f.cd=.95;f.at=.25;hurtFriend(t,f.dmg,{air:!!f.fly})}}}
 else if(f.f.ai==='bomb'){if(gap<1.6){f.wind=.45;f.fl=.45;f.do=()=>{f.quiet=1;f.dead=true;ev('boom',f.x,f.z,{r:4,foe:1});friendsIn(f.x,f.z,4,o=>hurtFriend(o,f.dmg));ev('die',f.x,f.z,{f});G.kills++}}}
 else if(f.f.ai==='brute'){if(gap<2.4){go=0;if(f.cd<=0){f.cd=2.6;f.wind=.75;const x=f.x+Math.sin(want)*2.6,z=f.z+Math.cos(want)*2.6;G.tele.push({s:'c',x,z,r:3.6,t:0,dur:.75,dmg:f.dmg,own:f});f.do=()=>{f.at=.3}}}}
 else if(f.f.ai==='charge'){if(d<17&&d>5&&f.cd<=0){f.cd=4.5;f.wind=.8;f.rot=want;G.tele.push({s:'l',x:f.x,z:f.z,a:want,len:20,w:f.r*1.7,t:0,dur:.8,dmg:0,own:f});f.do=()=>{f.run=.75;f.rid=Math.random()}}else if(gap<.8){go=0;if(f.cd<=0||f.cd<3){f.cd=Math.max(f.cd,3.6);f.at=.3;hurtFriend(t,f.dmg*.6)}}}
 if(f.at>0)f.at-=dt;
 if(go){f.x+=dx/d*sp*go*dt;f.z+=dz/d*sp*go*dt;f.ph+=dt*sp*1.5;f.mv+=(1-f.mv)*.2}else f.mv*=.85;
 bound(f,f.r*.6)}
function friendsIn(x,z,r,fn){const c=o=>{if(!o.dead&&hyp(o.x-x,o.z-z)<r+o.r*.6)fn(o)};c(G.hero);G.allies.slice().forEach(c);G.civs.forEach(o=>{if(o.st!=='hide')c(o)});G.objs.forEach(o=>{if(o.k==='reactor')c(o)})}

const PATTERNS={ogre:['slam','charge','rocks','slam','summon'],witch:['meteor','ring','beam','meteor','summon'],king:['slam','ring','charge','meteor','beam','summon'],wolf:['charge','slam','charge','summon'],rhino:['charge','slam','charge','rocks'],drake:['fan','meteor','charge','ring']};
function stepBoss(b,t,dt){
 const hpf=b.hp/b.max,ph=hpf<.33?2:hpf<.66?1:0;if(ph>b.phase){b.phase=ph;b.cd=1.2;b.ward=1.2;ev('rage',b.x,b.z);say(ph===2?`${b.name} is enraged`:`${b.name} grows stronger`,'boss')}
 if(b.at>0)b.at-=dt;
 if(b.wind>0){b.wind-=dt;b.mv*=.85;if(b.wind<=0&&b.do){const f=b.do;b.do=null;b.at=.35;f()}return}
 if(b.run>0){b.run-=dt;b.x+=Math.sin(b.rot)*34*dt;b.z+=Math.cos(b.rot)*34*dt;b.mv=1;b.ph+=dt*16;friendsIn(b.x,b.z,b.r,o=>{if(o.rh!==b.rid){o.rh=b.rid;hurtFriend(o,b.dmg,{air:1})}});return}
 const dx=t.x-b.x,dz=t.z-b.z,d=hyp(dx,dz)||1,a=Math.atan2(dx,dz);b.rot+=ang(a-b.rot)*Math.min(1,5*dt);
 const sp=(b.f.speed||5)*(1+ph*.15);if(d>b.r+t.r+1.5){b.x+=dx/d*sp*dt;b.z+=dz/d*sp*dt;b.mv=1;b.ph+=dt*7}else b.mv*=.85;
 b.mc=(b.mc||0)-dt;if(d<b.r+t.r+2&&b.mc<=0){b.mc=1.1;b.at=.3;hurtFriend(t,b.dmg*.55,{air:1})}
 if(b.cd>0)return;
 const list=PATTERNS[b.k];b.pi=((b.pi??-1)+1)%list.length;const p=list[b.pi],q=1-ph*.13;b.cd=(b.alpha?2.8:2.3)*q;const D=b.dmg;
 const near=()=>{const l=[G.hero,...G.allies];return pick(l.filter(o=>!o.dead).concat([G.hero,G.hero]))};
 if(p==='slam'){b.wind=.95*q;G.tele.push({s:'c',x:b.x,z:b.z,r:8+ph*1.2,t:0,dur:b.wind,dmg:D*1.3,own:b});b.do=()=>{ev('quake',b.x,b.z);if(ph&&!b.alpha)radial(b,10+ph*4)}}
 if(p==='charge'){b.wind=.8*q;b.rot=a;G.tele.push({s:'l',x:b.x,z:b.z,a,len:30,w:b.r*1.6,t:0,dur:b.wind,dmg:0,own:b});b.do=()=>{b.run=.85;b.rid=Math.random()}}
 if(p==='ring'){b.wind=.6;b.do=()=>{radial(b,16+ph*5);if(ph)G.later.push({t:.45,f:()=>!b.dead&&radial(b,16+ph*5,.15)})}}
 if(p==='fan'){b.wind=.4;b.do=()=>{for(let i=-4;i<=4;i++)shoot({x:b.x,z:b.z,y:1},b.rot+i*.13,{v:19,range:34,dmg:D*.6,k:'fire',foe:1,c:'#6fb2ff',r:.7,air:1})}}
 if(p==='meteor'||p==='rocks'){b.wind=.4;const n=(p==='rocks'?5:8)+ph*3;b.do=()=>{for(let i=0;i<n;i++)G.later.push({t:i*.16,f:()=>{const o=near();G.tele.push({s:'c',x:o.x+rnd(-4,4),z:o.z+rnd(-4,4),r:3.7,t:0,dur:1.05,dmg:D*.9,sky:1,slow:b.k==='witch'})}})}}
 if(p==='beam'){b.wind=.95*q;const c=1+ph;for(let i=0;i<c;i++)G.tele.push({s:'l',x:b.x,z:b.z,a:a+(i-(c-1)/2)*.5,len:44,w:3.4,t:0,dur:b.wind,dmg:D*1.2,beam:1,own:b})}
 if(p==='summon'){b.wind=.5;b.do=()=>{const k=b.f.beast?'wolf':pick(['imp','imp','wing']);for(let i=0;i<4+ph*2;i++){const q=rnd(TAU);spawnFoe(k,b.x+Math.cos(q)*6,b.z+Math.sin(q)*6)}}}}
function radial(b,n,o=0){for(let i=0;i<n;i++)shoot({x:b.x,z:b.z,y:.6},i/n*TAU+o,{v:13,range:36,dmg:b.dmg*.6,k:'fire',foe:1,c:b.k==='witch'?'#8fe0ff':'#a8f03a',r:.65,air:1,slow:b.k==='witch'});ev('shotBig',b.x,b.z)}

function separate(){const l=G.foes,n=l.length;
 for(let i=0;i<n;i++){const a=l[i];for(let j=i+1;j<n;j++){const b=l[j];if(!a.fly!==!b.fly)continue;const dx=b.x-a.x,dz=b.z-a.z,m=(a.r+b.r)*.92;if(dx>m||dx<-m||dz>m||dz<-m)continue;const d=hyp(dx,dz)||.01;if(d<m){const p=(m-d)/d*.5,wa=a.boss?0:b.boss?2:1,wb=b.boss?0:a.boss?2:1;a.x-=dx*p*wa;a.z-=dz*p*wa;b.x+=dx*p*wb;b.z+=dz*p*wb}}}
 const m=G.allies;for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){const a=m[i],b=m[j],dx=b.x-a.x,dz=b.z-a.z,q=a.r+b.r,d=hyp(dx,dz)||.01;if(d<q){const p=(q-d)/d*.3;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}}

function stepShots(dt){
 for(const s of G.shots){s.life-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;if(s.life<=0||hyp(s.x,s.z)>AR+6){if(s.splash&&!s.foe)blast(s.x,s.z,s.splash,s.dmg,0,s.hero);s.dead=1;continue}
  if(s.k!=='fire'&&s.y<2.2||s.foe){let w=0;for(const b of G.obst)if(hyp(b.x-s.x,b.z-s.z)<b.r*.8){w=1;break}if(w&&s.hero!==1){s.dead=1;ev('spark',s.x,s.z);continue}}
  if(s.foe){const hit=o=>!o.dead&&!s.dead&&hyp(o.x-s.x,o.z-s.z)<o.r+s.r;const h=G.hero;
   if(hit(h)&&!(h.dash>0)){s.dead=1;hurtFriend(h,s.dmg,s)}for(const a of G.allies)if(hit(a)){s.dead=1;hurtFriend(a,s.dmg,s)}for(const a of G.civs)if(a.st!=='hide'&&hit(a)){s.dead=1;hurtFriend(a,s.dmg,s)}for(const o of G.objs)if(o.k==='reactor'&&hit(o)){s.dead=1;hurtFriend(o,s.dmg,s)}continue}
  for(const f of[G.foes,G.objs])for(const e of f){if(!e.foe||e.dead||s.dead||(s.hit&&s.hit.has(e)))continue;
   if(hyp(e.x-s.x,e.z-s.z)<e.r+s.r+.15){if(s.splash){s.dead=1;blast(s.x,s.z,s.splash,s.dmg,0,s.hero);break}
    const l=hyp(s.vx,s.vz);hurtFoe(e,s.dmg,{hero:s.hero,kb:s.kb||2,dx:s.vx/l,dz:s.vz/l});ev('spark',s.x,s.z,{c:s.c});if(s.pierce){s.pierce--;(s.hit=s.hit||new Set()).add(e)}else{s.dead=1;break}}}}
 G.shots=G.shots.filter(s=>!s.dead)}
function stepTele(dt){for(const q of G.tele){q.t+=dt;if(q.own&&q.own.dead){q.dead=1;continue}if(q.t<q.dur)continue;q.dead=1;
  if(q.good){blast(q.x,q.z,q.r,q.dmg,0,1);continue}
  if(q.s==='c'){ev('boom',q.x,q.z,{r:q.r,foe:1});friendsIn(q.x,q.z,q.r-.4,o=>hurtFriend(o,q.dmg,{air:q.sky||(q.own&&q.own.boss),slow:q.slow}))}
  else if(q.dmg){if(q.beam)G.bolts.push({x1:q.x,z1:q.z,y1:1.5,x2:q.x+Math.sin(q.a)*q.len,z2:q.z+Math.cos(q.a)*q.len,y2:1.5,t:.35,c:q.own.k==='witch'?'#8fe0ff':'#b8ff4a',w:9});ev('beam',q.x,q.z);
   const c=o=>{const dx=o.x-q.x,dz=o.z-q.z,f=dx*Math.sin(q.a)+dz*Math.cos(q.a),s=Math.abs(dx*Math.cos(q.a)-dz*Math.sin(q.a));if(!o.dead&&f>0&&f<q.len&&s<q.w/2+o.r*.4)hurtFriend(o,q.dmg,{air:1})};c(G.hero);G.allies.slice().forEach(c)}}
 G.tele=G.tele.filter(q=>!q.dead)}
function stepPicks(dt){const h=G.hero,mag=7.5;const val=3.4*Math.pow(1.175,G.n-1);
 for(const p of G.picks){p.t+=dt;if(p.t<.6){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=Math.max(.5,p.y+p.vy*dt);p.vy-=26*dt;continue}
  p.y=.7;const dx=h.x-p.x,dz=h.z-p.z,d=hyp(dx,dz);if(d<mag||G.state==='won'){const s=G.state==='won'?60:24;p.x+=dx/(d||1)*Math.min(d,s*dt);p.z+=dz/(d||1)*Math.min(d,s*dt)}
  if(d<1.4&&!h.dead){p.dead=1;if(p.k==='cash')G.cash+=val*1.35;if(p.k==='gem')G.gems++;if(p.k==='core')G.cores++;if(p.k==='hp')h.hp=Math.min(h.max,h.hp+h.max*.1);ev('pick',p.x,p.z,{p:p.k})}
  else if(p.t>40)p.dead=1}
 G.picks=G.picks.filter(p=>!p.dead)}

/* ----- spawning and goals ----- */
function pickKind(mix){let s=0;for(const k in mix)s+=mix[k];let r=rnd(s);for(const k in mix)if((r-=mix[k])<0)return k;return'imp'}
function director(dt){
 const n=G.n,d=G.d,bossy=G.bosses.some(b=>!b.dead);let cap=Math.min(110,30+n*4.6),rate=2+n*.2;
 if(bossy){cap=14+n*1.3;rate*=.5}if(d.type==='beasts'){cap*=.5;rate*=.5}
 cap*=G.md.crowd;rate*=G.md.crowd;
 rate*=1+.45*Math.sin(G.t*.35)+Math.min(.5,G.t/200);
 if(d.type==='beasts'&&G.phase===0&&G.prog+G.foes.length>d.goal+8)return;
 G.spawnT-=dt*rate;if(G.spawnT>0||G.foes.length>=cap)return;
 const c=3+(Math.random()*(3+n*.1)|0);G.spawnT+=c;
 const gates=G.objs.filter(o=>o.k==='portal'&&!o.dead);let x,z,h=G.hero;
 if(gates.length&&Math.random()<.65){const g=pick(gates);x=g.x;z=g.z}
 else{let i=0;do{const a=rnd(TAU);x=h.x+Math.cos(a)*32;z=h.z+Math.sin(a)*32}while(hyp(x,z)>AR-1&&i++<30);if(hyp(x,z)>AR-1){const k=(AR-2)/hyp(x,z);x*=k;z*=k}}
 if(G.sea&&Math.random()<.5){x=clamp(h.x+rnd(-22,22),-44,44);z=shoreZ(x)-7}
 for(let i=0;i<c;i++)spawnFoe(pickKind(d.mix),x+rnd(-4,4),z+rnd(-4,4))}
function objective(dt){
 const d=G.d;
 if(d.type==='kill'&&G.prog>=d.goal)win();
 if(d.type==='survive'||d.type==='defend'){G.prog=G.t;if(G.t>=d.goal)win()}
 if(d.type==='portals'&&G.prog>=d.goal)win();
 if(d.type==='rescue'){for(const o of G.objs)if(!o.dead){if(hyp(o.x-G.hero.x,o.z-G.hero.z)<5&&!(G.hero.veh&&G.hero.veh.d.fly)){o.p+=dt/G.md.cage;o.on=1;if(o.p>=1){o.dead=true;G.prog++;ev('free',o.x,o.z);say(G.prog>=d.goal?'Every cage is open':`Cage open, ${d.goal-G.prog} left`,'good');for(let i=0;i<3;i++)addCiv(o.x+Math.cos(i*2.1),o.z+Math.sin(i*2.1),99+G.prog).st='follow';const a=addAlly('rifle',G.allies.length,o.x+rnd(-1,1),o.z+rnd(-1,1));a.guest=1}}else{o.on=0;o.p=Math.max(0,o.p-dt/16)}}if(G.prog>=d.goal)win()}
 if(d.type==='beasts'){if(G.phase===0&&G.prog>=d.goal){G.phase=1;G.later.push({t:1.5,f:spawnAlpha})}if(G.bosses.length&&G.bosses.every(b=>b.dead))win()}
 if(d.type==='boss'&&G.bosses.length&&G.bosses.every(b=>b.dead))win()}

/* ----- after the battle: pay the player ----- */
function settle(){
 const S=G.S,n=G.n,won=G.state==='won',r={won,n,why:G.why,cash:0,gems:0,cores:G.cores,kills:G.kills,slain:G.slain,lost:G.lost,time:G.t,stars:0,prizes:G.prizes,beast:null,astral:false};
 let cash=Math.round(G.cash*G.md.pay);
 if(won){const h=G.hero;r.checks=[['Level cleared',true],['Finish with half your health',h.hp/h.max>=.5],['Save at least half of the people',G.saved>=G.people/2]];
  r.stars=r.checks.filter(c=>c[1]).length;const old=S.stars[n]||0;const first=n>S.cleared;
  cash+=Math.round(levelPay(n)*(first?1:.4)*G.md.pay);r.gems=G.gems+Math.max(0,r.stars-old)*3+(first?2:0);S.stars[n]=Math.max(old,r.stars);
  if(first)S.cleared=n;if(n===20)S.won=true;
  const b=G.d.beast;r.saved=G.saved;r.people=G.people;r.bonus=Math.round(levelPay(n)*.06*G.saved*G.md.pay);cash+=r.bonus;S.saved+=G.saved;if(G.saved===G.people)r.gems+=2;
  if(b&&S.beasts[b]===undefined){S.beasts[b]=0;S.beast=b;r.beast=b}
  if(G.d.astral&&!S.astral){S.astral=true;r.astral=true}
 }else{cash=Math.round(cash*.7);r.gems=G.gems}
 r.cash=cash;S.cash+=cash;S.gems+=r.gems;S.cores+=G.cores;return r}
const armyCount=S=>Object.values(S.army).reduce((a,b)=>a+b,0);
