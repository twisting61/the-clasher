/* ---------- DATA: everything you can tune lives here ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, hyp=Math.hypot, TAU=Math.PI*2;
const rnd=(a,b)=>b===undefined?Math.random()*(a??1):a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
const AR=56; // battlefield radius

const HEROES={
 rhea:{name:'Rhea',role:'Commander',weapon:'Pulse rifle',hp:210,speed:9.6,atk:'gun',dmg:13,rate:6.5,range:23,
  text:'Fast rifle, long range. Balanced and easy to lead with.',abil:'Airstrike',abilText:'Eight bombs fall on the thickest part of the horde.',cd:16},
 kato:{name:'Kato',role:'Blade master',weapon:'Storm katana',hp:250,speed:11,atk:'blade',dmg:52,rate:2.3,range:6.4,
  text:'Fights up close. Each cut hits every zombie in front of him and heals him a little.',abil:'Whirlwind',abilText:'Spin for 3 seconds, cutting everything around you.',cd:13},
 bastion:{name:'Bastion',role:'Juggernaut',weapon:'Scatter cannon',hp:360,speed:8.2,atk:'scatter',dmg:14,rate:1.9,range:15,
  text:'Slow and very hard to kill. His cannon shreds groups at short range.',abil:'Shield dome',abilText:'For 6 seconds nobody inside the dome takes damage.',cd:20},
 nyra:{name:'Nyra',role:'Storm caller',weapon:'Thunder staff',hp:180,speed:10,atk:'chain',dmg:34,rate:2.6,range:18,
  text:'Fragile. Her lightning jumps from zombie to zombie.',abil:'Thunderstorm',abilText:'Lightning hits 30 times across the battlefield.',cd:17}
};
const GEAR={
 weapon:{name:'Weapon',stat:'damage',step:1.24,cost:260,names:['Standard issue','Tempered','Rail-forged','Dragon steel','Thunder core','Plasma edge','Sunfire','Void-touched','Titan','Starmetal','Seraph','Plaguebane','Earthguard']},
 armor:{name:'Armor',stat:'health',step:1.19,cost:220,names:['Field vest','Steel plate','Composite','Dragon scale','Reactor plate','Aegis','Sunfire mail','Void shell','Titan plate','Starmetal','Seraph guard','Plaguebane','Earthguard']},
 boots:{name:'Boots',stat:'speed and dash',step:1.03,cost:160,names:['Combat boots','Spring steel','Jet assist','Wind runners','Grav boots','Blink steps','Sunfire','Void walkers','Titan stride','Starmetal','Seraph wings','Plaguebane','Earthguard']},
 core:{name:'Power core',stat:'power recharge',step:.95,cost:200,names:['Basic cell','Dual cell','Arc cell','Dragon heart','Fusion cell','Aegis cell','Sun cell','Void cell','Titan cell','Star cell','Seraph cell','Plaguebane','Earthguard']}
};
const GEAR_MAX=12;
const gearCost=(k,t)=>({cash:Math.round(GEAR[k].cost*Math.pow(1.4,t)/10)*10,gems:t>=6?(t-5)*3:0});

const VEHICLES={
 jeep:{name:'Raider jeep',hp:340,speed:15.5,fuel:22,cash:0,gems:0,text:'Quick machine-gun car. Ram small zombies.',atk:'gun',dmg:15,rate:9,range:21,ram:50,r:1.7},
 tank:{name:'Mammoth tank',hp:1000,speed:8.8,fuel:26,cash:1500,gems:5,text:'Thick armor and a cannon that blows up whole groups.',atk:'cannon',dmg:130,rate:1.3,range:25,splash:5,ram:80,r:2.4},
 heli:{name:'Hornet gunship',hp:480,speed:13,fuel:20,cash:4500,gems:25,fly:4.6,text:'Flies above claws and teeth and fires rockets.',atk:'rocket',dmg:62,rate:3.4,range:23,splash:3.4,r:2},
 jet:{name:'Falcon fighter jet',hp:440,speed:24,fuel:17,cash:12000,gems:60,fly:5.6,text:'Never stops moving. Guns in front, bombs underneath.',atk:'gun',dmg:26,rate:12,range:28,bombs:1,r:2},
 mech:{name:'Colossus mech',hp:1700,speed:9.6,fuel:25,cash:26000,gems:110,text:'A walking fortress with piercing lasers and a ground stomp.',atk:'laser',dmg:64,rate:4.5,range:24,stomp:1,ram:60,r:2.4}
};
const vehCost=l=>({cash:Math.round(500*Math.pow(1.45,l)/10)*10,gems:l>=5?(l-4)*2:0});

const UNITS={
 rifle:{name:'Rifleman',slots:1,cost:120,lvl:1,hp:85,dmg:9,rate:3,range:17,speed:9.5,atk:'gun',text:'Cheap, steady fire.'},
 guard:{name:'Shield guard',slots:1,cost:200,lvl:1,hp:260,dmg:20,rate:1.4,range:3.2,speed:9.8,atk:'melee',text:'Holds the front. Zombies go for guards first.'},
 medic:{name:'Medic',slots:1,cost:320,lvl:3,hp:95,dmg:5,rate:2,range:13,speed:10,atk:'gun',heal:9,text:'Heals you and the soldiers nearby.'},
 rocket:{name:'Rocket trooper',slots:2,cost:520,lvl:4,hp:110,dmg:62,rate:.75,range:20,speed:9,atk:'rocket',splash:3.4,text:'Rockets that hit groups.'},
 sniper:{name:'Sniper',slots:2,cost:760,lvl:7,hp:80,dmg:130,rate:.8,range:30,speed:9.3,atk:'snipe',text:'Picks off the biggest zombie in range.'},
 drone:{name:'Attack drone',slots:2,cost:1200,gems:4,lvl:9,hp:120,dmg:13,rate:6,range:18,speed:13,atk:'gun',fly:4,text:'Flies out of reach of claws.'},
 btank:{name:'Battle tank',slots:4,cost:2600,gems:10,lvl:11,hp:900,dmg:120,rate:.9,range:22,speed:8.5,atk:'cannon',splash:4.4,r:1.9,text:'Your own tank crew.'}
};
const unitUp=l=>({cash:Math.round(190*Math.pow(1.42,l)/10)*10,gems:l>=6?(l-5):0});
const UNIT_MAX=12;

const BEASTS={
 wolf:{name:'Ember wolf',from:6,hp:380,dmg:44,rate:2.2,range:3,speed:15,text:'Hunts fast and bites hard.'},
 rhino:{name:'Stone rhino',from:11,hp:1100,dmg:110,rate:.9,range:4,speed:11.5,aoe:4.5,text:'Smashes everything around it.'},
 drake:{name:'Storm drake',from:14,hp:800,dmg:85,rate:1.9,range:14,speed:13,fly:4,aoe:3.6,text:'Flies and breathes blue fire.'}
};
const BEAST_MAX=12, coreCost=l=>4+l*4;

/* one enemy on the field = the leader of a pack; level.pack says how many zombies that is */
const FOES={
 imp:{hp:40,dmg:9,speed:6.4,r:.8,ai:'melee',xp:1,mass:1},
 spitter:{hp:36,dmg:12,speed:5,r:.8,ai:'range',range:15,xp:1,mass:1},
 wing:{hp:44,dmg:12,speed:9.5,r:.8,ai:'melee',fly:2.2,xp:1,mass:1},
 bomber:{hp:34,dmg:34,speed:7.8,r:.9,ai:'bomb',xp:1,mass:1},
 brute:{hp:300,dmg:32,speed:3.9,r:1.6,ai:'brute',xp:4,mass:4},
 shaman:{hp:110,dmg:10,speed:4.6,r:.9,ai:'shaman',range:18,xp:3,mass:2},
 wolf:{hp:150,dmg:15,speed:9,r:1.1,ai:'melee',beast:1,xp:2,mass:1},
 rhino:{hp:620,dmg:38,speed:5,r:2,ai:'charge',beast:1,xp:5,mass:3},
 drake:{hp:420,dmg:18,speed:7,r:1.6,ai:'range',range:16,fly:4,beast:1,xp:5,mass:3},
 ogre:{hp:5200,dmg:40,speed:5,r:3,ai:'boss',xp:20,mass:20},
 witch:{hp:4600,dmg:34,speed:6,r:2.4,ai:'boss',xp:20,mass:20},
 king:{hp:9500,dmg:44,speed:5.6,r:3.6,ai:'boss',xp:50,mass:60}
};
const BIOMES={
 city:{a:'#6c6961',b:'#4d4b45',c:'#7f7869',sky:'#c2c8c4',top:'#647f94',sun:'#fff0d8',amb:'#7f8688',props:['tree','ruin','tree','car','rock'],town:1},
 forest:{a:'#4c5a33',b:'#364526',c:'#6e6440',sky:'#cdd9dc',top:'#4a7fb4',sun:'#fff0cf',amb:'#8a968a',props:['tree','tree','tree','rock']},
 desert:{a:'#94704d',b:'#785338',c:'#a6835e',sky:'#dfd0b6',top:'#6696c0',sun:'#fff0d0',amb:'#a09484',props:['mesa','cactus','rock','ribs']},
 ice:{a:'#8398a6',b:'#647b8c',c:'#9fb0ba',sky:'#a9bfcc',top:'#5b7ea6',sun:'#fff4e2',amb:'#8aa4c4',props:['spire','spire','pine','rock']},
 ash:{a:'#57504f',b:'#403a3c',c:'#6c6262',sky:'#a07f6c',top:'#4d454e',sun:'#ffdcb8',amb:'#7c7068',props:['basalt','basalt','ribs','deadtree'],lava:1},
 hell:{a:'#3d3a36',b:'#2a2826',c:'#4c483e',sky:'#7d8f4a',top:'#1c2418',sun:'#e8f0b0',amb:'#5e6a52',props:['ruin','spike','spike','car'],lava:1,toxic:1}
};
const LEVELS=[
 {name:'First contact',biome:'city',type:'kill',goal:90,mix:{imp:10},pack:20,brief:'The dead are walking through the city. Cut them down and get people out.'},
 {name:'Hold the beach',biome:'coast',type:'survive',goal:75,mix:{imp:10,spitter:3},pack:30,brief:'A navy ship is coming to help. The dead walk out of the sea. Stay alive until it lands.'},
 {name:'Burn the nests',biome:'forest',type:'portals',goal:3,mix:{imp:10,spitter:3,wing:2},pack:45,brief:'Three nests keep making zombies. Destroy them all.'},
 {name:'Save the reactor',biome:'city',type:'defend',goal:90,mix:{imp:10,spitter:2,bomber:3},pack:60,brief:'The reactor powers the shield over the last city. Guard it.'},
 {name:'Gorefang',biome:'works',type:'boss',boss:['ogre'],bossName:'Gorefang the Butcher',tint:'#c8442e',mix:{imp:10,spitter:2},pack:85,brief:'The first giant hides in the factories. Step out of the red marks before he hits.'},
 {name:'Infected wolves',biome:'forest',type:'beasts',goal:40,mix:{wolf:10,imp:3},alpha:'wolf',alphaName:'The infected alpha',pack:130,brief:'The sickness got the wolves too. Beat the pack and its alpha, and one wolf is cured and joins you.',beast:'wolf'},
 {name:'Free the captives',biome:'coast',type:'rescue',goal:4,mix:{imp:10,brute:1.4,spitter:2},pack:170,brief:'Four cages of people on the shore, kept as food. Stand beside a cage to break it open.'},
 {name:'Night raid',biome:'city',type:'survive',goal:95,dark:1,mix:{imp:8,wing:5,bomber:2},pack:210,brief:'No light, no backup. Watch for their eyes.'},
 {name:'Frozen nests',biome:'ice',type:'portals',goal:4,mix:{imp:10,brute:1.2,shaman:.6,spitter:2},pack:190,brief:'Four nests in the snow. Kill the ones in yellow suits first: they heal the rest.'},
 {name:'The frost witch',biome:'ice',type:'boss',boss:['witch'],bossName:'Ysra the Frost Witch',tint:'#6fc4e8',mix:{wing:6,imp:8},pack:250,brief:'She rains ice from the sky. Keep moving.'},
 {name:'Stone stampede',biome:'desert',type:'beasts',goal:44,mix:{rhino:3,wolf:8},alpha:'rhino',alphaName:'Old Ironhide',pack:320,brief:'Sick rhinos charge in a straight line. Dodge sideways.',beast:'rhino'},
 {name:'Last reactor',biome:'ice',type:'defend',goal:110,mix:{imp:10,bomber:4,brute:2,wing:3},pack:360,brief:'If this one falls, the north freezes for good.'},
 {name:'Burning nests',biome:'ash',type:'portals',goal:5,mix:{imp:10,brute:2,shaman:1.5,spitter:3,wolf:2},pack:480,brief:'Five nests on the volcano, each one heavily guarded.'},
 {name:'Dragon ridge',biome:'ash',type:'beasts',goal:50,mix:{drake:3,rhino:1.6,wolf:7},alpha:'drake',alphaName:'Skyrender',pack:900,brief:'Beat the infected sky beasts and take their supernatural power.',beast:'drake',astral:1},
 {name:'The bone colossus',biome:'ash',type:'boss',boss:['ogre'],bossName:'Molgrath the Colossus',tint:'#d9cbb0',size:1.35,mix:{imp:8,brute:1.6,bomber:3},pack:1300,brief:'Bigger, faster and angrier than Gorefang.'},
 {name:'Endless night',biome:'hell',type:'survive',goal:120,dark:1,mix:{imp:8,wing:4,brute:2,bomber:3,shaman:1},pack:1500,brief:'Two minutes in the dark at ground zero, where it all began.'},
 {name:'The last prison',biome:'hell',type:'rescue',goal:6,mix:{imp:9,brute:2,spitter:2.6,wing:3,shaman:.8},pack:1900,brief:'Six cages at ground zero. Get everyone out alive.'},
 {name:'Beast king',biome:'coast',type:'beasts',goal:48,mix:{drake:3,rhino:3,wolf:7},alpha:'rhino',alphaName:'Worldhorn',size:1.3,pack:2300,brief:'The last infected herd, driven down to the sea. A rich hunt for crystal cores.'},
 {name:'Three giants',biome:'hell',type:'boss',boss:['ogre','witch','ogre'],bossName:'The three giants',tint:'#b8328a',mix:{imp:8,wing:3,spitter:3},pack:2700,brief:'They stand together at the king\u2019s door.',hpMul:.6},
 {name:'The Zombie King',biome:'hell',type:'boss',boss:['king'],bossName:'Vorrakh, the Zombie King',tint:'#a8f03a',mix:{imp:8,brute:1.5,wing:3,bomber:2},pack:4000,brief:'Beat him and the earth is free.'}
];
/* two places seen only in the opening film */
/* the factory district */
BIOMES.works={...BIOMES.city,a:'#66625a',b:'#48463f',c:'#77705f',sky:'#c6bfae',top:'#6f7f88',props:['tree','car','rock','ruin'],town:2};
const PAINTS=['#d8dade','#1c1f24','#8c9298','#8a1f1c','#1f3f6a','#c9a227','#3a5a46','#5a3a2c'];
/* the beach: open sea to the north */
BIOMES.coast={a:'#94805d',b:'#7f6b4a',c:'#a5916c',sky:'#cfe0e6',top:'#3a80bc',sun:'#fff2da',amb:'#90a0a0',props:['palm','palm','rock','boat'],sea:1};
/* the calm evening beach behind the title */
BIOMES.sunset={...BIOMES.coast,a:'#b08c62',b:'#94714c',c:'#c09a6c',sky:'#f7b27c',top:'#4f6fae',sun:'#ffc27c',amb:'#a88a90',props:['palm','palm','rock'],dusk:1};
/* where the sand meets the water, for each x */
const shoreZ=x=>-29+3*Math.sin(x*.07)+1.5*Math.sin(x*.17+1),seaY=(x,z)=>{const d=shoreZ(x)-z;return d>0?-Math.min(6,d*.11):0};
BIOMES.peace={town:1,a:'#6f7560',b:'#56604a',c:'#8a846e',sky:'#c9dbe6',top:'#3f78b8',sun:'#fff3d8',amb:'#8a9298',props:['tree','tree','tree']};
BIOMES.fallen={a:'#4c4843',b:'#35322f',c:'#5c554c',sky:'#b0683c',top:'#33202a',sun:'#ffb27a',amb:'#6a5a5a',props:['ruin','ruin','car']};
/* people waiting to be saved: groups and people per group, by level */
const PEOPLE=n=>({groups:n<4?2:n<11?3:4,size:n<8?2:3});
const TYPE_TEXT={kill:'Hunt',survive:'Survive',portals:'Destroy the nests',defend:'Defend',rescue:'Rescue',beasts:'Beast hunt',boss:'Boss fight'};

const PRIZES=[
 {id:'heal',at:5000,name:'Healing light',text:'Heals you and your whole army, and brings back up to 4 fallen soldiers.',cd:24},
 {id:'horn',at:60000,name:'War horn',text:'For 8 seconds you and your army hit 70% harder and run faster.',cd:28},
 {id:'halo',at:300000,name:'Guardian halo',text:'Once in every battle, you get back up when you fall.'},
 {id:'sword',at:1000000,name:'Worldsplitter',text:'The giant sword. One swing wipes out thousands of zombies.',cd:30}
];
const ASTRAL={id:'astral',name:'Astral form',text:'Fly untouchable for 7 seconds while beams of light strike everything near you.',cd:45};

/* Level ups: the player picks one, for good, after every 10 levels cleared.
   gives: dmg +22% damage, rate +16% attack speed, multi extra shots, crit +12% double hits, hp +25% health,
   regen 1.2% health a second, army +22% army power, speed +10%, orbit spinning blades, cdr 14% faster powers, nova fire ring, frost slowing hits */
const LEVEL_UP_EVERY=10;
const LEVELUPS={
 destroyer:{name:'Destroyer',icon:'multi',text:'+66% damage, 2 extra shots with every attack, and a much better chance to hit for double.',gives:{dmg:3,multi:2,crit:2}},
 titan:{name:'Titan',icon:'hp',text:'Almost double health, constant healing, +44% damage and faster feet.',gives:{hp:3,regen:3,dmg:2,speed:2}},
 warlord:{name:'Warlord',icon:'army',text:'Your whole army deals and survives about twice as much. You gain +44% damage.',gives:{army:5,dmg:2,regen:1}},
 storm:{name:'Storm bringer',icon:'nova',text:'4 blades spin around you, fire bursts out every 4 seconds, your hits slow zombies and powers recharge over a third faster.',gives:{orbit:4,nova:3,frost:2,cdr:3,dmg:1}}
};
/* heal: health you regain each second. cage: seconds to open a cage. health, damage: how tough zombies are. crowd: how many come. pay: money earned */
const MODES={
 easy:{name:'Easy',text:'Zombies are half as strong, come in smaller groups, and your hero slowly heals.',health:.5,damage:.32,crowd:.75,pay:1,heal:.01,cage:4},
 hard:{name:'Hard',text:'Full-strength zombies in big hordes. You earn 40% more money.',health:1,damage:1,crowd:1,pay:1.4,heal:0,cage:6.5}
};
const levelUpsDue=s=>Math.floor(s.cleared/LEVEL_UP_EVERY)-Object.values(s.ups).reduce((a,b)=>a+b,0);
const ORDERS={follow:'Follow',charge:'Charge',hold:'Hold'};

const newSave=()=>({v:1,cash:300,gems:5,cores:0,slain:0,saved:0,cleared:0,stars:{},hero:'rhea',vehicle:'jeep',beast:null,
 gear:{weapon:0,armor:0,boots:0,core:0},veh:{jeep:0},army:{rifle:3,guard:1},ulv:{},beasts:{},ups:{},mode:'easy',astral:false,
 armyName:'Earth Guard',color:'#2f8f8a',seen:{},won:false,mute:false,music:true,low:false});
const armyCap=s=>6+Math.min(19,s.cleared);
const armyUsed=s=>Object.entries(s.army).reduce((n,[k,c])=>n+UNITS[k].slots*c,0);
const hasPrize=(s,id)=>s.slain>=PRIZES.find(p=>p.id===id).at;
const levelPay=L=>Math.round(330*Math.pow(1.21,L-1)/10)*10;
