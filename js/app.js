/* ---------- APP: menus, input, sound, saving ---------- */
const $=s=>document.querySelector(s),fmt=n=>Math.round(n).toLocaleString('en-US'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const IC={
 coin:'<circle cx="12" cy="12" r="10"/><path d="M12 6v12M9 9h4.500a2 2 0 0 1 0 4H10a2 2 0 0 0 0 4h5" fill="none" stroke="#7a4a10" stroke-width="2"/>',
 gem:'<path d="M6 3h12l5 7-11 12L1 10z"/><path d="M1 10h22M8.500 10 12 21l3.500-11L12 3z" fill="none" stroke="#1c6a84" stroke-width="1.300"/>',
 core:'<path d="M12 1l7 7-2 11-5 4-5-4L5 8z"/><path d="M12 1v22M5 8l7 4 7-4" fill="none" stroke="#5a2f86" stroke-width="1.300"/>',
 skull:'<path d="M12 2a9 9 0 0 0-9 9c0 3 1.500 5 3 6v4h12v-4c1.500-1 3-3 3-6a9 9 0 0 0-9-9zM8.500 14a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600zm7 0a2.300 2.300 0 1 1 0-4.600 2.300 2.300 0 0 1 0 4.600z"/>',
 map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z"/><path d="M9 3v16M15 5v16" stroke="#2b0f16" stroke-width="1.500"/>',
 hero:'<circle cx="12" cy="7" r="5"/><path d="M2 22c0-6 4-9 10-9s10 3 10 9z"/>',
 gear:'<path d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z"/>',
 vehicle:'<path d="M2 14h20l-2 6H4zM6 9h9l2 4H5zM14 10h8v1.800h-8z"/>',
 jet:'<path d="M12 1l2.500 8L23 15v2l-8.500-2-.5 5 3 2v1H7v-1l3-2-.5-5L1 17v-2l8.500-6z"/>',
 army:'<circle cx="6" cy="8" r="3.200"/><circle cx="18" cy="8" r="3.200"/><circle cx="12" cy="6" r="4"/><path d="M0 20c0-5 2-7 6-7M24 20c0-5-2-7-6-7M5 22c0-7 3-10 7-10s7 3 7 10z"/>',
 beast:'<circle cx="5" cy="10" r="2.800"/><circle cx="10" cy="5" r="2.800"/><circle cx="16" cy="5.500" r="2.800"/><circle cx="20" cy="11" r="2.800"/><path d="M12 11c4 0 7 5 6 8s-4 2-6 2-5 1-6-2 2-8 6-8z"/>',
 prize:'<path d="M6 2h12v3h4c0 5-2 7-5 7.500-1 2-2.500 3-4 3.300V19h4v3H7v-3h4v-3.200c-1.500-.3-3-1.300-4-3.300C4 12 2 10 2 5h4z"/>',
 star:'<path d="M12 1l3.300 7.200 7.700.9-5.700 5.300 1.500 7.800L12 18.300l-6.800 3.900 1.500-7.800L1 9.100l7.700-.9z"/>',
 heal:'<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
 horn:'<path d="M2 9c6 0 12-3 17-7v18c-5-4-11-7-17-7zM5 14l4 1 1 7H6zM21 8a4 4 0 0 1 0 6z"/>',
 halo:'<path d="M12 2c6 0 10 1.800 10 4.500S18 11 12 11 2 9.200 2 6.500 6 2 12 2zm0 2.500c-4 0-7 .9-7 2s3 2 7 2 7-.9 7-2-3-2-7-2z" fill-rule="evenodd"/><path d="M12 13l3 9H9z"/>',
 sword:'<path d="M22 2l-3 9-9 7-4-4 7-9zM4 13l7 7-2 2-2.500-2.500L3 23l-2-2 3.500-3.500L2 15z"/>',
 astral:'<path d="M12 0l2.500 7L20 4l-3 5.500 7 2.500-7 2.500L20 20l-5.500-3L12 24l-2.500-7L4 20l3-5.500L0 12l7-2.500L4 4l5.500 3z"/>',
 rhea:'<path d="M11 1h2v7h-2zM5 5h2v6H5zM17 5h2v6h-2zM12 11l5 6-5 6-5-6zM3 16l3 3-3 3-2-3zM21 16l2 3-2 3-3-3z"/>',
 kato:'<path d="M12 2a10 10 0 0 1 10 10h-4a6 6 0 0 0-6-6zM12 22A10 10 0 0 1 2 12h4a6 6 0 0 0 6 6zM8 14l8-8 2 2-8 8z"/>',
 bastion:'<path d="M2 18a10 10 0 0 1 20 0h-3a7 7 0 0 0-14 0zM8 18a4 4 0 0 1 8 0zM1 20h22v2H1z"/>',
 nyra:'<path d="M14 0L4 14h7l-2 10L20 9h-7z"/>',
 dash:'<path d="M12 3l9 9-9 9v-5l4-4-4-4zM3 3l9 9-9 9v-5l4-4-4-4z"/>',
 follow:'<path d="M12 2l6 7h-4v5h-4V9H6zM4 17h4v5H4zM10 17h4v5h-4zM16 17h4v5h-4z"/>',
 charge:'<path d="M2 9h10V4l10 8-10 8v-5H2z"/>',hold:'<path d="M4 2h16v3h-2v5l3 4v2h-8v7h-2v-7H3v-2l3-4V5H4z"/>',
 pause:'<path d="M5 3h5v18H5zM14 3h5v18h-5z"/>',cog:'<path d="M10 1h4l.6 3 2.400 1 2.700-1.700 2.800 2.800L20.800 9l1 2.300 3 .7v0l-3 1.700-1 2.300 1.700 2.900-2.800 2.800-2.700-1.700-2.400 1L14 23h-4l-.6-3-2.400-1-2.700 1.700-2.800-2.800L3.200 15l-1-2.300L0 12l2.200-1.300 1-2.300L1.500 6l2.800-2.800L7 5l2.400-1zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
 check:'<path d="M9 20L1 12l3-3 5 5L20 3l3 3z"/>',lock:'<path d="M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10zm3 0h6V7a3 3 0 0 0-6 0z"/>',
 dmg:'<path d="M22 2l-3 9-9 7-4-4 7-9zM4 13l7 7-2 2-2.500-2.500L3 23l-2-2 3.500-3.500L2 15z"/>',rate:'<path d="M3 4l8 8-8 8zM12 4l8 8-8 8z"/>',multi:'<path d="M12 1l3 6h-2v15h-2V7H9zM3 7l5 3-1.500 1L11 21l-2 1L4.800 12 3 13zM21 7l-5 3 1.500 1L13 21l2 1 4.200-10 1.800 1z"/>',crit:'<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" fill-rule="evenodd"/>',
 hp:'<path d="M12 22C4 16 1 12 1 7.500A6 6 0 0 1 12 5a6 6 0 0 1 11 2.500C23 12 20 16 12 22z"/>',regen:'<path d="M12 3a9 9 0 0 1 9 9h-3a6 6 0 1 0-2 4.500l2 2A9 9 0 1 1 12 3zM16 8h8l-4 6z"/>',speed:'<path d="M2 6h12v3H2zM0 11h16v3H0zM4 16h10v3H4zM15 4l9 8.500-9 8.500z"/>',orbit:'<path d="M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 1a11 11 0 0 1 11 11h-3a8 8 0 0 0-8-8zM12 23A11 11 0 0 1 1 12h3a8 8 0 0 0 8 8z"/>',cdr:'<path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 3a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-1 2h3v5l4 2-1 3-6-3z" fill-rule="evenodd"/>',nova:'<path d="M13 1c1 5 7 7 7 13a8 8 0 0 1-16 0c0-4 2-5 3-8 2 1 3 3 3 4 2-2 3-5 3-9z"/>',frost:'<path d="M11 1h2v22h-2zM1 11h22v2H1zM4 5.500L5.500 4 20 18.500 18.500 20zM18.500 4L20 5.500 5.500 20 4 18.500z"/>',loot:'<path d="M3 9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v2H3zM3 13h7v3h4v-3h7v8H3z"/>'
};
const ic=(k,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||''}</svg>`;
IC.army=IC.army;
const KEY='clasher-save-v1';
const APP={mode:'title',tab:'map',S:null,sel:1,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,paused:false};
function fix(s){const n=newSave();if(!s||s.v!==1||typeof s!=='object')return n;const o={...n,...s};for(const k of['gear','veh','army','ulv','beasts','stars','seen'])o[k]={...(k==='army'?{}:n[k]),...(s[k]||{})};
 for(const k of['cash','gems','cores','slain','cleared'])o[k]=Math.max(0,+o[k]||0);if(!HEROES[o.hero])o.hero='rhea';if(!VEHICLES[o.vehicle]||o.veh[o.vehicle]===undefined)o.vehicle='jeep';for(const k in o.army)if(!UNITS[k])delete o.army[k];if(!/^#[0-9a-f]{6}$/i.test(o.color))o.color=n.color;if(o.beast&&!BEASTS[o.beast])o.beast=null;o.cleared=Math.min(20,o.cleared|0);return o}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(APP.S))}catch(e){}}

/* ----- sound: everything is synthesised ----- */
let AC=null,master,noiseB,last={},beat=0,nextB=0;
function audio(){if(AC)return AC.resume&&AC.resume().catch(()=>{});try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();master=AC.createGain();master.gain.value=.5;master.connect(cp);cp.connect(AC.destination);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f0,f1,d,v,type='square',at=0){const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
function hiss(f0,f1,d,v,q=.8,at=0,type='lowpass'){const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const SFX={shot:[.07,()=>{hiss(3800,700,.07,.1);tone(420,150,.06,.05)}],cannon:[.1,()=>{hiss(1500,120,.25,.34);tone(150,42,.24,.32,'sine')}],laser:[.07,()=>tone(1300,240,.13,.07,'sawtooth')],zap:[.08,()=>{hiss(6200,1500,.13,.13,4,0,'bandpass');tone(900,170,.1,.05,'sawtooth')}],snipe:[.2,()=>{hiss(5000,400,.18,.12)}],slash:[.09,()=>hiss(900,4600,.13,.15,1.500,0,'bandpass')],
 die:[.05,()=>{hiss(1300,180,.13,.12);tone(rnd(180,280),60,.13,.06,'sawtooth')}],boom:[.07,()=>{hiss(1000,70,.38,.32);tone(110,34,.32,.3,'sine')}],bigboom:[.3,()=>{hiss(1200,45,1.100,.55);tone(90,24,.9,.5,'sine')}],hurt:[.14,()=>tone(170,80,.14,.16,'sawtooth')],fall:[.1,()=>tone(330,110,.34,.1,'triangle')],coin:[.045,()=>tone(rnd(950,1250),1700,.07,.03,'triangle')],gem:[.06,()=>{tone(1300,1320,.1,.07,'triangle');tone(1950,1960,.2,.06,'triangle',.07)}],
 dash:[.1,()=>hiss(500,3200,.18,.18,1,0,'bandpass')],heal:[.2,()=>[523,659,784,1046].forEach((f,i)=>tone(f,f,.42,.09,'triangle',i*.07))],horn:[.3,()=>{for(const f of[147,220,294])tone(f,f*1.02,1.100,.13,'sawtooth')}],sword:[.3,()=>{hiss(300,5200,.6,.4,1,0,'bandpass');for(const f of[196,294,392])tone(f,f*2,.8,.1,'sawtooth')}],roar:[.5,()=>{tone(130,38,1.200,.36,'sawtooth');hiss(700,120,1.200,.32,2)}],vehicle:[.2,()=>{tone(60,190,.5,.2,'sawtooth');hiss(400,1700,.4,.16)}],
 level:[.2,()=>[392,523,659,784].forEach((f,i)=>tone(f,f,.24,.1,'square',i*.06))],win:[.5,()=>[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.7,.12,'triangle',i*.13))],lose:[.5,()=>[330,294,247,165].forEach((f,i)=>tone(f,f*.98,.7,.13,'sawtooth',i*.2))],buy:[.05,()=>{tone(620,900,.09,.1,'triangle');tone(1240,1250,.16,.08,'triangle',.07)}],click:[.03,()=>tone(420,330,.05,.06,'triangle')],no:[.1,()=>tone(170,140,.14,.1)]};
function sfx(k){if(!AC||APP.S.mute||AC.state!=='running')return;const s=SFX[k],t=AC.currentTime;if(t-(last[k]||-9)<s[0])return;last[k]=t;s[1]()}
function music(){if(!AC||AC.state!=='running'||APP.S.mute||!APP.S.music||document.hidden)return;const t=AC.currentTime;if(nextB<t-.3)nextB=t+.05;
 while(nextB<t+.12){const at=nextB-t,b=beat%16,bar=(beat/16|0)%8,fight=APP.mode==='battle'&&!APP.paused&&G&&!G.choose,boss=fight&&G.bosses.some(q=>!q.dead);const root=[73.4,73.4,87.3,65.4,73.4,73.4,98,77.8][bar];
  if(fight){if(b%8===0||(boss&&b%4===0)||b===6)tone(120,36,.18,.3,'sine',at);if(b%8===4){hiss(2600,500,.14,.12,.8,at)}if(b%2===0)hiss(8000,6000,.03,.03,1,at,'highpass');if([0,3,6,8,11,14].includes(b))tone(root,root,.17,.1,'sawtooth',at);if(b===0){tone(root*2,root*2,1.300,.03,'sawtooth',at);tone(root*3,root*3,1.300,.026,'sawtooth',at)}if(boss&&b%4===2)tone(root*4,root*3.8,.1,.035,'square',at)}
  else{if(b===0){tone(root,root,2.200,.09,'triangle',at);tone(root*2,root*2,2.200,.04,'triangle',at);tone(root*3,root*3,2.200,.03,'sine',at)}if(b===0||b===10)tone(80,34,.3,.13,'sine',at);if([2,6,9,13].includes(b))tone(root*[4,4.8,6,4.8][[2,6,9,13].indexOf(b)],root*4,.5,.022,'triangle',at)}
  beat++;nextB+=fight?(boss?.108:.122):.19}}

/* ----- messages on screen ----- */
let banT=0;function banner(t,k){const b=$('#ban');b.textContent=t;b.className='on '+(k||'small')+(k==='good'||k==='bad'?' small':'');banT=k==='boss'||k==='win'?2.600:1.900}
let toastT=0;function prizeToast(p){$('#toast').innerHTML=`${ic(p.id)}<div><b class="n">Prize won: ${p.name}</b>${p.text}</div>`;$('#toast').classList.remove('hide');toastT=6;sfx('win')}
const flashHurt=()=>{const h=$('#hurt');h.style.transition='none';h.style.opacity=.55;requestAnimationFrame(()=>requestAnimationFrame(()=>{h.style.transition='opacity .4s';h.style.opacity=0}))};

/* ----- camp screens ----- */
const TABS=[['map','Levels'],['hero','Hero'],['gear','Gear'],['vehicle','Vehicles'],['army','Army'],['beast','Beasts'],['prize','Prizes']];
const price=(c,l)=>`${l?`<span>${l}</span>`:''}<span>${ic('coin')}${fmt(c.cash)}${c.gems?` ${ic('gem')}${c.gems}`:''}</span>`;
const can=c=>APP.S.cash>=c.cash&&APP.S.gems>=(c.gems||0);
const pips=(n,m)=>`<div class="pips" role="img" aria-label="${n} of ${m}">${[...Array(m)].map((_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</div>`;
const btn=(act,c,l,off,cl='')=>`<button class="buy ${cl}" data-a="${act}" ${off||!can(c)?'disabled':''}>${price(c,l)}</button>`;
const recTier=n=>Math.min(12,Math.round((n-1)*.62));
const COLORS=['#2f8f8a','#3f6fc4','#b8433a','#c98a2a','#7a4fb0','#5a8a3a','#d8d2c4','#3a3a46'];
function badge(t){const S=APP.S;if(t==='gear')return Object.keys(GEAR).some(k=>S.gear[k]<GEAR_MAX&&can(gearCost(k,S.gear[k])));if(t==='vehicle')return Object.keys(VEHICLES).some(k=>S.veh[k]===undefined&&can(VEHICLES[k]));if(t==='army')return Object.keys(UNITS).some(k=>UNITS[k].lvl<=S.cleared+1&&can({cash:UNITS[k].cost,gems:UNITS[k].gems})&&armyUsed(S)+UNITS[k].slots<=armyCap(S));if(t==='beast')return S.beast&&Object.entries(S.beasts).some(([k,l])=>l<BEAST_MAX&&S.cores>=coreCost(l))}
function hub(keep){
 const S=APP.S,t=APP.tab,b=$('#body'),y=keep?b.scrollTop:0;save();
 $('#aname').textContent=S.armyName;$('#money').innerHTML=`<span class="cg">${ic('coin')}${fmt(S.cash)}</span><span class="cd">${ic('gem')}${fmt(S.gems)}</span><span class="cc">${ic('core')}${fmt(S.cores)}</span>`;
 $('#tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" data-tab="${k}" aria-selected="${k===t}">${ic(k)}${n}${badge(k)?'<i></i>':''}</button>`).join('');
 const d=LEVELS[APP.sel-1];$('#fight').textContent=`Fight level ${APP.sel}`;
 let h='',nm='';
 if(t==='map'){const mx=Math.min(20,S.cleared+1),rt=recTier(APP.sel),low=S.gear.weapon<rt||S.gear.armor<rt-1;
  h=`<div class="map">${LEVELS.map((l,i)=>{const n=i+1,st=S.stars[n]||0;return`<button data-lv="${n}" aria-pressed="${n===APP.sel}" aria-label="Level ${n}, ${l.name}" ${n>mx?'disabled':''} style="--b:${{city:'#9a6a5c',forest:'#5f8240',desert:'#c57f45',ice:'#6f9fc0',ash:'#6a4a50',hell:'#b0302a'}[l.biome]}">${l.boss?`<span>${ic('skull')}</span>`:n}<small>${[1,2,3].map(k=>ic('star',k<=st?'f':'')).join('')}</small></button>`}).join('')}</div>
  <h3>Level ${APP.sel}: ${d.name}</h3><p>${d.brief}</p><div class="foes">${[...(d.boss||[]),...(d.alpha?[d.alpha]:[]),...Object.keys(d.mix)].filter((k,i,a)=>a.indexOf(k)===i).map(k=>`<img src="${THUMB[k]}" alt="${k}">`).join('')}</div>
  <dl class="facts"><div><dt>Mission</dt><dd>${goalText(d)}</dd></div><div><dt>Demons per pack</dt><dd>${fmt(d.pack)}</dd></div><div><dt>Reward</dt><dd>${fmt(levelPay(APP.sel))} money${d.beast&&S.beasts[d.beast]===undefined?', '+BEASTS[d.beast].name:''}</dd></div><div><dt>Suggested weapon</dt><dd style="color:${low?'#ffb09a':'#9fe8dc'}">Level ${rt}, yours is ${S.gear.weapon}</dd></div></dl>`;
  nm=S.won?'<h2>The earth is free</h2><p>Go back to any level to win more stars.</p>':`<h2>${d.name}</h2>`}
 if(t==='hero'){h=`<h3>Choose your hero</h3><p>Change whenever you like. Gear works for all of them.</p>`+Object.entries(HEROES).map(([k,o])=>`<button class="card ${S.hero===k?'on':''}" data-a="hero:${k}"><img src="${THUMB[k]}" alt=""><span><b class="n">${o.name}, ${o.role}</b><small>${o.text}</small><small><b>${o.abil}:</b> ${o.abilText}</small></span><span>${S.hero===k?ic('check'):''}</span></button>`).join('');const o=HEROES[S.hero];nm=`<h2>${o.name}</h2><p>${o.role}, armed with the ${o.weapon.toLowerCase()}</p>`}
 if(t==='gear'){h='<h3>Gear</h3><p>Upgrade after every battle. Demons get about 20% tougher each level.</p>'+Object.entries(GEAR).map(([k,o])=>{const l=S.gear[k],c=gearCost(k,l),ik={weapon:'sword',armor:'gear',boots:'dash',core:'nyra'}[k];return`<div class="card"><span style="display:grid;place-items:center;width:76px;height:76px;background:var(--ox3);border-radius:4px;color:${TIER[Math.min(6,l/2|0)]}">${ic(ik).replace('class="i','style="width:42px;height:42px" class="i')}</span><span><b class="n">${o.name}: ${o.names[l]}</b>${pips(l,GEAR_MAX)}<small>${k==='weapon'?`Damage ×${Math.pow(o.step,l).toFixed(1)}`:k==='armor'?`Health ${fmt(HEROES[S.hero].hp*Math.pow(o.step,l))}`:k==='boots'?`Speed +${Math.round((Math.pow(o.step,l)-1)*100)}%, faster dash`:`Powers recharge ${Math.round((1-Math.pow(o.step,l))*100)}% faster`}</small></span>${l<GEAR_MAX?btn('gear:'+k,c,'Upgrade'):'<b class="n">Max</b>'}</div>`}).join('');nm=`<h2>${GEAR.weapon.names[S.gear.weapon]}</h2><p>Weapon level ${S.gear.weapon}, armor level ${S.gear.armor}</p>`}
 if(t==='vehicle'){h='<h3>Vehicles</h3><p>Take one into battle. It charges as you fight; when it is ready, call it in and drive.</p>'+Object.entries(VEHICLES).map(([k,o])=>{const l=S.veh[k],own=l!==undefined;return`<div class="card ${S.vehicle===k?'on':''}"><img src="${THUMB[k]}" alt=""><span><b class="n">${o.name}</b><small>${o.text}</small>${own?pips(l,UNIT_MAX):''}</span><span class="act">${!own?btn('vbuy:'+k,o,'Buy'):`${S.vehicle===k?'<button class="buy t" disabled>In use</button>':`<button class="buy t" data-a="vuse:${k}">Use</button>`}${l<UNIT_MAX?btn('vup:'+k,vehCost(l),'Upgrade'):''}`}</span></div>`}).join('');const o=VEHICLES[S.vehicle];nm=`<h2>${o.name}</h2><p>${o.text}</p>`}
 if(t==='army'){const u=armyUsed(S),c=armyCap(S);h=`<h3>Build your army</h3><p>${u} of ${c} places filled. Each level you clear adds one. Fallen soldiers come back after the battle.</p><div class="slots"><i style="width:${u/c*100}%"></i></div>
  <label for="an">Army name<input type="text" id="an" maxlength="22" value="${esc(S.armyName)}"></label><div class="sw" role="group" aria-label="Uniform color">${COLORS.map((q,i)=>`<button data-a="col:${q}" aria-pressed="${q===S.color}" aria-label="Uniform color ${i+1}" style="background:${q}"></button>`).join('')}</div>`+
  Object.entries(UNITS).map(([k,o])=>{const n=S.army[k]||0,l=S.ulv[k]||0,lock=o.lvl>S.cleared+1;return`<div class="card ${lock?'lock':''}"><img src="${THUMB[k]}" alt=""><span><b class="n">${n?n+' × ':''}${o.name}</b><small>${lock?`Unlocks at level ${o.lvl}`:o.text+` Takes ${o.slots} place${o.slots>1?'s':''}.`}</small>${lock?'':pips(l,UNIT_MAX)}</span><span class="act">${lock?ic('lock'):`<span class="row">${btn('ubuy:'+k,{cash:o.cost,gems:o.gems},'Add',u+o.slots>c)}${n?`<button class="buy t" data-a="usell:${k}" aria-label="Dismiss one ${o.name} for half price">−</button>`:''}</span>${l<UNIT_MAX?btn('uup:'+k,unitUp(l),'Train all',!n):''}`}</span></div>`}).join('');nm=`<h2>${esc(S.armyName)}</h2><p>${armyCount(S)} fighters ready</p>`}
 if(t==='beast'){h='<h3>Beast companions</h3><p>Win a beast level and that beast joins you. Hunt more beasts for crystal cores to make it stronger.</p>'+Object.entries(BEASTS).map(([k,o])=>{const l=S.beasts[k],own=l!==undefined;return`<div class="card ${S.beast===k?'on':''} ${own?'':'lock'}"><img src="${THUMB['b_'+k]}" alt=""><span><b class="n">${o.name}</b><small>${own?o.text:`Win level ${o.from}, ${LEVELS[o.from-1].name}`}</small>${own?pips(l,BEAST_MAX):''}</span><span class="act">${!own?ic('lock'):`${S.beast===k?'<button class="buy t" disabled>With you</button>':`<button class="buy t" data-a="buse:${k}">Take</button>`}${l<BEAST_MAX?`<button class="buy" data-a="bup:${k}" ${S.cores<coreCost(l)?'disabled':''}><span>Feed</span><span>${ic('core')}${coreCost(l)}</span></button>`:''}`}</span></div>`}).join('');nm=S.beast?`<h2>${BEASTS[S.beast].name}</h2><p>${BEASTS[S.beast].text}</p>`:'<h2>No beast yet</h2><p>The ember wolf waits at level 6.</p>'}
 if(t==='prize'){h=`<h3>${fmt(S.slain)} demons slain</h3><p>Each demon you see leads a whole pack, so the count climbs quickly. Prizes are yours for good.</p>`+PRIZES.map(p=>{const w=hasPrize(S,p.id);return`<div class="card ${w?'on':''}"><span style="display:grid;place-items:center;width:76px;height:76px;background:var(--ox3);border-radius:4px;color:${w?'var(--gold)':'#a0686c'}">${ic(p.id).replace('class="i','style="width:42px;height:42px" class="i')}</span><span style="grid-column:2/4"><b class="n">${p.name}</b><small>${p.text}</small><small><b>${w?'Won':`Slay ${fmt(p.at)}`}</b></small>${w?'':`<div class="slots" style="margin:5px 0 0;height:9px"><i style="width:${S.slain/p.at*100}%"></i></div>`}</span></div>`}).join('')+`<div class="card ${S.astral?'on':''}"><span style="display:grid;place-items:center;width:76px;height:76px;background:var(--ox3);border-radius:4px;color:${S.astral?'var(--gold)':'#a0686c'}">${ic('astral').replace('class="i','style="width:42px;height:42px" class="i')}</span><span style="grid-column:2/4"><b class="n">${ASTRAL.name}</b><small>${ASTRAL.text}</small><small><b>${S.astral?'Won':'Supernatural power: win level 14'}</b></small></span></div>`;nm=`<h2>${fmt(S.slain)}</h2><p>demons slain</p>`}
 b.innerHTML=h;b.scrollTop=y;$('#name').innerHTML=nm;
 const an=$('#an');if(an)an.oninput=()=>{S.armyName=an.value||'Earth Guard';$('#aname').textContent=S.armyName;$('#name h2').textContent=S.armyName;save()}}
const goalText=d=>({kill:`Slay ${fmt(d.goal*d.pack)} demons`,survive:`Stay alive for ${d.goal} seconds`,portals:`Destroy ${d.goal} demon gates`,defend:`Guard the reactor for ${d.goal} seconds`,rescue:`Open ${d.goal} cages`,beasts:`Beat ${d.goal} beasts, then the alpha`,boss:`Defeat ${d.bossName}`})[d.type];
function act(a){const S=APP.S,[k,v]=a.split(':');const pay=c=>{if(!can(c))return sfx('no'),false;S.cash-=c.cash;S.gems-=c.gems||0;sfx('buy');return true};
 if(k==='hero'){S.hero=v;sfx('click')}if(k==='gear'&&S.gear[v]<GEAR_MAX&&pay(gearCost(v,S.gear[v])))S.gear[v]++;
 if(k==='vbuy'&&S.veh[v]===undefined&&pay(VEHICLES[v])){S.veh[v]=0;S.vehicle=v}if(k==='vuse'){S.vehicle=v;sfx('click')}if(k==='vup'&&pay(vehCost(S.veh[v])))S.veh[v]++;
 if(k==='ubuy'&&armyUsed(S)+UNITS[v].slots<=armyCap(S)&&pay({cash:UNITS[v].cost,gems:UNITS[v].gems}))S.army[v]=(S.army[v]||0)+1;
 if(k==='usell'&&S.army[v]){S.army[v]--;if(!S.army[v])delete S.army[v];S.cash+=UNITS[v].cost/2|0;sfx('click')}if(k==='uup'&&pay(unitUp(S.ulv[v]||0)))S.ulv[v]=(S.ulv[v]||0)+1;
 if(k==='buse'){S.beast=v;sfx('click')}if(k==='bup'&&S.cores>=coreCost(S.beasts[v])){S.cores-=coreCost(S.beasts[v]);S.beasts[v]++;sfx('buy')}
 if(k==='col'){S.color=v;sfx('click')}hub(true)}
function goHub(tab){APP.mode='hub';APP.paused=false;if(tab)APP.tab=tab;APP.sel=Math.min(20,APP.S.cleared+1);G=null;camp.on=0;$('#title').classList.add('hide');$('#hud').classList.add('hide');$('#hub').classList.remove('hide');closeModal();hub()}

/* ----- windows over the game ----- */
function modal(h,cl=''){$('#modal').innerHTML=`<div class="box ${cl}">${h}</div>`;$('#modal').classList.remove('hide');const b=$('#modal button');if(b&&!b.dataset.b)b.focus({preventScroll:true})}
const closeModal=()=>$('#modal').classList.add('hide');
function fight(){const S=APP.S;audio();startLevel(S,APP.sel);APP.mode='battle';APP.paused=false;$('#title').classList.add('hide');texts=[];fxRings=[];worldKey='';camX=G.hero.x;camZ=G.hero.z;$('#hub').classList.add('hide');$('#hud').classList.remove('hide');buildBar();banner(`Level ${G.n}: ${G.d.name}`,'win');tip(9);closeModal();if(document.activeElement)document.activeElement.blur()}
let tipT=0;function tip(t){const n=G.n,touch=document.body.classList.contains('touch');const T={1:touch?'Drag on the left side to move. Your hero aims and shoots alone. Tap the arrows to dash.':'Move with W A S D or the arrow keys. Your hero aims alone; hold the mouse button to aim yourself. Space dashes.',2:'When the vehicle button lights up, call it in. Healing drops restore health.',3:'Demons pour out of the gates. The arrows at the edge show where they are.',4:'Demons go for the reactor. Set your army to Hold beside it.',5:'Leave the red marks before they fill up.'}[n]||goalText(G.d)+'.';$('#tip').textContent=T;$('#tip').classList.remove('hide');tipT=t}
function pauseGame(){if(APP.mode!=='battle'||G.choose||G.state!=='play')return;APP.paused=true;modal(`<h2>Paused</h2><p>${goalText(G.d)}</p><div class="btns"><button class="go" data-m="resume">Resume</button><button class="go alt" data-m="retreat">Retreat to camp</button><button class="go alt" data-m="sound">Sound: ${APP.S.mute?'off':'on'}</button></div>`)}
function settings(){const S=APP.S;modal(`<h2>Settings</h2><div class="btns"><button class="go alt" data-m="sound">Sound: ${S.mute?'off':'on'}</button><button class="go alt" data-m="music">Music: ${S.music?'on':'off'}</button><button class="go alt" data-m="low">Graphics: ${S.low?'fast':'full'}</button></div><p style="margin-top:18px">Your progress is saved in this browser. To play on another device, copy this code there.</p><textarea id="code" rows="3" aria-label="Save code">${btoa(unescape(encodeURIComponent(JSON.stringify(S))))}</textarea><p id="cmsg" style="min-height:1.4em"></p><div class="btns" style="margin-top:0"><button class="go alt" data-m="copy">Copy code</button><button class="go alt" data-m="loadcode">Load pasted code</button><button class="go alt" data-m="reset">Start over</button><button class="go" data-m="close">Done</button></div>`)}
let boonAt=0;function boonBox(){boonAt=performance.now();if(document.activeElement)document.activeElement.blur();modal(`<h2>Level up</h2><p>Pick one. It lasts until the end of this battle.</p><div class="boons">${G.choose.map((k,i)=>`<button data-b="${k}">${ic(k)}<b class="n">${BOONS[k].name}</b><small>${BOONS[k].text}${G.boons[k]?` (you have ${G.boons[k]})`:''}</small></button>`).join('')}</div>`,'w')}
function results(){const r=settle(),S=APP.S;save();sfx(r.won?'win':'lose');APP.mode='results';$('#hud').classList.add('hide');
 modal(`<h2>${r.won?r.n===20?'The earth is free':'Victory':'Defeated'}</h2><p>${r.won?r.n===20?`${esc(S.armyName)} defeated the Demon King. You slew ${fmt(S.slain)} demons along the way.`:`${LEVELS[r.n-1].name} is won.`:`${r.why}. You keep most of the money you found, so upgrade and try again.`}</p>
 ${r.won?`<div class="stars">${[1,2,3].map(k=>ic('star',k<=r.stars?'f':'')).join('')}</div><ul class="res">${r.checks.map(c=>`<li class="${c[1]?'f':''}">${ic('check')}${c[0]}</li>`).join('')}</ul>`:''}
 <div class="money"><span class="cg">${ic('coin')}+${fmt(r.cash)}</span><span class="cd">${ic('gem')}+${r.gems}</span>${r.cores?`<span class="cc">${ic('core')}+${r.cores}</span>`:''}</div><p>${fmt(r.slain)} demons slain in ${Math.floor(r.time/60)}:${String(Math.floor(r.time%60)).padStart(2,'0')}, ${r.lost} soldier${r.lost===1?'':'s'} fallen</p>
 ${r.beast?`<div class="new"><img src="${THUMB['b_'+r.beast]}" alt=""><div><b class="n">New companion: ${BEASTS[r.beast].name}</b><br>${BEASTS[r.beast].text} Feed it crystal cores in the camp.</div></div>`:''}${r.astral?`<div class="new">${ic('astral')}<div><b class="n">Supernatural power: ${ASTRAL.name}</b><br>${ASTRAL.text}</div></div>`:''}${r.prizes.map(id=>PRIZES.find(p=>p.id===id)).map(p=>`<div class="new">${ic(p.id)}<div><b class="n">Prize won: ${p.name}</b><br>${p.text}</div></div>`).join('')}
 <div class="btns"><button class="go" data-m="upgrade">Upgrade your team</button>${r.won?'':'<button class="go alt" data-m="again">Try again</button>'}</div>`)}

/* ----- battle bar ----- */
let slots=[];
function buildBar(){const S=APP.S;slots=[['dash','Space','dash'],['abil','1',S.hero]];if(hasPrize(S,'heal'))slots.push(['heal','2','heal']);if(hasPrize(S,'horn'))slots.push(['horn','3','horn']);if(hasPrize(S,'sword'))slots.push(['sword','4','sword']);if(S.astral)slots.push(['astral','5','astral']);slots.push(['veh','V',['jet','heli'].includes(S.vehicle)?'jet':'vehicle'],['order','Q','follow']);
 $('#bar').innerHTML=slots.map(([k,key,i])=>`<button class="ab" data-p="${k}" aria-label="${k==='abil'?HEROES[S.hero].abil:{dash:'Dash',veh:'Vehicle',order:'Army order',heal:'Healing light',horn:'War horn',sword:'Worldsplitter',astral:'Astral form'}[k]}">${ic(i)}<s></s><em></em><kbd>${key}</kbd></button>`).join('');APP.owned=slots.length}
function press(k){if(APP.mode!=='battle'||APP.paused||G.choose)return;if(k==='dash')dash();else if(k==='veh')toggleVehicle();else if(k==='order'){cycleOrder();banner('Army: '+ORDERS[G.order])}else usePower(k)}
function hud(dt){const h=G.hero,S=G.S,q=(s,p,t)=>{const e=$(s);e.firstElementChild.style.width=clamp(p,0,1)*100+'%';if(t!==undefined)e.lastElementChild.textContent=t};
 q('#hp',h.hp/h.max,`${fmt(h.hp)} / ${fmt(h.max)}`);const v=h.veh;q('#vh',v?v.fuel/v.max2:h.vehCharge,v?`${v.d.name}, ${Math.ceil(v.fuel)}s`:h.vehCharge>=1?'Vehicle ready':'Vehicle charging');q('#xp',G.xp/G.need);
 $('#arm').textContent=`${G.allies.length} fighter${G.allies.length===1?'':'s'}, ${ORDERS[G.order].toLowerCase()}`;
 const d=G.d,bs=G.bosses.filter(b=>!b.dead);let t,p,bossy=false;if(bs.length){bossy=true;t=bs.length>1?bs.map(b=>b.name.replace('General ','')).join(', '):bs[0].name;p=bs.reduce((a,b)=>a+b.hp/b.max,0)/bs.length}
 else{const left=Math.max(0,Math.ceil(d.goal-G.prog));p=d.goal?G.prog/d.goal:0;t={kill:()=>`${fmt(left*d.pack)} demons left`,survive:()=>`Survive: ${left}s`,defend:()=>`Guard the reactor: ${left}s`,portals:()=>`${left} gate${left===1?'':'s'} left`,rescue:()=>`${left} cage${left===1?'':'s'} left`,beasts:()=>left?`${left} beasts left`:'The alpha is coming',boss:()=>`${d.bossName} is near`}[d.type]()}
 $('#goal h2').textContent=t;const gb=$('#goal .hb');gb.className='hb'+(bossy?' boss':'');gb.firstElementChild.style.width=clamp(p,0,1)*100+'%';
 $('#lm').innerHTML=`<span class="cg">${ic('coin')}${fmt(G.cash)}</span><span class="cd">${ic('gem')}${G.gems}</span>${G.cores?`<span class="cc">${ic('core')}${G.cores}</span>`:''}`;$('#kl').innerHTML=`${ic('skull')} <b>${fmt(S.slain)}</b> slain`;
 const own=4+['heal','horn','sword'].filter(k=>hasPrize(S,k)).length+(S.astral?1:0);if(own!==slots.length)buildBar();
 document.querySelectorAll('#bar .ab').forEach((e,i)=>{const k=slots[i][0];let c=0,m=1;if(k==='dash'){c=Math.max(0,h.dashCd);m=2.2}else if(k==='veh'){c=v?0:(1-h.vehCharge)*48;m=48}else if(k!=='order'){c=Math.max(0,G.cds[k]);m=cdMax(k)}e.classList.toggle('rdy',c<=0);e.children[1].style.height=clamp(c/m,0,1)*100+'%';e.children[2].textContent=c>0&&k!=='dash'?Math.ceil(c):'';if(k==='order'&&e.dataset.o!==G.order){e.dataset.o=G.order;e.firstElementChild.outerHTML=ic(G.order)}});
 if(banT>0&&(banT-=dt)<=0)$('#ban').classList.remove('on');if(tipT>0&&(tipT-=dt)<=0)$('#tip').classList.add('hide')}

/* ----- input ----- */
const keys={};let mouse=null;
function bindInput(){
 const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'},P={Space:'dash',Digit1:'abil',KeyE:'abil',Digit2:'heal',Digit3:'horn',Digit4:'sword',Digit5:'astral',KeyV:'veh',KeyF:'veh',KeyQ:'order'};
 addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(APP.mode==='battle'){if(G.choose&&/^Digit[123]$/.test(e.code)&&!e.repeat){choose(G.choose[e.code[5]-1]);e.preventDefault();return}if(K[e.code]){keys[K[e.code]]=1;if(!APP.paused&&!G.choose)e.preventDefault()}if(P[e.code]&&!APP.paused&&!G.choose){e.preventDefault();if(!e.repeat)press(P[e.code])}if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){if(APP.paused){APP.paused=false;closeModal()}else pauseGame()}}});
 addEventListener('keyup',e=>{if(K[e.code])keys[K[e.code]]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;mouse=null});document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
 const cv=$('#cv');cv.addEventListener('pointerdown',e=>{audio();if(APP.mode!=='battle')return;if(e.pointerType==='mouse'){mouse={x:e.clientX,y:e.clientY}}else{document.body.classList.add('touch');if(!APP.stick){APP.stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}}}});
 addEventListener('pointermove',e=>{if(APP.stick&&e.pointerId===APP.stick.id){APP.stick.x=e.clientX;APP.stick.y=e.clientY}if(mouse&&e.pointerType==='mouse')mouse={x:e.clientX,y:e.clientY}});
 const up=e=>{if(APP.stick&&e.pointerId===APP.stick.id)APP.stick=null;if(e.pointerType==='mouse')mouse=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>{if(APP.mode==='battle')e.preventDefault()});
 if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
 $('#bar').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-p]');if(b){e.preventDefault();audio();press(b.dataset.p)}});
 $('#pause').onclick=pauseGame;$('#gearbtn').onclick=()=>{audio();settings()};$('#fight').onclick=fight;
 $('#tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){audio();APP.tab=b.dataset.tab;sfx('click');hub()}};
 $('#body').onclick=e=>{const l=e.target.closest('[data-lv]'),a=e.target.closest('[data-a]');audio();if(l&&!l.disabled){APP.sel=+l.dataset.lv;sfx('click');hub(true)}else if(a&&!a.disabled)act(a.dataset.a)};
 $('#modal').onclick=e=>{const b=e.target.closest('[data-b]'),m=e.target.closest('[data-m]');if(b)choose(b.dataset.b);if(!m)return;const k=m.dataset.m,S=APP.S,re=()=>APP.mode==='battle'?pauseGame():settings();sfx('click');
  if(k==='resume'){APP.paused=false;closeModal()}if(k==='retreat'){S.cash+=Math.round(G.cash*.5);S.gems+=G.gems;S.cores+=G.cores;goHub('map')}if(k==='sound'){S.mute=!S.mute;save();re()}if(k==='music'){S.music=!S.music;save();re()}if(k==='low'){S.low=!S.low;W=0;save();re()}if(k==='close')closeModal();
  if(k==='upgrade')goHub('gear');if(k==='again'){fight()}
  if(k==='copy'){const c=$('#code');c.select();navigator.clipboard.writeText(c.value).then(()=>$('#cmsg').textContent='Copied.').catch(()=>$('#cmsg').textContent='Copying is blocked here. The code is selected, so copy it by hand.')}
  if(k==='loadcode'){try{const o=JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim()))));if(o.v!==1)throw 0;APP.S=fix(o);save();goHub('map')}catch(_){$('#cmsg').textContent='That code does not work. Paste the whole code and try again.'}}
  if(k==='reset'){if(m.dataset.sure){APP.S=newSave();save();goHub('map')}else{m.dataset.sure=1;m.textContent='Erase everything?'}}};
 $('#start').onclick=()=>{audio();goHub('map')}}
function choose(k){if(!G||!G.choose||!G.choose.includes(k)||performance.now()-boonAt<350)return;takeBoon(k);closeModal();sfx('buy')}
const plane=new THREE.Plane(new V3(0,1,0),-1),rayc=new THREE.Raycaster(),hitP=new V3();
function readInput(){const i=G.inp;let x=(keys.r?1:0)-(keys.l?1:0),z=(keys.d?1:0)-(keys.u?1:0);const s=APP.stick;if(s){const dx=s.x-s.x0,dz=s.y-s.y0,l=hyp(dx,dz);if(l>8){const m=Math.min(1,l/48);x=dx/l*m;z=dz/l*m}}i.x=x;i.z=z;i.aim=null;if(mouse){rayc.setFromCamera({x:mouse.x/W*2-1,y:1-mouse.y/H*2},cam);if(rayc.ray.intersectPlane(plane,hitP))i.aim={x:hitP.x,z:hitP.z}}}

/* ----- main loop ----- */
let ov,ovx,prev=0,acc=0,slow=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000||.016);prev=now;tick(dt)}
function tick(dt){
 size();uT.value+=dt;music();if(toastT>0&&(toastT-=dt)<=0)$('#toast').classList.add('hide');
 if(APP.mode==='battle'||APP.mode==='results'){const run=APP.mode==='battle'&&!APP.paused&&!G.choose;
  if(run){readInput();if(APP.bot)APP.bot();acc=Math.min(acc+dt*(G.state==='play'?1:.55),.06);while(acc>=1/60){acc-=1/60;step(1/60);if(G.choose)break}if(G.choose){boonBox()}hud(dt);if(G.done)results()}
  drawBattle(run?dt:0);drawOverlay(run?dt:0)}
 else{drawCamp(dt,APP.mode==='title');ovx.clearRect(0,0,ov.width,ov.height)}
 /* drop to lighter drawing if the device struggles */
 if(dt>.034)slow++;else slow=Math.max(0,slow-2);if(slow>150&&!APP.S.low){APP.S.low=true;W=0;slow=0}}
function boot(d){
 APP.S=fix(load()||(d&&d.save));ov=$('#ov');ovx=ov.getContext('2d');$('#gearbtn').innerHTML=ic('cog');$('#pause').innerHTML=ic('pause');
 try{initRender($('#cv'),APP.S.low)}catch(e){$('#title p').textContent='This game needs 3D graphics (WebGL), and this browser has them turned off. Try another browser or device.';$('#start').classList.add('hide');return}
 makeThumbs();bindInput();$('#start').textContent=APP.S.cleared?`Continue at level ${Math.min(20,APP.S.cleared+1)}`:'Start the war';requestAnimationFrame(frame)}
{const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({save:APP.S}));
 if(hot&&hot.ready)hot.ready(boot);else boot((hot&&hot.data)||{})}
