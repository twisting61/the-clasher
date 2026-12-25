/* ---------- DRAWING ---------- */
let R,scene,cam,sun,hemi,lamp,skyDome,ground,props=[],worldKey='',W=1,H=1,PR=1;
const uT={value:0},kinds={},_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(),_c=new THREE.Color(),_v=new V3();
const lin=(()=>{const c={};return h=>c[h]||(c[h]=new THREE.Color(h).convertSRGBToLinear())})();
const rimU={value:new THREE.Color(1,.6,.4)};
function unitMat(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08});
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uRim=rimU;
  s.vertexShader=`attribute vec4 aL;attribute vec2 aG;attribute vec4 iA;attribute vec4 iT;varying vec2 vG;uniform float uT;
  void limb(inout vec3 p){float k=aL.x;if(k<.5)return;
   if(k<1.5){float a=sin(iA.x)*aL.w*iA.y+sin(uT*2.+iA.x)*aL.w*.06;float c=cos(a),s=sin(a);vec2 q=p.yz-aL.yz;p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+aL.yz;}
   else if(k<2.5){float d=max(0.,abs(p.x)-aL.y);p.y+=d*sin(uT*9.+iA.x*.3+d*-.5)*aL.w;}
   else if(k<3.5){float a=uT*4.*aL.w;float c=cos(a),s=sin(a);vec2 q=p.xz-aL.yz;p.xz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+aL.yz;}
   else if(k<4.5){float a=-iA.z*2.3*abs(aL.w)+sin(iA.x)*sign(aL.w)*.35*iA.y;float c=cos(a),s=sin(a);vec2 q=p.yz-aL.yz;p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+aL.yz;}
   else{float a=iA.x*.8;float c=cos(a),s=sin(a);vec2 q=p.yz-aL.yz;p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+aL.yz;}}
  `+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;limb(transformed);vG=vec2(aG.x,iA.w);').replace('#include <color_vertex>','#include <color_vertex>\nvColor=mix(vColor,iT.rgb,aG.y*iT.w);');
  s.fragmentShader='varying vec2 vG;uniform vec3 uRim;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=vColor*vG.x*.72+uRim*rim*.42*(vColor+.12)+vec3(1.,.9,.8)*vG.y;')};
 return m}
let uMat,rays,decals,parts;
function kind(k){
 if(kinds[k])return kinds[k];const g=build(MODELS[k]);return kinds[k]=mk(g,k,{imp:120,wolf:70,cash:150,tuft:260}[k]||48)}
function mk(g0,k,cap){const g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);
 const o={k,cap,n:0,g0,mesh:new THREE.InstancedMesh(g,uMat,cap),A:new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),T:new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4)};
 g.setAttribute('iA',o.A);g.setAttribute('iT',o.T);o.mesh.frustumCulled=false;o.mesh.castShadow=!['cash','gem','core','hp','tuft','giant','orb'].includes(k);o.mesh.receiveShadow=true;o.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(o.mesh);return o}
/* put one model on screen this frame */
function put(k,x,y,z,ry=0,s=1,ph=0,mv=0,at=0,fl=0,tint=null,rx=0,rz=0,tw=1){
 let o=kind(k);if(o.n>=o.cap){scene.remove(o.mesh);const n=o.n,old=o;o=kinds[k]=mk(o.g0,k,o.cap*2);for(let i=0;i<n;i++){old.mesh.getMatrixAt(i,_m);o.mesh.setMatrixAt(i,_m)}o.A.array.set(old.A.array);o.T.array.set(old.T.array);o.n=n}
 const i=o.n++;_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(s,s,s));o.mesh.setMatrixAt(i,_m);
 const a=o.A.array,t=o.T.array,j=i*4;a[j]=ph;a[j+1]=mv;a[j+2]=at;a[j+3]=fl;if(tint){const c=lin(tint);t[j]=c.r;t[j+1]=c.g;t[j+2]=c.b;t[j+3]=tw}else t[j+3]=0}
function ray(x1,y1,z1,x2,y2,z2,w,col,b=1){if(rays.n>=rays.cap)return;const i=rays.n++;const dx=x2-x1,dy=y2-y1,dz=z2-z1,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01;_e.set(-Math.asin(dy/l),Math.atan2(dx,dz),0,'YXZ');_q.setFromEuler(_e);_m.compose(_p.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2),_q,_s.set(w,w,l));rays.mesh.setMatrixAt(i,_m);const c=lin(col);rays.mesh.setColorAt(i,_c.setRGB(c.r*b,c.g*b,c.b*b))}
/* flat marks on the ground: type 0 danger circle, 1 danger lane, 2 shock ring, 3 soft glow, 4 thin ring, 5 slash */
function decal(type,x,y,z,sx,sz,ry,col,pr=0,al=1){if(decals.n>=300)return;const i=decals.n++;_e.set(0,ry,0);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,1,sz));decals.mesh.setMatrixAt(i,_m);const c=lin(col),j=i*4;decals.P.array[j]=type;decals.P.array[j+1]=pr;decals.P.array[j+2]=al;decals.C.array[i*3]=c.r;decals.C.array[i*3+1]=c.g;decals.C.array[i*3+2]=c.b}

const NP=2600;const PT={i:0,x:new Float32Array(NP),y:new Float32Array(NP),z:new Float32Array(NP),vx:new Float32Array(NP),vy:new Float32Array(NP),vz:new Float32Array(NP),t:new Float32Array(NP),d:new Float32Array(NP),s:new Float32Array(NP),gr:new Float32Array(NP),r:new Float32Array(NP),g:new Float32Array(NP),b:new Float32Array(NP),add:new Float32Array(NP),grow:new Float32Array(NP)};
function puff(x,y,z,vx,vy,vz,d,s,col,add=1,gr=0,grow=0){const i=PT.i;PT.i=(i+1)%(NP-400);PT.x[i]=x;PT.y[i]=y;PT.z[i]=z;PT.vx[i]=vx;PT.vy[i]=vy;PT.vz[i]=vz;PT.t[i]=PT.d[i]=d;PT.s[i]=s;PT.gr[i]=gr;const c=lin(col);PT.r[i]=c.r;PT.g[i]=c.g;PT.b[i]=c.b;PT.add[i]=add;PT.grow[i]=grow}
let gl=0;function glow(x,y,z,s,col,a=1){if(gl>=400)return;const i=NP-400+gl++;PT.x[i]=x;PT.y[i]=y;PT.z[i]=z;PT.s[i]=s;const c=lin(col);PT.r[i]=c.r;PT.g[i]=c.g;PT.b[i]=c.b;PT.t[i]=PT.d[i]=1;PT.add[i]=1;PT.grow[i]=a}
const burst=(x,y,z,n,sp,col,s=.5,d=.6,add=1,gr=16)=>{for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(-.2,1),q=sp*rnd(.3,1);puff(x,y,z,Math.cos(a)*q,e*q,Math.sin(a)*q,d*rnd(.5,1.1),s*rnd(.6,1.3),col,add,gr)}};

function initRender(cv,low){
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,1,.5,420);
 hemi=new THREE.HemisphereLight('#fff','#444',.8);sun=new THREE.DirectionalLight('#fff',2.2);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
 lamp=new THREE.PointLight('#ffd9a0',0,34,1.6);scene.add(hemi,sun,sun.target,lamp);uMat=unitMat();
 rays={n:0,cap:700,mesh:new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),700)};rays.mesh.frustumCulled=false;rays.mesh.setColorAt(0,new THREE.Color(1,1,1));scene.add(rays.mesh);
 const dg=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);decals={n:0,P:new THREE.InstancedBufferAttribute(new Float32Array(1200),4),C:new THREE.InstancedBufferAttribute(new Float32Array(900),3)};dg.setAttribute('iP',decals.P);dg.setAttribute('iC',decals.C);
 decals.mesh=new THREE.InstancedMesh(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 iP;attribute vec3 iC;varying vec2 u;varying vec4 q;varying vec3 c;void main(){u=vec2(position.x,position.z);q=iP;c=iC;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;varying vec4 q;varying vec3 c;void main(){float r=length(u),a=0.,e=0.;
   if(q.x<.5){if(r>1.)discard;a=.2+.34*step(r,q.y)+.95*smoothstep(.9,.95,r);e=.35;}
   else if(q.x<1.5){vec2 b=abs(u);float d=max(b.x,b.y);float f=step((u.y+1.)*.5,q.y);a=.2+.34*f+.9*smoothstep(.86,.93,b.x);e=.35;}
   else if(q.x<2.5){float w=mix(.16,.05,q.y);a=smoothstep(q.y-w,q.y,r)*step(r,q.y)*(1.-q.y)*1.05;e=.7;}
   else if(q.x<3.5){a=pow(max(0.,1.-r),1.6)*.8;e=.85;}
   else if(q.x<4.5){a=smoothstep(.93,.96,r)*(1.-smoothstep(.985,1.,r));e=.4;}
   else{float an=atan(u.x,u.y);float s=smoothstep(-1.3,1.3,an);float k=smoothstep(.35,.98,r)*(1.-smoothstep(.98,1.,r));a=step(abs(an),1.3)*k*smoothstep(q.y-.75,q.y,s)*step(s,q.y+.05)*1.2;e=.8;}
   a*=q.z;a=min(a,1.);gl_FragColor=vec4(pow(c,vec3(.45))*a*1.15,a*(1.-e));}`}),300);
 decals.mesh.frustumCulled=false;decals.mesh.renderOrder=2;scene.add(decals.mesh);
 const pg=new THREE.BufferGeometry();parts={pos:new THREE.BufferAttribute(new Float32Array(NP*3),3),col:new THREE.BufferAttribute(new Float32Array(NP*4),4),sz:new THREE.BufferAttribute(new Float32Array(NP*2),2)};pg.setAttribute('position',parts.pos);pg.setAttribute('c4',parts.col);pg.setAttribute('sz',parts.sz);
 parts.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{h:{value:800}},vertexShader:'attribute vec4 c4;attribute vec2 sz;varying vec4 c;varying float ad;uniform float h;void main(){c=c4;ad=sz.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(420.,sz.x*h/-p.z);}',fragmentShader:'varying vec4 c;varying float ad;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),mix(.8,1.7,ad))*c.a;if(a<.004)discard;gl_FragColor=vec4(pow(c.rgb,vec3(.45))*a*mix(1.,1.5,ad),a*(1.-ad));}'});
 parts.mesh=new THREE.Points(pg,parts.mat);parts.mesh.frustumCulled=false;parts.mesh.renderOrder=3;scene.add(parts.mesh);
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Color()},d:{value:new V3(-.55,.16,-1).normalize()},uT},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 a,b,s,d;uniform float uT;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(p);float t=clamp(v.y*1.7,0.,1.);vec3 c=mix(a,b,pow(t,.65));float k=dot(v,d);c+=s*(pow(max(k,0.),24.)*.5);c=mix(c,s*1.05,smoothstep(.9925,.9935,k));vec2 q=v.xz/(abs(v.y)+.18)*1.4+uT*.012;float cl=n(q*1.2)*.6+n(q*2.7)*.3+n(q*6.)*.12;c=mix(c,mix(a*1.12,b,.35),smoothstep(.5,.78,cl)*.75*smoothstep(-.02,.12,v.y));gl_FragColor=vec4(c,1.);}`}));skyDome.renderOrder=-2;scene.add(skyDome)}

function paintGround(b,seed,roads){
 const N=1536,c=document.createElement('canvas'),g=c.getContext('2d'),rs=mul(seed),K=N/200,ec=document.createElement('canvas'),eg=ec.getContext('2d');c.width=c.height=N;ec.width=ec.height=N/2;eg.scale(.5,.5);eg.fillStyle='#000';eg.fillRect(0,0,N,N);
 g.fillStyle=b.a;g.fillRect(0,0,N,N);const blob=(x,y,r,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();for(let i=0;i<9;i++){const t=i/9*TAU,q=r*(.65+rs()*.5);g[i?'lineTo':'moveTo'](x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fill()};
 for(let i=0;i<420;i++)blob(rs()*N,rs()*N,14+rs()*60,rs()<.55?b.b:b.c,.16+rs()*.2);
 for(let i=0;i<2600;i++)blob(rs()*N,rs()*N,1.2+rs()*4,rs()<.6?b.b:b.c,.3+rs()*.35);
 g.globalAlpha=1;const line=(w,col,a,ctx=g,blur=0)=>{ctx.globalAlpha=a;ctx.lineWidth=w;ctx.strokeStyle=col;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowBlur=blur;ctx.shadowColor=col;ctx.stroke();ctx.shadowBlur=0};
 if(roads){for(const[x1,y1,x2,y2]of[[0,.5,1,.5],[.5,0,.5,1],[.27,0,.27,1],[0,.74,1,.74]]){g.beginPath();g.moveTo(x1*N,y1*N);g.lineTo(x2*N,y2*N);line(76,'#3c363c',.75);line(68,'#4a444a',.9);g.setLineDash([26,30]);line(3,'#e8d6a8',.7);g.setLineDash([])}for(let i=0;i<34;i++){const x=rs()*N,y=rs()*N,r=10+rs()*22;blob(x,y,r*1.5,'#2e282c',.45);blob(x,y,r,'#1e191d',.6)}}
 const crack=(col,w,n,em)=>{for(let k=0;k<n;k++){let x=rs()*N,y=rs()*N,a=rs()*TAU;const pts=[[x,y]];for(let i=0;i<9;i++){a+=(rs()-.5)*1.5;x+=Math.cos(a)*(20+rs()*46);y+=Math.sin(a)*(20+rs()*46);pts.push([x,y])}const pa=q=>{q.beginPath();pts.forEach((p,i)=>q[i?'lineTo':'moveTo'](...p))};pa(g);if(em){line(w*3.2,'#1c0c0e',.6);line(w*1.3,'#ff7a2a',1);pa(eg);line(w*2.2,'#b02a08',.7,eg,14);line(w*.9,'#ffb04a',1,eg)}else line(w,col,.55)}};
 if(b.lava)crack('',5,46,1);else if(b===BIOMES.ice)crack('#7ea9c4',2.5,60);else if(b===BIOMES.desert)crack('#a8643a',2.5,40);
 const t=new THREE.CanvasTexture(c),e=new THREE.CanvasTexture(ec);t.encoding=e.encoding=THREE.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return[t,e]}
function world(n,hub){
 const d=LEVELS[n-1],key=n+(hub?'h':'b')+(hub==='title');if(worldKey===key)return;worldKey=key;
 const b=BIOMES[d.biome],dark=d.dark&&!hub,rs=mul(n*77+5);
 if(ground){scene.remove(ground);ground.material.map.dispose();ground.material.emissiveMap.dispose();ground.material.dispose();ground.geometry.dispose()}
 const g=new THREE.PlaneGeometry(240,240,96,96).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hyp(x,z),k=clamp((r-60)/36,0,1);p.setY(i,k*k*(5+Math.sin(x*.13+n)*4+Math.sin(z*.17+x*.05)*4+rs()*2)*(hub&&z>0?.1:1))}g.computeVertexNormals();
 const[t,e]=paintGround(b,n*31+7,d.biome==='city');t.wrapS=t.wrapT=e.wrapS=e.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(1.2,1.2);e.repeat.set(1.2,1.2);
 ground=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,emissiveMap:e,emissive:'#fff',emissiveIntensity:.5,roughness:.95}));ground.receiveShadow=true;scene.add(ground);
 const sky=lin(b.sky),top=lin(b.top);scene.fog=new THREE.Fog(new THREE.Color(b.sky).convertSRGBToLinear().multiplyScalar(dark?.03:.8),hub?50:dark?30:70,hub?210:dark?64:150);
 skyDome.material.uniforms.a.value.set(b.sky);skyDome.material.uniforms.b.value.set(b.top);skyDome.material.uniforms.s.value.set(b.sun);
 sun.color.copy(lin(dark?'#6a7cc0':b.sun));sun.intensity=dark?.5:hub?2.1:2.15;hemi.color.copy(lin(dark?'#3c4a80':b.sky)).lerp(new THREE.Color(1,1,1),dark?0:.5);hemi.groundColor.copy(lin(dark?'#16121e':b.amb));hemi.intensity=dark?.6:.95;lamp.intensity=dark?3.4:0;rimU.value.copy(lin(dark?'#8fa0e0':b.sun));
 props=[];const ks=b.props;for(let i=0;i<(hub?150:130);i++){const a=rs()*TAU,q=(hub?26:61)+rs()*(hub?70:34);const x=Math.cos(a)*q,z=Math.sin(a)*q;if(hub&&(z>-6||Math.abs(x)<16&&z>-60))continue;const k=ks[rs()*ks.length|0];props.push([k,x,q>60?clamp((q-60)/36,0,1)**2*4:0,z,rs()*TAU,1+rs()*(hub?1.6:.9)])}
 if(['forest','desert','ice','city'].includes(d.biome))for(let i=0;i<200;i++){const a=rs()*TAU,q=Math.sqrt(rs())*58;props.push(['tuft',Math.cos(a)*q,0,Math.sin(a)*q,rs()*TAU,.7+rs()*.9,{forest:'#8fae52',desert:'#c9a050',ice:'#e8f4fa',city:'#8a8560'}[d.biome]])}
 if(!hub&&G)for(const o of G.obst){const k=ks[o.s*ks.length|0];props.push([k,o.x,0,o.z,o.a,o.r/1.55])}}

let shake=0,camX=0,camZ=0,dist=1,fxRings=[],texts=[];
function size(){const w=innerWidth,h=innerHeight;if(w===W&&h===H)return;W=w;H=h;PR=Math.min(devicePixelRatio||1,APP.S&&APP.S.low?1:1.75);R.setPixelRatio(PR);R.setSize(W,H,false);cam.aspect=W/H;ov.width=W*PR;ov.height=H*PR}
function flush(dt){
 for(const k in kinds){const o=kinds[k];o.mesh.count=o.n;o.mesh.visible=o.n>0;if(o.n){o.mesh.instanceMatrix.needsUpdate=true;o.A.needsUpdate=true;o.T.needsUpdate=true}o.n=0}
 rays.mesh.count=rays.n;rays.mesh.instanceMatrix.needsUpdate=true;rays.mesh.instanceColor.needsUpdate=true;rays.n=0;
 decals.mesh.count=decals.n;decals.mesh.instanceMatrix.needsUpdate=true;decals.P.needsUpdate=decals.C.needsUpdate=true;decals.n=0;
 const P=parts.pos.array,C=parts.col.array,Z=parts.sz.array;for(let i=0;i<NP;i++){const im=i>=NP-400;if(im&&i-(NP-400)>=gl){Z[i*2]=0;C[i*4+3]=0;continue}
  if(!im){if(PT.t[i]<=0){Z[i*2]=0;C[i*4+3]=0;continue}PT.t[i]-=dt;PT.vy[i]-=PT.gr[i]*dt;PT.x[i]+=PT.vx[i]*dt;PT.y[i]+=PT.vy[i]*dt;PT.z[i]+=PT.vz[i]*dt;if(PT.y[i]<.1&&PT.gr[i]){PT.y[i]=.1;PT.vy[i]*=-.35;PT.vx[i]*=.6;PT.vz[i]*=.6}}
  const l=im?1:clamp(PT.t[i]/PT.d[i],0,1);P[i*3]=PT.x[i];P[i*3+1]=PT.y[i];P[i*3+2]=PT.z[i];C[i*4]=PT.r[i];C[i*4+1]=PT.g[i];C[i*4+2]=PT.b[i];C[i*4+3]=im?PT.grow[i]:l*(PT.add[i]?1:.55);Z[i*2]=PT.s[i]*(im?1:PT.add[i]?.4+.6*l:1+PT.grow[i]*(1-l));Z[i*2+1]=PT.add[i]}
 parts.pos.needsUpdate=parts.col.needsUpdate=parts.sz.needsUpdate=true;gl=0;parts.mat.uniforms.h.value=H*PR/(2*Math.tan(cam.fov*Math.PI/360))*1.4;
 R.render(scene,cam)}
function drawProps(){for(const p of props)put(p[0],p[1],p[2],p[3],p[4],p[5],p[1]*.7,.12,0,0,p[6]||null)}
function putVehicle(k,x,y,z,rot,aim,col,ph,mv,fl,bank=0,s=1.12){
 const bob=VEHICLES[k].fly?Math.sin(uT.value*2.4)*.25:0;
 if(k==='tank'){put('tank',x,y,z,rot,s,ph,mv,0,fl,col);put('tankTop',x,y,z,aim,s,0,0,0,fl,col)}
 else if(k==='mech'){put('mech',x,y,z,rot,s*1.1,ph*.45,mv,0,fl,col);put('mechTop',x,y+Math.abs(Math.sin(ph*.45))*.2*mv,z,aim,s*1.1,0,0,0,fl,col)}
 else put(k,x,y+bob,z,k==='heli'?aim:rot,s*(k==='jet'?1.25:1),ph,mv,0,fl,col,k==='heli'?mv*.16:0,k==='jet'?-bank*.9:0)}

const TIER=['#7ff0e4','#7ff0e4','#8fd0ff','#ffb45e','#c98bff','#ff7ab0','#ffe07a'];
function drawBattle(dt){
 const h=G.hero,T=uT.value,col=G.S.color,v=h.veh;world(G.n);skyDome.visible=false;
 handleEvents();
 // camera
 const por=H>W?1.42:1,want=(v?v.d.fly?1.3:1.14:1)*(G.bosses.some(b=>!b.dead)?1.12:1)*por;dist+=(want-dist)*Math.min(1,2*dt);
 const lx=h.x*.94+(h.vx||0)*.12,lz=h.z*.94+(h.vz||0)*.12;camX+=(lx-camX)*Math.min(1,7*dt);camZ+=(lz-camZ)*Math.min(1,7*dt);shake=Math.max(0,shake-dt*2.2);const sh=APP.calm?0:shake*shake*1.1;
 cam.fov=42;cam.clearViewOffset();cam.aspect=W/H;cam.position.set(camX+rnd(-sh,sh),25*dist+rnd(-sh,sh),camZ+17.5*dist);cam.lookAt(camX,0,camZ+.5);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sun.position.set(camX-26,46,camZ-20);sun.target.position.set(camX,0,camZ);sun.target.updateMatrixWorld();lamp.position.set(h.x,7,h.z+1);
 drawProps();decal(4,0,.05,0,AR+1.6,AR+1.6,0,'#ff5a3a',0,.25);
 // hero
 const s=1.25;
 if(!h.dead){if(!v){const at=h.swing>0?h.swing/.22:0,bl=h.inv>0&&h.dash<=0&&!h.spin&&(T*14%2<1)&&G.state==='play'?.25:0;put(G.S.hero,h.x,h.y+Math.abs(Math.sin(h.ph))*.08*h.mv,h.z,h.rot,s,h.ph,h.mv,G.S.hero==='kato'?at:0,Math.max(bl,h.fl>0?.4:0),col,0,0,.2);
   decal(4,h.x,.07,h.z,1.5,1.5,0,'#fff3d0',0,.9);const wt=G.S.gear.weapon;if(wt>1)glow(h.x+Math.sin(h.rot)*.9,h.y+1.3,h.z+Math.cos(h.rot)*.9,1.1+wt*.05,TIER[Math.min(6,wt/2|0)],.35)}
  else{putVehicle(v.k,h.x,h.y,h.z,v.rot,h.rot,col,h.ph,h.mv,h.fl>0?.4:0,v.bank||0);decal(4,h.x,.07,h.z,2.6,2.6,0,'#fff3d0',0,.7);if(v.d.fly){decal(3,h.x,.06,h.z,2.6,2.6,0,'#000',0,.6);if(v.k==='jet')puff(h.x-Math.sin(v.rot)*4,h.y+1.1,h.z-Math.cos(v.rot)*4,0,0,0,.35,1.2,'#9fd8ff')}else if(h.mv>.4&&Math.random()<.5)puff(h.x-Math.sin(v.rot)*2,.5,h.z-Math.cos(v.rot)*2,rnd(-1,1),1.4,rnd(-1,1),.7,1.4,LEVELS[G.n-1].biome==='ice'?'#eef6fa':'#a89684',0,0,1.2)}
  if(h.horn>0){decal(3,h.x,.06,h.z,5,5,0,'#ff9a3a',0,.7)}
  if(h.astral>0){decal(3,h.x,.06,h.z,9,9,0,'#fff0b0',0,.9);glow(h.x,h.y+1.6,h.z,7,'#ffe9a0',.6)}
  if(h.halo)decal(4,h.x,h.y+3.1,h.z,.7,.7,0,'#ffe07a',0,1);
  const nb=boon('orbit');for(let j=0;j<nb;j++){const q=(h.oa||0)+j/nb*TAU;put('orb',h.x+Math.cos(q)*5,1.2,h.z+Math.sin(q)*5,-q+Math.PI,1.3)}
  if(h.slow>0&&Math.random()<.4)puff(h.x+rnd(-1,1),rnd(.3,2),h.z,0,.5,0,.5,.5,'#bfeaff')}
 if(G.sword&&G.sword.cur!==undefined){put('giant',h.x,2.2,h.z,G.sword.cur,1);for(let i=0;i<5;i++){const q=rnd(4,25);puff(h.x+Math.sin(G.sword.cur)*q,2.2,h.z+Math.cos(G.sword.cur)*q,0,rnd(0,4),0,.6,1.6,'#ffd27a')}decal(5,h.x,1.6,h.z,26,26,G.sword.a,'#ffe09a',1-G.sword.t/G.sword.dur*.0,.5)}
 for(const z of G.zones)if(z.k==='dome'){decal(4,z.x,.08,z.z,z.r,z.r,0,'#8ff0ff',0,1);decal(3,z.x,.07,z.z,z.r*1.1,z.r*1.1,0,'#4fd0e0',0,.5);for(let i=0;i<26;i++){const a=i*2.4+T*.6,y=(i%6)/6,q=Math.sqrt(1-y*y)*z.r;glow(z.x+Math.cos(a)*q,y*z.r*.8+.3,z.z+Math.sin(a)*q,.8,'#8ff0ff',Math.min(.8,z.t))}}
 // army
 for(const a of G.allies){const s=a.beast?1.05*a.scale:1.02;put(a.k,a.x,(a.y||0)+(a.fly?Math.sin(T*3+a.i)*.25:Math.abs(Math.sin(a.ph))*.07*a.mv),a.z,a.rot,s*(a.k==='btank'?1.1:1),a.ph,a.mv,a.at>0?a.at/.2:0,a.fl>0?.14:0,col);decal(4,a.x,.06,a.z,a.r+.3,a.r+.3,0,col,0,.75)}
 // foes
 for(const f of G.foes){const bt=f.boss,sc=(bt?(f.f.beast?f.scale:f.scale*(f.k==='king'?1.15:1.1)):f.scale*(f.k==='rhino'||f.k==='drake'?1:1.12));
  const wd=f.wind>0,sq=wd&&!bt?Math.sin(T*50)*.05:0;put(f.k,f.x,(f.y||0)+(f.fly?Math.sin(T*4+f.x)*.25:Math.abs(Math.sin(f.ph))*.1*f.mv),f.z,f.rot,sc*(1+sq),f.ph,f.mv,f.wind>0?.9:f.at>0?clamp(f.at/.3,0,1):0,f.fl>0?.3:0,f.tint||null);
  if(f.fly)decal(3,f.x,.05,f.z,f.r*1.2,f.r*1.2,0,'#000',0,.6);if(f.ward>0)decal(4,f.x,.08,f.z,f.r+.5,f.r+.5,0,'#b6ff6a',0,1);if(f.slow>0&&Math.random()<.06)puff(f.x,1.2,f.z,0,1,0,.5,.6,'#bfeaff');
  if(bt){decal(4,f.x,.08,f.z,f.r+1,f.r+1,0,f.tint||'#ff7a3c',0,.9);if(Math.random()<.5)puff(f.x+rnd(-2,2),rnd(1,5),f.z+rnd(-2,2),0,3,0,.7,.7,f.tint||'#ff7a3c')}}
 for(const o of G.objs){if(o.dead)continue;if(o.k==='portal'){const a=Math.atan2(-o.x,-o.z);put('portal',o.x,0,o.z,a,1.15,0,0,0,o.fl>0?.1:0);o.fl=Math.max(0,(o.fl||0)-dt);glow(o.x,2.6,o.z,6+Math.sin(T*3),'#ff5a2a',.5);decal(3,o.x,.06,o.z,6,6,0,'#ff3a1a',0,.7)}
  if(o.k==='reactor'){put('reactor',o.x,0,o.z,T*.1,1,0,0,0,o.fl>0?.1:0);o.fl=Math.max(0,(o.fl||0)-dt);glow(o.x,3.5,o.z,7,'#5fe8dc',.35);decal(4,0,.06,0,7,7,0,'#7ff0e4',0,.7)}
  if(o.k==='cage'){put('cage',o.x,0,o.z,0,1);put('rifle',o.x-.4,.3,o.z,T*.5+o.x,.8,0,0,0,0,col);put('guard',o.x+.5,.3,o.z+.2,-T*.4,.75,0,0,0,0,col);decal(0,o.x,.07,o.z,5,5,0,'#7ff0c4',Math.min(1,o.p),o.on?1:.6)}}
 // shots, marks, loot
 for(const q of G.shots){const l=hyp(q.vx,q.vz),k=q.k==='laser'?3.2:q.k==='fire'?.5:q.k==='shell'?.9:1.5,w=q.k==='laser'?.2:q.k==='shell'?.34:q.k==='fire'?.5:.15;ray(q.x-q.vx/l*k,q.y,q.z-q.vz/l*k,q.x,q.y,q.z,w,q.c,1.5);if(q.k!=='bolt'||q.hero)glow(q.x,q.y,q.z,q.k==='fire'?2.6:q.k==='shell'?1.7:.9,q.c,q.k==='fire'?1:.6);if(q.k==='shell'&&Math.random()<.6)puff(q.x,q.y,q.z,0,.6,0,.4,.8,'#8a7a70',0,0,1)}
 for(const q of G.tele){const pr=q.t/q.dur;if(q.good){if(!q.q)decal(4,q.x,.07,q.z,q.r,q.r,0,'#ffe07a',0,.8);ray(q.x,24*(1-pr)+2,q.z,q.x,24*(1-pr),q.z,.4,'#ffd27a',1.4)}
  else if(q.s==='c'){decal(0,q.x,.1,q.z,q.r,q.r,0,'#ff2a1a',pr);if(q.sky){const y=30*(1-pr);glow(q.x+y*.2,y,q.z-y*.2,3.4,q.slow?'#8fe0ff':'#ff8a3a',1);put('rock',q.x+y*.2,y,q.z-y*.2,T*5,.6,0,0,0,.2)}}
  else decal(1,q.x+Math.sin(q.a)*q.len/2,.1,q.z+Math.cos(q.a)*q.len/2,q.w/2,q.len/2,q.a,'#ff2a1a',pr)}
 for(const p of G.picks){put(p.k,p.x,p.y+Math.sin(T*4+p.x)*.12,p.z,T*3+p.x,p.k==='cash'?.75:.85);if(p.k!=='cash')glow(p.x,p.y,p.z,1.8,{gem:'#7fe6ff',core:'#c98bff',hp:'#ff6a6a'}[p.k],.6)}
 for(const b of G.bolts){const n=b.w>5?1:5,al=clamp(b.t/.15,0,1);let px=b.x1,py=b.y1,pz=b.z1;for(let i=1;i<=n;i++){const k=i/n,j=i<n&&!(b.w>2)?.7:0,x=b.x1+(b.x2-b.x1)*k+rnd(-j,j),y=b.y1+(b.y2-b.y1)*k+rnd(-j,j),z=b.z1+(b.z2-b.z1)*k+rnd(-j,j);ray(px,py,pz,x,y,z,(b.w||1)*.14*(b.w>5?1.6*al+.2:1),b.c,1.6*al);px=x;py=y;pz=z}glow(b.x2,b.y2,b.z2,2,b.c,al*.8)}
 for(const r of fxRings){r.t+=dt/r.d;decal(r.type,r.x,r.y||.12,r.z,r.r,r.r,r.a||0,r.c,Math.min(1,r.type===5?r.t*1.7:r.t),r.type===5?1-r.t:1)}fxRings=fxRings.filter(r=>r.t<1);
 const bi=LEVELS[G.n-1].biome;if(Math.random()<.5){const x=camX+rnd(-30,30),z=camZ+rnd(-28,16);if(bi==='ice')puff(x,12,z,rnd(-2,0),-5,rnd(0,2),2.4,.3,'#ffffff');else if(bi==='hell'||bi==='ash'||G.d.dark)puff(x,.2,z,rnd(-1,1),rnd(2,4),rnd(-1,1),2.5,.35,'#ff7a2a')}
 flush(dt)}
const ring=(x,z,r,c,d=.45,type=2,o={})=>fxRings.push({x,z,r,c,d,type,t:0,...o});
const BLOOD={imp:'#ff5a3a',spitter:'#d66bff',wing:'#ff5a7a',bomber:'#ffb03a',brute:'#ff5a4a',shaman:'#b6ff6a',wolf:'#ffa07a',rhino:'#ffb07a',drake:'#8fd8ff',ogre:'#ff7a3c',witch:'#8fe0ff',king:'#ffb03a'};
function handleEvents(){
 const near=e=>hyp(e.x-camX,e.z-camZ)<34;
 for(const e of G.ev){const k=e.k;
  if(k==='say'){banner(e.text,e.kind)}
  else if(k==='dmg'){if(near(e)&&texts.length<60&&(e.c||Math.random()<.35))texts.push({x:e.x+rnd(-.6,.6),y:e.y+.5,z:e.z,t:0,s:Math.round(e.n).toLocaleString('en-US'),c:e.c?'#ffe07a':'#fff',b:e.c})}
  else if(k==='die'){if(!near(e))continue;const c=BLOOD[e.f.k]||'#ffd27a',b=e.f.boss||e.f.hero,y=(e.f.y||0)+1;burst(e.x,y,e.z,b?70:9,b?17:9,c,b?.9:.55,b?1.3:.55);burst(e.x,y,e.z,b?20:3,b?8:3,'#4a2a30',b?3:1.4,b?1.2:.7,0,-2);ring(e.x,e.z,b?14:2.4,c,b?.9:.3);if(b)shake=1.1;sfx(b?'bigboom':'die')}
  else if(k==='boom'){if(!near(e))continue;const r=e.r;glowPuff(e.x,1,e.z,r*1.5,e.foe?'#ff6a2a':'#ffc46a');burst(e.x,1,e.z,Math.min(34,6+r*3|0),r*2.6,'#ffb04a',.7,.6);burst(e.x,.8,e.z,Math.min(10,2+r|0),r*.9,'#5a4a48',r*.55,1,0,-2.5);ring(e.x,e.z,r*1.15,e.foe?'#ff7a4a':'#ffe0a0',.4);shake=Math.min(1.1,Math.max(shake,e.big?1:r*.07));sfx(e.big?'bigboom':'boom')}
  else if(k==='spark'){if(near(e))burst(e.x,1.3,e.z,2,6,e.c||'#ffd27a',.35,.25)}
  else if(k==='slash'){ring(e.x,e.z,e.r+.6,e.r>8?'#ffd0c0':'#dff6ff',.24,5,{a:e.a,y:1.3});sfx('slash')}
  else if(k==='shot'){glowPuff(e.x+Math.sin(e.a)*1.6,1.6+G.hero.y,e.z+Math.cos(e.a)*1.6,1.3,'#d0fff4',.07);sfx('shot')}
  else if(k==='shotBig'){glowPuff(e.x+Math.sin(e.a||0)*2,1.8+G.hero.y,e.z+Math.cos(e.a||0)*2,3,'#ffc87a',.09);shake=Math.max(shake,.22);sfx('cannon')}
  else if(k==='laser')sfx('laser');else if(k==='zap')sfx('zap');else if(k==='snipe'){if(Math.random()<.5)sfx('snipe')}
  else if(k==='hurt'){sfx('hurt');if(e.hero){shake=Math.max(shake,.35);flashHurt()}}
  else if(k==='fall'){burst(e.x,1,e.z,12,7,G.S.color,.6,.8);sfx('fall')}
  else if(k==='pick'){sfx(e.p==='cash'?'coin':'gem')}
  else if(k==='dash'){burst(e.x,.8,e.z,14,5,'#fff0c8',.6,.4);sfx('dash')}
  else if(k==='heal'||k==='free'||k==='halo'){ring(e.x,e.z,9,k==='heal'?'#8ff0a0':'#ffe9a0',.8);burst(e.x,1,e.z,26,8,k==='heal'?'#8ff0a0':'#ffe9a0',.6,1,1,-3);sfx('heal')}
  else if(k==='healall'){ring(e.x,e.z,18,'#8ff0a0',1);for(const a of[G.hero,...G.allies])burst(a.x,1,a.z,9,3,'#8ff0a0',.6,1,1,-5);sfx('heal')}
  else if(k==='horn'){ring(e.x,e.z,20,'#ff9a3a',.8);ring(e.x,e.z,13,'#ffe07a',.8);sfx('horn')}
  else if(k==='sword'){shake=1;ring(e.x,e.z,26,'#ffe09a',.9);sfx('sword')}
  else if(k==='nova')ring(e.x,e.z,e.r*1.2,'#ff9a3a',.5);
  else if(k==='ward')ring(e.x,e.z,e.r,'#b6ff6a',.7);
  else if(k==='quake'){shake=1;sfx('bigboom')}
  else if(k==='beam'){shake=.8;sfx('laser')}
  else if(k==='boss'||k==='rage'){shake=1;ring(e.x,e.z,20,'#ff5a2a',1.1);burst(e.x,2,e.z,60,16,'#ff7a3c',1,1.2);sfx('roar')}
  else if(k==='spawn'){if(near(e)&&Math.random()<.5)burst(e.x,.6,e.z,4,4,'#ff4a2a',.6,.5)}
  else if(k==='vehicle'||k==='vehicleOff'){ring(e.x,e.z,8,'#7ff0e4',.6);burst(e.x,1,e.z,26,9,'#c8f8f0',.7,.6);sfx('vehicle')}
  else if(k==='jetpass')APP.flyby={t:0,x:e.x,z:e.z};
  else if(k==='prize')prizeToast(e.p);
  else if(k==='levelup')sfx('level');
  else if(k==='order')sfx('gem')}
 G.ev.length=0;
 if(APP.flyby){const f=APP.flyby;f.t+=1/60;for(let i=-1;i<=1;i++)put('jet',f.x+(f.t-.7)*90,11,f.z+i*5-Math.abs(i)*0,Math.PI/2,1.3,0,0,0,0,G.S.color);if(f.t>1.5)APP.flyby=null}}
const glowPuff=(x,y,z,s,c,d=.16)=>puff(x,y,z,0,0,0,d,s,c);

/* bars, numbers and arrows on a flat canvas above the 3D view */
function toScreen(x,y,z){_v.set(x,y,z).project(cam);return[(_v.x+1)/2*W,(1-_v.y)/2*H,_v.z]}
function drawOverlay(dt){
 const c=ovx;c.setTransform(PR,0,0,PR,0,0);c.clearRect(0,0,W,H);if(!G||APP.mode!=='battle')return;
 const bar=(x,y,z,w,p,col)=>{const[a,b]=toScreen(x,y,z);c.fillStyle='rgba(24,8,12,.75)';c.fillRect(a-w/2-1,b-1,w+2,6);c.fillStyle=col;c.fillRect(a-w/2,b,w*clamp(p,0,1),4)};
 for(const a of G.allies)if(a.hp<a.max*.99)bar(a.x,(a.y||0)+2.9*(a.scale||1),a.z,a.beast?40:24,a.hp/a.max,'#8ff0a0');
 for(const f of G.foes)if(!f.boss&&f.f.mass>=2&&f.hp<f.max)bar(f.x,(f.y||0)+f.r*2.6+1,f.z,34,f.hp/f.max,'#ff7a5a');
 for(const o of G.objs)if(!o.dead&&o.max)bar(o.x,8,o.z,90,o.hp/o.max,o.foe?'#ff7a5a':'#7ff0e4');
 const h=G.hero;if(!h.dead){if(h.veh)bar(h.x,h.y+5,h.z,60,h.veh.hp/h.veh.max,'#7ff0e4');else bar(h.x,h.y+3.4,h.z,46,h.hp/h.max,h.hp<h.max*.3?'#ff5a4a':'#ffe9c0')}
 c.textAlign='center';c.lineJoin='round';for(const t of texts){t.t+=dt;t.y+=dt*3;const[a,b,z]=toScreen(t.x,t.y,t.z);if(z>1)continue;c.globalAlpha=clamp(2-t.t*2.6,0,1);c.font=`600 ${t.b?26:17}px Teko, Impact, sans-serif`;c.strokeStyle='rgba(30,8,12,.85)';c.lineWidth=4;c.strokeText(t.s,a,b);c.fillStyle=t.c;c.fillText(t.s,a,b)}c.globalAlpha=1;texts=texts.filter(t=>t.t<.8);
 const arrow=(x,z,col)=>{let[a,b,q]=toScreen(x,1,z);const m=54;if(a>m&&a<W-m&&b>m+30&&b<H-m-70)return;const g=Math.atan2(z-h.z,x-h.x),cx=W/2,cy=H/2,k=Math.min((W/2-m)/Math.abs(Math.cos(g)||.01),(H/2-m-60)/Math.abs(Math.sin(g)||.01));a=cx+Math.cos(g)*k;b=cy+Math.sin(g)*k;c.save();c.translate(a,b);c.rotate(g);c.fillStyle=col;c.strokeStyle='rgba(30,8,12,.8)';c.lineWidth=4;c.beginPath();c.moveTo(17,0);c.lineTo(-10,-12);c.lineTo(-4,0);c.lineTo(-10,12);c.closePath();c.stroke();c.fill();c.restore()};
 for(const o of G.objs)if(!o.dead)arrow(o.x,o.z,o.foe?'#ff7a4a':'#7ff0c4');for(const b of G.bosses)if(!b.dead)arrow(b.x,b.z,'#ffe07a');
 if(G.foes.length<5)for(const f of G.foes)if(!f.boss)arrow(f.x,f.z,'#ff7a4a');
 if(APP.stick){const s=APP.stick;c.globalAlpha=.55;c.strokeStyle='#fff3e0';c.lineWidth=3;c.beginPath();c.arc(s.x0,s.y0,52,0,TAU);c.stroke();c.fillStyle='#fff3e0';c.beginPath();c.arc(s.x0+clamp(s.x-s.x0,-52,52),s.y0+clamp(s.y-s.y0,-52,52),23,0,TAU);c.fill();c.globalAlpha=1}}

/* the camp: your hero, army, vehicle and beast standing ready */
let camp={a:0};
function drawCamp(dt,title){
 const S=APP.S,T=uT.value,n=title?20:Math.min(20,S.cleared+1);world(n,title?'title':'camp');skyDome.visible=true;
 const wide=W>820,tab=APP.tab;let tx=0,ty=1.9,tz=0,cx=2.6,cy=2.3,cz=9.2;
 if(title){tx=0;ty=5.6;tz=-8;cx=1;cy=1.7;cz=wide?13.5:19}
 else if(tab==='vehicle'){tx=6.4;ty=1.7;tz=-3;cx=9;cy=4;cz=9.5}
 else if(tab==='army'){tx=0;ty=1.2;tz=-6;cx=1;cy=7.4;cz=10}
 else if(tab==='beast'){tx=-5.6;ty=1.5;tz=-1.6;cx=-7;cy=3;cz=8.6}
 else if(tab==='map'){tx=0;ty=2.8;tz=-6;cx=3;cy=3.2;cz=15}
 const k=camp.on?Math.min(1,4*dt):1;camp.on=1;for(const[a,b]of Object.entries({tx,ty,tz,cx,cy,cz}))camp[a]=(camp[a]??b)+(b-(camp[a]??b))*k;
 cam.fov=36;cam.aspect=W/H;if(title)wide?cam.setViewOffset(W,H,-W*.19,0,W,H):cam.setViewOffset(W,H,0,H*.17,W,H);else if(wide)cam.setViewOffset(W,H,Math.min(230,W*.2),0,W,H);else cam.setViewOffset(W,H,0,H*.3,W,H);
 const pz=wide?1:1.45;cam.position.set(camp.cx+Math.sin(T*.25)*.35,camp.cy,camp.tz+(camp.cz-camp.tz)*(title?1:pz));cam.lookAt(camp.tx,camp.ty,camp.tz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sun.position.set(-20,26,22);sun.target.position.set(0,0,-4);sun.target.updateMatrixWorld();lamp.intensity=0;
 drawProps();put('pad',0,.02,0,0,.62);put(S.hero,0,.2,0,.2+Math.sin(T*.5)*.12,1.35,T*1.5,.06,0,0,S.color,0,0,.2);
 const wt=S.gear.weapon;if(wt>1)glow(.6,1.8,1.1,1.6+wt*.08,TIER[Math.min(6,wt/2|0)],.3);
 const vk=S.vehicle,vf=VEHICLES[vk].fly;putVehicle(vk,title?7.5:6.4,vf?1.6:0,-3.4,title?-.5:-.55,-.35,S.color,0,0,0);
 let i=0;const list=Object.entries(S.army).flatMap(([k,c])=>Array(c).fill(k)).sort((a,b)=>(UNITS[b].r||0)-(UNITS[a].r||0)*1);let col=0;for(const u of title?['rifle','guard','rifle','rocket','guard','rifle','sniper','rifle','guard','medic']:list){const big=UNITS[u].slots>3,row=i/7|0,x=((i%7)-3)*1.7+(row%2)*.8,z=-4.8-row*2.1-(big?2:0);put(u,big?-9-(col++)*4:x,UNITS[u].fly?2.4+Math.sin(T*2+i)*.2:0,big?-7:z,.05,1.05,T*1.3+i,.05,0,0,S.color);if(!big)i++}
 const b=title?'wolf':S.beast;if(b)put('b_'+b,-5.6,BEASTS[b].fly?1.2+Math.sin(T*2)*.2:0,-1.6,.5,1.15*(1+(S.beasts[b]||0)*.04),T*1.6,.1);
 if(title){put('king',-3,-1.5,-46,.08,4.6,T*.8,.03,.14+Math.sin(T*.7)*.06,0,'#e5322d');for(let j=0;j<46;j++){const x=(j%23-11)*3.4+Math.sin(j*7)*1.4,z=-27-(j/23|0)*4-Math.cos(j*3)*2;put(j%9===4?'brute':j%5===2?'spitter':'imp',x,0,z,Math.sin(j)*.2,1.35,T*7+j,.5)}for(let j=0;j<7;j++)put('wing',Math.sin(T*.3+j)*24,11+Math.sin(j*2+T)*2,-32+j,0,1.6,j);
  for(let j=0;j<3;j++){const p=(T*16+j*7)%150-75;put('jet',p,15+j*1.4,-20-j*5,Math.PI/2,1.3,0,0,0,0,S.color,0,.15)}if(Math.random()<.35)puff(rnd(-20,20),.2,rnd(-26,6),rnd(-1,1),rnd(2,4),0,2.6,.35,'#ff8a3a')}
 flush(dt)}

/* small pictures of every unit for the shop */
const THUMB={};
function makeThumbs(){
 const sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(26,1,.1,100),l=new THREE.DirectionalLight('#fff2dc',2.6);l.position.set(-3,6,6);sc.add(l,new THREE.HemisphereLight('#ffd8c0','#6a4a54',1.2));
 R.setPixelRatio(1);R.setSize(176,176,false);R.setClearColor(0,0);R.shadowMap.enabled=false;const mat=unitMat(),bx=new THREE.Box3();
 const jobs=[...Object.keys(HEROES),...Object.keys(UNITS),...Object.keys(VEHICLES),'b_wolf','b_rhino','b_drake','imp','spitter','wing','bomber','brute','shaman','wolf','rhino','drake','ogre','witch','king','cash','gem','core'];
 for(const k of jobs){const gs=[k,...(k==='tank'?['tankTop']:k==='mech'?['mechTop']:[])].map(q=>build(MODELS[q]));const ms=gs.map(g=>{g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array([0,0,0,0]),4));const c=lin('#2f8f8a');g.setAttribute('iT',new THREE.InstancedBufferAttribute(new Float32Array([c.r,c.g,c.b,UNITS[k]||VEHICLES[k]?1:0]),4));const m=new THREE.InstancedMesh(g,mat,1);m.setMatrixAt(0,new THREE.Matrix4());m.frustumCulled=false;sc.add(m);return m});
  bx.makeEmpty();gs.forEach(g=>{g.computeBoundingBox();bx.union(g.boundingBox)});const c=bx.getCenter(new V3()),z=bx.getSize(new V3()),r=k==='king'?5:k in HEROES||k in UNITS&&k!=='btank'&&k!=='drone'?1.12:Math.max(z.x*.8,z.y,z.z*.8)*.56;if(k==='king'||k==='kato'||k==='nyra')c.set(0,k==='king'?4:1.15,0);
  const d=r/Math.tan(13*Math.PI/180)*1.02;cm.position.set(c.x+d*.42,c.y+d*.26,c.z+d*.87);cm.lookAt(c);R.render(sc,cm);THUMB[k]=R.domElement.toDataURL('image/png');ms.forEach(m=>sc.remove(m));gs.forEach(g=>g.dispose())}
 R.shadowMap.enabled=true;W=0}
