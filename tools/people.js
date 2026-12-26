/* The human body: head and face, hands, clothes and army gear. Living or dead, everybody starts here. */
const K=require('./sculpt.js');const{Sculpt,TORSO,hardMesh,lathe,join,fbm,noise,cl}=K;
const PI=Math.PI,both=f=>{f(1);f(-1)};
const STEEL='#8b9096',BONE='#cbb998',KHAKI='#6d6248',TEAM='#4c5742',EYE='#dfe6b0';
const soft={cloth:1,camo:1,dirty:1};
/* cloth hangs in folds, tighter at the waist, knees and elbows */
const folds=(k=1)=>(x,y,z,m)=>soft[m]?k*((Math.abs(noise(x*5+3,y*11,z*5))-.22)*.0125+noise(x*3.2,y*5,z*3.2)*.006):m==='dead'?fbm(x*13,y*13,z*13,2)*.009:0;

/* a head with a real face. c: height of the middle of the head, z: how far forward */
function face(o){
 const s=new Sculpt(),{c,z,b}=o,f=o.f?1:0,Z=o.dead?1:0,sk=o.skin,m=o.m||(Z?'dead':'human'),S=(x,y,q)=>[x,c+y,z+q],O=(e={})=>({c:sk,m,b,k:.02,...e});
 const hr=o.hair,H=e=>({c:hr,m:'hair',b,k:.018,...e});
 if(hr){if(o.long){s.ell(S(0,.045,-.022),[.089,.088,.108],H());s.ell(S(0,-.03,-.075),[.086,.12,.052],H({k:.04}));s.cap(S(0,-.08,-.085),S(0,-.24,-.1),.07,.036,H({k:.05,flat:.5}));both(q=>s.cap(S(q*.07,.03,.01),S(q*.074,-.12,-.03),.026,.02,H({k:.03})))}
  else if(o.pony){s.ell(S(0,.04,-.02),[.084,.084,.103],H());s.ell(S(0,.035,-.125),[.034,.036,.036],H({k:.03}))}
  else{s.ell(S(0,.046,-.02),[.084,.084,.102],H());s.ell(S(0,-.02,-.07),[.07,.07,.04],H({k:.03}))}
  s.ell(S(0,-.035,.085),[.074,.098,.078],{sub:1,k:.012,b});if(Z)s.ell(S(.05,.1,.01),[.05,.05,.06],{sub:1,k:.02,b})}
 s.ell(S(0,.03,-.014),[.076,.082,.097],O({k:.01}));s.ell(S(0,-.02,.018),[.064,.088,.078],O());
 both(q=>{s.cap(S(q*.058,-.04,.0),S(q*(.032-f*.004),-.094,.052),.02,.017,O({k:.03}));s.ell(S(q*.043,-.016,.066),[.024,.017,.02],O({k:.022}))});
 s.ell(S(0,-.1,.066),[f?.021:.026,.018,.02],O({k:.022}));
 if(Z)both(q=>s.ell(S(q*.05,-.05,.062),[.02,.026,.022],{sub:1,k:.02,b}));
 both(q=>{s.cap(S(q*.012,.033,.087),S(q*.05,.03,.068),f?.008:.011,.008,O({k:.016}));s.ell(S(q*.031,.008,.1),[.021,.0135,.017],{sub:1,k:.014,b});
  s.ell(S(q*.03,.008,.074),[.0165,.0145,.0145],{c:Z?'#3a2420':sk,m,b,k:.004});
  s.chain([S(q*.014,.009,.087),S(q*.03,.0178,.0915),S(q*.047,.009,.078)],.0058,.0048,O({k:.006}));s.chain([S(q*.014,.004,.087),S(q*.03,-.004,.088),S(q*.046,.004,.078)],.0042,.004,O({k:.006}));
  if(!Z)s.chain([S(q*.013,.035,.096),S(q*.032,.042,.09),S(q*.053,.034,.072)],.0048,.003,{c:o.brow||'#1d140f',m:'hair',b,k:.003});
  s.ell(S(q*.077,-.002,-.004),[.0085,.029,.019],O({k:.006}),[0,q*.35,0]);s.ell(S(q*.086,.001,.0),[.006,.016,.009],{sub:1,k:.005,b})});
 s.cap(S(0,.02,.09),S(0,-.02,.111),.0085,.0115,O({k:.014}));both(q=>s.ell(S(q*.0115,-.025,.099),[.0095,.008,.01],O({k:.008})));if(Z)s.ell(S(0,-.024,.112),[.011,.01,.01],{sub:1,k:.005,c:'#2a1010',b});
 if(Z){s.ell(S(.004,-.068,.09),[.03,.026,.03],{sub:1,k:.009,c:'#260a08',m:'dead',b});for(const x of[-.021,-.011,0,.01,.02]){s.cap(S(x,-.05,.089-Math.abs(x)*.4),S(x,-.062,.091-Math.abs(x)*.4),.0052,.004,{c:'#a89468',m:'bone',b,k:.002});s.cap(S(x*.9,-.093,.08-Math.abs(x)*.4),S(x*.9,-.081,.083-Math.abs(x)*.4),.005,.0036,{c:'#a08c60',m:'bone',b,k:.002})}s.ell(S(.047,-.045,.05),[.02,.03,.024],{c:'#5a1d18',m:'dead',b,k:.004})}
 else{const lip=o.lip||(f?'#8d4038':'#7a4438');s.chain([S(-.022,-.059,.078),S(-.008,-.0545,.088),S(0,-.056,.09),S(.008,-.0545,.088),S(.022,-.059,.078)],.0048,.0048,{c:lip,m,b,k:.006});s.chain([S(-.018,-.0635,.079),S(0,-.0675,.088),S(.018,-.0635,.079)],.0062,.0062,{c:lip,m,b,k:.005})}
 if(o.beard)s.disp=0;if(o.beard){both(q=>s.cap(S(q*.055,-.05,.01),S(q*.026,-.098,.058),.021,.02,{c:hr,m:'hair',b,k:.012}));s.ell(S(0,-.102,.064),[.03,.022,.024],{c:hr,m:'hair',b,k:.012});s.cap(S(-.018,-.046,.09),S(.018,-.046,.09),.0062,.0062,{c:hr,m:'hair',b,k:.004})}
 s.cap(S(0,-.07,-.02),S(0,-.19,-.03),.054-f*.008,.058-f*.006,O({k:.03}));both(q=>s.cap(S(q*.056,-.06,-.02),S(q*.016,-.18,.03),.013,.011,O({k:.03})));if(!f&&!Z)s.ell(S(0,-.135,.03),[.011,.013,.012],O({k:.015}));
 s.disp=(x,y,q,mm)=>mm==='hair'?(Math.abs(noise(x*95,y*14,q*60))-.2)*.0045:Z&&mm==='dead'?fbm(x*26,y*26,q*26,2)*.006:0;
 /* eyeballs */
 const E=[],r=.0152,sph=(a,d,n=4)=>lathe([...Array(n+1)].map((_,i)=>{const t=a+(d-a)*i/n;return[Math.max(0,Math.sin(t)*r),Math.cos(t)*r]}).reverse(),10),iris=o.iris||'#4a2f1c';for(const q of[1,-1]){const p=S(q*.03,.008-(o.drop||0),.0765),rt=[PI/2-(Z?.12:0),0,-q*.06];E.push([sph(.46,1.9),{p,r:rt,c:Z?'#c9c6a4':'#d9d2c8',m:'eye',b,g:Z?.16:0}]);E.push([sph(.2,.46,1),{p,r:rt,c:Z?'#a9b08c':iris,m:'eye',b,g:Z?.22:0}]);E.push([sph(0,.2,1),{p,r:rt,s:[1,1.004,1],c:Z?'#6e7460':'#060505',m:'eye',b}])}
 s.eyes=E;s.drop=o.drop||0;return s}
/* palm, thumb and four fingers, following the forearm */
function hand(s,J,E,q,b,o){const d=[0,1,2].map(i=>E[i]-J[i]),l=Math.hypot(...d),u=d.map(v=>v/l),sd=[u[1]*0+u[2],0,-u[0]],sl=Math.hypot(...sd)||1,w=sd.map(v=>v/sl),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],P=(a,e,f)=>[0,1,2].map(i=>E[i]+u[i]*a+w[i]*e+n[i]*f),O=k=>({c:o.c,m:o.m,b,k});
 s.cap(P(-.01,0,0),P(.03,0,0),.027,.03,{...O(.02),flat:1});s.cap(P(.05,-.02,0),P(.05,.02,0),.017,.017,O(.018));const cu=o.curl??.5;for(let i=0;i<4;i++){const e=(i-1.5)*.0165,g=1-Math.abs(i-1.3)*.1;s.cap(P(.062,e,0),P(.062+.034*g*(1-cu*.35),e*1.08,-.02*cu),.0098,.009,O(.007));s.cap(P(.062+.034*g*(1-cu*.35),e*1.08,-.02*cu),P(.062+.05*g*(1-cu*.8),e*1.1,-.046*cu),.009,.0072,O(.005))}s.cap(P(.012,q*-.024,-.006),P(.046,q*-.044,-.02),.0125,.0098,O(.012));s.cap(P(.046,q*-.044,-.02),P(.07,q*-.04,-.032),.0098,.008,O(.006))}
/* the body and the head are carved at different sharpness, then joined */
function dress(s,hd){const cut=s.mesh.bind(s);s.headS=hd;s.mesh=(cell,tris)=>{const hi=K.hi,B=cut(cell*(hi?.62:1),Math.round(tris*(hi?2.5:.74)));if(!hd)return B;const f=hd.mesh(hi?.0062:.0145,Math.round(hi?Math.max(2300,tris*.55):Math.min(560,tris*.3)));return hi?join(B,f,hardMesh(hd.eyes,{ao:false})):join(B,f)};return s}

/* ---------- civilians and the dead ---------- */
function folk(o={}){
 const s=new Sculpt();s.drop=.045;const z=o.z?1:0,w=o.w||1,sk=o.skin||(z?'#8b8c78':'#b08468'),sm=z?'dead':'human',cm=z?'dirty':'cloth',top=o.top||'#5a6b7c',bot=o.bot||'#2f3440',shoe=o.shoe||'#1f1b19',f=o.f?1:0,hu=z*(o.hunch??1),H={type:'head',A:[0,1.62-hu*.03,hu*.12]},B={type:'torso',P:[.95,1.45]};
 const sw=w*(f?.87:1),hz=hu*.13,T=(e={})=>({c:top,m:cm,b:B,k:.05,...e});
 both(q=>{const b={type:'leg',off:q>0?0:PI,A:[q*.095*w,.98,0],J:[q*.112*w,.53,.03+z*.03],E:[q*.118*w,.1,-.02],r:.09},bare=o.skirt||(z&&q<0&&!o.boots),P={c:o.skirt?sk:bot,m:o.skirt?sm:cm,b};
  s.cap([q*.09*w,.95,-.005],[q*.11*w,.56,.022+z*.03],(.1+f*.006)*w,.068*w,{...P,k:.05});s.ell([q*.088*w,.9,-.045],[.075*w,.09,.06*w],{...P,k:.05});s.cap([q*.11*w,.54,.028+z*.03],[q*.117*w,.13,-.022],.06*w,(bare?.036:.054)*w,{c:bare?sk:bot,m:bare?sm:cm,b,k:.02});s.ell([q*.114*w,.4,-.032],[.048*w,.1,.05*w],{c:bare?sk:bot,m:bare?sm:cm,b,k:.04});if(!bare)s.ell([q*.118*w,.13,.0],[.06*w,.035,.07],{c:bot,m:cm,b,k:.02});
  if(bare&&!o.skirt)s.cap([q*.112*w,.56,.03],[q*.115*w,.35,.0],.071*w,.073*w,{c:bot,m:cm,b,k:.01});
  if(z&&q<0&&!o.boots){s.cap([q*.12*w,.06,-.02],[q*.125*w,.032,.09],.036,.028,{c:sk,m:sm,b,k:.02});for(let i=0;i<4;i++)s.cap([q*(.105+i*.013)*w,.028,.1],[q*(.103+i*.014)*w,.018,.135-i*.007],.0125,.009,{c:sk,m:sm,b,k:.006})}
  else{s.ell([q*.12*w,.062,-.035],[.043*w,.05,.05],{c:shoe,m:'leather',b,k:.02});s.cap([q*.121*w,.05,-.02],[q*.128*w,.038,.105],.042*w,.036*w,{c:shoe,m:'leather',b,k:.025});s.box([q*.125*w,.011,.035],[.047*w,.011,.125],.009,{c:'#171513',m:'leather',b,k:.003});if(o.boots)s.cap([q*.118*w,.27,-.018],[q*.118*w,.1,-.02],.063*w,.056*w,{c:shoe,m:'leather',b,k:.01})}});
 s.ell([0,.985,-.005],[(.15+f*.012)*w,.12,.115*w],{c:bot,m:cm,k:.05,b:B});s.cap([0,1.05,0],[0,1.28,hz*.5],(.138-f*.02)*w,.15*sw,T({flat:.78}));s.ell([0,1.365,hz*.75],[.178*sw,.15,.112*w],T());if(f)both(q=>s.ell([q*.066,1.335,hz*.75+.088],[.06,.056,.052],T({k:.05})));else both(q=>s.ell([q*.075*w,1.4,hz*.75+.075],[.075*w,.055,.04],T({k:.05})));
 both(q=>s.cap([q*.04,1.565,hz-.02],[q*.175*sw,1.478,hz-.01],.042,.056*w,T({k:.05})));if(o.hem!==false)s.ell([0,1.03,0],[.163*w,.09,.128*w],T({k:.02}));s.cap([-.045,1.55,hz+.03],[.045,1.55,hz+.03],.02,.02,T({k:.02}));s.ell([0,1.545,hz+.075],[.034,.04,.04],{sub:1,k:.012,b:B});
 if(o.vest){s.box([0,1.3,hz*.6],[.172*sw,.2,.128*w],.06,{c:o.vest,m:cm,k:.01,b:B});for(const y of[1.2,1.33])s.box([0,y,hz*.6],[.176*sw,.015,.132*w],.013,{c:z?'#8d8f86':'#c6cabf',m:cm,k:.003,b:B})}
 if(o.tie)s.cap([0,1.52,hz+.055],[0,1.14,hz*.5+.128],.011,.024,{c:o.tie,m:cm,k:.004,b:B});if(o.coat){s.ell([0,1.0,-.01],[.18*w,.2,.14*w],T({c:o.coat,k:.02}));}if(o.bag)s.box([0,1.28,-.19],[.12,.17,.07],.05,{c:o.bag,m:'cloth',k:.01,b:B});
 if(!z&&!o.vest&&!f)for(let i=0;i<5;i++)s.ell([0,1.5-i*.085,hz*.6+.135-Math.abs(i-1.5)*.006],[.006,.006,.004],{c:'#6a665c',m:'leather',k:.001,b:B});
 both(q=>{const A=[q*.2*sw,1.465,hz-.01],J=z?[q*.255*sw,1.29+q*.04,hz+.2]:[q*.265*sw,1.2,-.025],E=z?[q*.2*sw,1.23+q*.08,hz+.44]:[q*.262*sw,.965,.07],b={type:'swing',off:q>0?PI:0,A,J,E,r:.065},sh=o.short??(z&&q>0);
  s.ell(A,[.068*w,.066*w,.07*w],{c:top,m:cm,b,k:.045});s.cap(A,J,.058*w,.046*w,{c:top,m:cm,b,k:.035});s.cap(J,E,(sh?.041:.047)*w,(sh?.027:.036)*w,{c:sh?sk:top,m:sh?sm:cm,b,k:.02});if(sh)s.ell([0,1,2].map(i=>J[i]*.7+E[i]*.3),[.043*w,.046*w,.043*w],{c:sk,m:sm,b,k:.03});hand(s,J,E,q,b,{c:sk,m:sm,curl:z?.75:.45});if(z&&q<0)s.ell([J[0]-.01,J[1]+.025,J[2]+.1],[.034,.022,.05],{c:'#5a1d18',m:'dead',b,k:.006})});
 if(z&&!o.whole){s.ell([.1*w,1.24,hz*.6+.095],[.05,.075,.045],{sub:1,k:.012,c:'#3a0f0d',m:'dead',b:B});s.ell([.085*w,1.24,hz*.6+.05],[.055,.075,.05],{c:'#5a1d18',m:'dead',b:B,k:.01});for(let i=0;i<3;i++)s.chain([[.05*w,1.285-i*.042,hz*.6+.1],[.1*w,1.28-i*.042,hz*.6+.092],[.13*w,1.295-i*.042,hz*.6+.05]],.0085,.007,{c:'#a89a78',m:'bone',b:B,k:.004})}
 s.disp=folds(o.fold??1);const hd=o.head===false?null:face({c:1.782-hu*.05,z:.01+hu*.17,b:H,dead:z,f,skin:sk,hair:o.bald?0:o.hair||'#2a1c14',long:f&&!o.pony,pony:o.pony,beard:o.beard,brow:o.brow,iris:o.iris,drop:.045,...(o.face||{})});
 return dress(s,hd)}
/* ---------- soldiers ---------- */
function man(o={}){
 const s=new Sculpt();s.drop=.05;const w=o.w||1,cl0=o.cloth||TEAM,cm=o.camo===0?'cloth':'camo',ct=o.camo===0?0:.85,vest=o.vest||KHAKI,vm=o.vm||'cloth',boot=o.boot||'#3b3024',t=o.t??0,C=(e={})=>({c:cl0,m:cm,t:ct,k:.05,...e}),G=(e={})=>({c:vest,m:vm,t,k:.008,...e});
 both(q=>{const b={type:'leg',off:q>0?0:PI,A:[q*.1,.99,0],J:[q*.115,.54,.03],E:[q*.12,.1,-.02],r:.09},x=q*w;
  s.cap([x*.098,.96,0],[x*.115,.56,.028],.104*w,.076*w,C({b}));s.ell([x*.095,.9,-.045],[.078*w,.09,.062*w],C({b}));s.cap([x*.115,.55,.028],[x*.12,.24,-.02],.073*w,.063*w,C({b,k:.03}));s.ell([x*.12,.27,-.005],[.068*w,.045,.075*w],C({b,k:.03}));
  s.cap([x*.12,.25,-.022],[x*.12,.1,-.022],.055*w,.05*w,{c:boot,m:'leather',b,k:.01});s.ell([x*.12,.065,-.035],[.047*w,.055,.052],{c:boot,m:'leather',b,k:.02});s.cap([x*.121,.056,-.01],[x*.13,.044,.115],.046*w,.04*w,{c:boot,m:'leather',b,k:.025});s.box([x*.126,.013,.04],[.052*w,.014,.135],.01,{c:'#1c1916',m:'leather',b,k:.003});for(let i=0;i<4;i++)s.cap([x*.12-.02,.12+i*.032,.03-i*.003],[x*.12+.02,.125+i*.032,.03-i*.003],.0055,.0055,{c:'#1c1813',m:'leather',b,k:.002});
  s.box([x*.118,.575,.098],[.05*w,.062,.024],.024,{c:'#4d4634',m:'leather',b,k:.008});s.cap([x*.118-.05*w,.59,.05],[x*.118-.05*w,.59,-.04],.01,.01,{c:'#3a3426',m:'cloth',b,k:.004});s.box([x*.192,.77,.0],[.028,.085,.062],.018,C({b,k:.012}));s.box([x*.216,.82,.0],[.006,.02,.064],.005,C({b,k:.003}));
  if(q<0){s.box([x*.205,.84,.03],[.03,.075,.045],.014,{c:'#2b2a26',m:'leather',b,k:.006});s.cap([x*.215,.93,.03],[x*.215,.95,.0],.016,.02,{c:'#17181a',m:'steel',b,k:.005})}
  if(o.greave)s.box([x*.122,.35,.045],[.055*w,.13,.04],.034,{c:vest,m:'armor',t:o.t??.5,b,k:.01})});
 s.ell([0,.995,-.005],[.158*w,.12,.12*w],C({k:.06}));s.cap([0,1.04,0],[0,1.36,.005],.135*w,.158*w,C({k:.06,flat:.8}));s.ell([0,1.39,0],[.2*w,.155,.128*w],C());both(q=>s.cap([q*.045,1.58,-.02],[q*.19*w,1.495,-.01],.046,.066*w,C()));s.cap([-.045,1.565,.03],[.045,1.565,.03],.024,.024,C({k:.02}));
 s.box([0,1.325,.012],[.182*w,.185,.142*w],.05,G({k:.012}));s.box([0,1.36,.152*w],[.13*w,.135,.022],.016,G());s.box([0,1.36,-.13*w],[.135*w,.15,.022],.016,G());both(q=>{s.cap([q*.105*w,1.49,.125],[q*.1*w,1.565,.0],.024,.024,G({flatx:1}));s.cap([q*.1*w,1.565,0],[q*.105*w,1.49,-.12],.024,.024,G())});
 if(!o.plain){for(let i=0;i<4;i++)s.box([0,1.45-i*.043,.172*w],[.122*w,.0065,.006],.004,{c:'#4f4733',m:vm,k:.002});for(const x of[-.082,0,.082])  {s.box([x*w,1.225,.178*w],[.035,.062,.024],.011,G({c:'#5f5640',k:.004}));s.box([x*w,1.268,.196*w],[.033,.022,.008],.005,G({c:'#544b37',k:.002}))}both(q=>s.box([q*.172*w,1.2,.045],[.024,.062,.05],.014,G({c:'#5f5640',k:.005})));s.box([.125*w,1.43,.16],[.024,.05,.018],.008,{c:'#26272a',m:'leather',k:.004});s.cap([.135*w,1.47,.16],[.15*w,1.63,.12],.0045,.003,{c:'#17181a',m:'leather',k:.002});
  s.box([0,1.35,-.19*w],[.125*w,.16,.055],.035,G({c:'#5a5340',k:.01}));s.box([0,1.31,-.25*w],[.085*w,.08,.022],.018,G({c:'#4f4936',k:.006}));both(q=>s.cap([q*.075,1.2,-.245*w],[q*.075,1.49,-.215*w],.008,.008,{c:'#3a3527',m:'cloth',k:.003}));
  s.box([0,1.012,0],[.165*w,.024,.126*w],.018,{c:'#4a4230',m:'cloth',k:.004});s.box([0,1.012,.128*w],[.026,.02,.008],.005,{c:'#1d1e20',m:'leather',k:.002});both(q=>s.box([q*.1*w,.985,-.13*w],[.045,.05,.03],.02,G({c:'#5f5640',k:.006})))}
 if(!o.noarms){const pose=o.pose||'rifle';both(q=>{let A=[q*.228*w,1.5,-.005],J,E,b;
  if(pose==='rifle'){b={type:'held'};J=q>0?[.285*w,1.24,.17]:[-.305*w,1.225,.02];E=q>0?[.03,1.205,.46]:[-.105,1.165,.22]}
  else if(pose==='launcher'){b={type:'held'};J=q>0?[.32*w,1.3,.18]:[-.35*w,1.29,.04];E=q>0?[.075,1.4,.37]:[-.2,1.45,.16]}
  else{J=[q*.3*w,1.23,-.03];E=[q*.3*w,.985,.08];b={type:o.swing&&q<0?'swing':'arm',off:q>0?PI:0,A,J,E,r:.07,...(o.armo||{})}}
  s.ell(A,[.075*w,.072*w,.077*w],C({b,k:.045}));s.cap(A,J,.069*w,.053*w,C({b,k:.045}));s.cap(J,E,.053*w,.036*w,C({b,k:.03}));s.ell(J,[.05*w,.05*w,.05*w],{c:'#4d4634',m:'leather',b,k:.012});
  const u=[0,1,2].map(i=>A[i]*.55+J[i]*.45);s.box([u[0]+q*.055*w,u[1]+.03,u[2]],[.008,.034,.03],.006,{c:'#7a7a6a',m:'cloth',t:1,b,k:.002});s.cap([0,1,2].map(i=>J[i]*.18+E[i]*.82),[0,1,2].map(i=>E[i]),.04,.038,{c:'#26241f',m:'leather',b,k:.004});hand(s,J,E,q,b,{c:o.bare?o.skin||'#b08468':'#2f2b24',m:o.bare?'human':'leather',curl:.95});
  if(o.vam)s.cap([0,1,2].map(i=>J[i]*.8+E[i]*.2),[0,1,2].map(i=>J[i]*.3+E[i]*.7),.06*w,.049*w,{c:vest,m:'armor',t:o.t??.5,b,k:.008});if(o.pads)s.ell([A[0]+q*.02,A[1]+.005,0],[.09*w,.08,.095*w],{c:vest,m:'armor',t:o.t??.5,b,k:.01},[0,0,-q*.35])})}
 s.disp=folds(o.fold??1);
 const hd=o.head===false?null:face({c:1.84,z:.005,b:{type:'head',A:[0,1.66,0]},f:o.f,skin:o.skin||'#b08468',hair:o.hair,pony:o.pony,beard:o.beard,iris:o.iris,drop:.05});return dress(s,hd)}
/* combat helmet: cloth cover, rails, headset, night-vision mount, goggles, chin strap */
function helmet(s,c=TEAM,vis,o={}){const b={type:'head',A:[0,1.66,0]},cm=o.m||'camo',t=o.t??.85;s.ell([0,1.898,-.012],[.106,.098,.126],{c,m:cm,t,b,k:.01});s.ell([0,1.862,-.03],[.107,.055,.118],{c,m:cm,t,b,k:.02});s.ell([0,1.8,.1],[.09,.082,.085],{sub:1,k:.012,b});s.cap([-.075,1.885,.082],[.075,1.885,.082],.012,.012,{c,m:cm,t,b,k:.02});
 both(q=>{s.box([q*.106,1.892,-.01],[.005,.013,.05],.004,{c:'#23241f',m:'leather',b,k:.003});s.ell([q*.096,1.832,-.004],[.022,.038,.032],{c:'#2f2f28',m:'leather',b,k:.006});s.chain([[q*.09,1.86,.04],[q*.078,1.79,.05],[q*.045,1.735,.06],[0,1.722,.066]],.006,.006,{c:'#2b2820',m:'cloth',b,k:.003})});s.cap([.1,1.815,.02],[.04,1.775,.112],.0045,.006,{c:'#1a1a1a',m:'leather',b,k:.002});s.box([0,1.925,.108],[.02,.02,.01],.005,{c:'#1d1e1f',m:'steel',b,k:.004});
 if(o.gog!==0){s.cap([-.055,1.925,.1],[.055,1.925,.1],.022,.022,{c:'#1a1b1c',m:'leather',b,k:.004});s.box([0,1.925,.117],[.058,.014,.011],.01,{c:vis||'#3a3020',m:'glass',b,k:.002})}
 if(o.mask){s.ell([0,1.785,.06],[.07,.058,.07],{c:'#3a372c',m:'cloth',b,k:.02})}return s}
const sm=(s,t=2500,c=.024)=>s.mesh(c,t);
module.exports={man,folk,helmet,sm,face,hand,KHAKI,TEAM};
