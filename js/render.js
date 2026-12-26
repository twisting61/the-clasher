/* ---------- DRAWING ---------- */
let R,scene,cam,sun,hemi,lamp,skyDome,ground,props=[],worldKey='',W=1,H=1,PR=1;
const kinds={},_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3(),_c=new THREE.Color(),_v=new V3();
const lin=(()=>{const c={};return h=>c[h]||(c[h]=new THREE.Color(h).convertSRGBToLinear())})();
let HI=0; // people closer than this to the camera use the finely carved copy
let uMat,sMat,rays,decals,parts;
function kind(k){return kinds[k]||(kinds[k]=mk(MODELS[k],k,{imp:120,wolf:70,cash:150,tuft:300}[k]||32))}
function mk(g0,k,cap){const g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);g.setIndex(g0.index);
 const o={k,cap,n:0,g0,mesh:new THREE.InstancedMesh(g,uMat,cap),A:new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),T:new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4)};
 g.setAttribute('iA',o.A);g.setAttribute('iT',o.T);o.mesh.customDepthMaterial=sMat;o.mesh.frustumCulled=false;o.mesh.castShadow=!['cash','gem','core','hp','tuft','giant','orb'].includes(k);o.mesh.receiveShadow=true;o.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(o.mesh);return o}
/* put one model on screen this frame */
function put(k,x,y,z,ry=0,s=1,ph=0,mv=0,at=0,fl=0,tint=null,rx=0,rz=0,tw=1,tone=0){if(HI&&MODELS[k+'_h']){const a=x-cam.position.x,b=z-cam.position.z;if(a*a+b*b<HI*HI)k+='_h'}
 let o=kind(k);if(o.n>=o.cap){scene.remove(o.mesh);const n=o.n,old=o;o=kinds[k]=mk(o.g0,k,o.cap*2);for(let i=0;i<n;i++){old.mesh.getMatrixAt(i,_m);o.mesh.setMatrixAt(i,_m)}o.A.array.set(old.A.array);o.T.array.set(old.T.array);o.n=n}
 const i=o.n++;_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(s,s,s));o.mesh.setMatrixAt(i,_m);
 const a=o.A.array,t=o.T.array,j=i*4;a[j]=ph;a[j+1]=mv;a[j+2]=at;a[j+3]=fl;if(tint){const c=lin(tint);t[j]=c.r;t[j+1]=c.g;t[j+2]=c.b;t[j+3]=tw+tone*2}else t[j+3]=tone*2}
function ray(x1,y1,z1,x2,y2,z2,w,col,b=1){if(rays.n>=rays.cap)return;const i=rays.n++;const dx=x2-x1,dy=y2-y1,dz=z2-z1,l=Math.sqrt(dx*dx+dy*dy+dz*dz)||.01;_e.set(-Math.asin(dy/l),Math.atan2(dx,dz),0,'YXZ');_q.setFromEuler(_e);_m.compose(_p.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2),_q,_s.set(w,w,l));rays.mesh.setMatrixAt(i,_m);const c=lin(col);rays.mesh.setColorAt(i,_c.setRGB(c.r*b,c.g*b,c.b*b))}
/* flat marks on the ground: type 0 danger circle, 1 danger lane, 2 shock ring, 3 soft glow, 4 thin ring, 5 slash */
function decal(type,x,y,z,sx,sz,ry,col,pr=0,al=1){if(decals.n>=300)return;const i=decals.n++;_e.set(0,ry,0);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,1,sz));decals.mesh.setMatrixAt(i,_m);const c=lin(col),j=i*4;decals.P.array[j]=type;decals.P.array[j+1]=pr;decals.P.array[j+2]=al;decals.C.array[i*3]=c.r;decals.C.array[i*3+1]=c.g;decals.C.array[i*3+2]=c.b}

const NP=2600;const PT={i:0,x:new Float32Array(NP),y:new Float32Array(NP),z:new Float32Array(NP),vx:new Float32Array(NP),vy:new Float32Array(NP),vz:new Float32Array(NP),t:new Float32Array(NP),d:new Float32Array(NP),s:new Float32Array(NP),gr:new Float32Array(NP),r:new Float32Array(NP),g:new Float32Array(NP),b:new Float32Array(NP),add:new Float32Array(NP),grow:new Float32Array(NP)};
function puff(x,y,z,vx,vy,vz,d,s,col,add=1,gr=0,grow=0){const i=PT.i;PT.i=(i+1)%(NP-400);PT.x[i]=x;PT.y[i]=y;PT.z[i]=z;PT.vx[i]=vx;PT.vy[i]=vy;PT.vz[i]=vz;PT.t[i]=PT.d[i]=d;PT.s[i]=s;PT.gr[i]=gr;const c=lin(col);PT.r[i]=c.r;PT.g[i]=c.g;PT.b[i]=c.b;PT.add[i]=add;PT.grow[i]=grow}
let gl=0;function glow(x,y,z,s,col,a=1){if(gl>=400)return;const i=NP-400+gl++;PT.x[i]=x;PT.y[i]=y;PT.z[i]=z;PT.s[i]=s;const c=lin(col);PT.r[i]=c.r;PT.g[i]=c.g;PT.b[i]=c.b;PT.t[i]=PT.d[i]=1;PT.add[i]=1;PT.grow[i]=a}
const burst=(x,y,z,n,sp,col,s=.5,d=.6,add=1,gr=16)=>{for(let i=0;i<n;i++){const a=rnd(TAU),e=rnd(-.2,1),q=sp*rnd(.3,1);puff(x,y,z,Math.cos(a)*q,e*q,Math.sin(a)*q,d*rnd(.5,1.1),s*rnd(.6,1.3),col,add,gr)}};

function initRender(cv,low){
 R=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:true,powerPreference:'high-performance'});if(!R.capabilities.isWebGL2)throw new Error('WebGL2');
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(42,1,.5,420);
 hemi=new THREE.HemisphereLight('#fff','#444',.8);sun=new THREE.DirectionalLight('#fff',2.2);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
 lamp=new THREE.PointLight('#ffd9a0',0,34,1.6);scene.add(hemi,sun,sun.target,lamp);uMat=unitMat();sMat=shadowMat();if(!low)uMat.defines.DETAIL='';
 rays={n:0,cap:700,mesh:new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}),700)};rays.mesh.frustumCulled=false;rays.mesh.setColorAt(0,new THREE.Color(1,1,1));scene.add(rays.mesh);
 const dg=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);decals={n:0,P:new THREE.InstancedBufferAttribute(new Float32Array(1200),4),C:new THREE.InstancedBufferAttribute(new Float32Array(900),3)};dg.setAttribute('iP',decals.P);dg.setAttribute('iC',decals.C);
 decals.mesh=new THREE.InstancedMesh(dg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 iP;attribute vec3 iC;varying vec2 u;varying vec4 q;varying vec3 c;void main(){u=vec2(position.x,position.z);q=iP;c=iC;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;varying vec4 q;varying vec3 c;void main(){float r=length(u),a=0.,e=0.;
   if(q.x<.5){if(r>1.)discard;a=.2+.34*step(r,q.y)+.95*smoothstep(.9,.95,r);e=.35;}
   else if(q.x<1.5){vec2 b=abs(u);float d=max(b.x,b.y);float f=step((u.y+1.)*.5,q.y);a=.2+.34*f+.9*smoothstep(.86,.93,b.x);e=.35;}
   else if(q.x<2.5){float w=mix(.16,.05,q.y);a=smoothstep(q.y-w,q.y,r)*step(r,q.y)*(1.-q.y)*1.05;e=.7;}
   else if(q.x<3.5){a=pow(max(0.,1.-r),1.6)*.8;e=.85;}
   else if(q.x<4.5){a=smoothstep(.93,.96,r)*(1.-smoothstep(.985,1.,r));e=.4;}
   else{float an=atan(u.x,u.y);float s=smoothstep(-1.3,1.3,an);float k=smoothstep(.35,.98,r)*(1.-smoothstep(.98,1.,r));a=step(abs(an),1.3)*k*smoothstep(q.y-.75,q.y,s)*step(s,q.y+.05)*.7;e=.8;}
   a*=q.z;a=min(a,1.);gl_FragColor=vec4(c*a*(q.x<1.5?1.5:1.25),a*(1.-e));}`}),300);
 decals.mesh.frustumCulled=false;decals.mesh.renderOrder=2;scene.add(decals.mesh);
 const pg=new THREE.BufferGeometry();parts={pos:new THREE.BufferAttribute(new Float32Array(NP*3),3),col:new THREE.BufferAttribute(new Float32Array(NP*4),4),sz:new THREE.BufferAttribute(new Float32Array(NP*2),2)};pg.setAttribute('position',parts.pos);pg.setAttribute('c4',parts.col);pg.setAttribute('sz',parts.sz);
 parts.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{h:{value:800},tex:{value:puffTexture()},lit:{value:new THREE.Color(1,1,1)}},
  vertexShader:'attribute vec4 c4;attribute vec2 sz;varying vec4 c;varying vec3 ad;varying vec4 rt;uniform float h;void main(){c=c4;float id=float(gl_VertexID);ad=vec3(sz.y,sz.x,0.);float a=id*2.4+(1.-c4.a)*1.2;rt=vec4(cos(a),sin(a),mod(id,2.)*.5,mod(floor(id*.5),2.)*.5);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(520.,sz.x*h/-p.z);}',
  fragmentShader:'uniform sampler2D tex;uniform vec3 lit;varying vec4 c;varying vec3 ad;varying vec4 rt;void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;if(r>1.)discard;vec2 q=vec2(u.x*rt.x-u.y*rt.y,u.x*rt.y+u.y*rt.x)*.7+.5;float n=texture2D(tex,q*.5+rt.zw).r;if(ad.x>.5){float core=pow(1.-r,1.7),a=ad.y>1.6?mix(core,core*n*2.2,.75):core;vec3 k=mix(c.rgb*vec3(1.,.4,.18),c.rgb,smoothstep(.1,.7,c.a*(1.2-r)));gl_FragColor=vec4(k*a*c.a*2.2,0.);}else{float a=smoothstep(1.,.35,r)*smoothstep(.18,.62,n)*c.a;gl_FragColor=vec4(c.rgb*lit*(.55+.7*n)*a,a);}}'});
 parts.mesh=new THREE.Points(pg,parts.mat);parts.mesh.frustumCulled=false;parts.mesh.renderOrder=3;scene.add(parts.mesh);
 skyDome=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{k2:{value:0},a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Color()},d:{value:new V3(-.55,.16,-1).normalize()},uT},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 a,b,s,d;uniform float uT,k2;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(p);float t=clamp(v.y*1.7,0.,1.);vec3 c=mix(a,b,pow(t,.65));float k=dot(v,d);c+=s*(pow(max(k,0.),24.)*.5);c+=s*mix(2.2,.75,k2)*smoothstep(mix(.9982,.99905,k2),mix(.9990,.9994,k2),k);vec2 q=v.xz/(abs(v.y)+.18)*1.4+uT*.012;float cl=n(q*1.2)*.5+n(q*2.7)*.27+n(q*6.)*.15+n(q*13.)*.08;c=mix(c,mix(a*1.12,b,.35),smoothstep(.45,.8,cl)*.8*smoothstep(-.02,.12,v.y));gl_FragColor=vec4(c,1.);}`}));skyDome.renderOrder=-2;scene.add(skyDome);initPost(low)}

/* soft cloudy sprites for smoke and fire */
function puffTexture(){const N=256,d=new Uint8Array(N*N*4),h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=.5,f=.045;for(let o=0;o<4;o++){v+=a*n(x*f+(x>127?90:0),y*f+(y>127?70:0));a*=.5;f*=2.1}const c=clamp((v-.22)*1.75,0,1)*255;const i=(y*N+x)*4;d[i]=d[i+1]=d[i+2]=c;d[i+3]=255}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

/* ----- film pass: glow around bright things, colour, soft edges ----- */
const post={};
function initPost(low){const LV=low?3:5;post.lv=LV;
 const q=new THREE.PlaneGeometry(2,2);post.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);post.sc=new THREE.Scene();post.mesh=new THREE.Mesh(q);post.mesh.frustumCulled=false;post.sc.add(post.mesh);
 const M=(f,u,o={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,depthTest:false,depthWrite:false,...o});
 post.down=M('varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(14.));if(!(c.r+c.g+c.b<60.))c=vec3(0.);if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.25,2.8,l);}return c;}void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(1.,1.))+g(vec2(-1.,1.))+g(vec2(1.,-1.))+g(vec2(-1.,-1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}});
 post.up=M('varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.25;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(t,v+vec2(cos(a),sin(a))*px*1.4).rgb*.09375;}gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new THREE.Vector2()}},{blending:THREE.AdditiveBlending,transparent:true});
 post.out=M(`varying vec2 v;uniform sampler2D t,b;uniform float ex,uT,bl;uniform vec3 tint;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*bl;vec2 q=v-.5;c*=ex*(1.-dot(q,q)*.75);c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);c=mix(c*mix(vec3(.93,.97,1.06),tint,l),c,.55);c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(v*uT+v,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},ex:{value:1},bl:{value:.55},uT,tint:{value:new THREE.Color(1.05,1,.93)}});
 post.low=low}
let tiny=false;
/* lighter drawing for slower phones and laptops */
function setQuality(low){post.low=low;post.lv=low?3:5;if(low)delete uMat.defines.DETAIL;else uMat.defines.DETAIL='';uMat.needsUpdate=true;R.shadowMap.enabled=!tiny;const n=low?1024:2048;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}for(const k in kinds)kinds[k].mesh.material=uMat;if(ground)ground.material.needsUpdate=true;if(sea&&sea.visible)makeSea();W=0}
function sizePost(){for(const k of['rt',...Array(6).keys()])if(post[k]){post[k].dispose();post[k]=null}const w=Math.round(W*PR),h=Math.round(H*PR),o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};
 if(post.low)post.rt=new THREE.WebGLRenderTarget(w,h,o);else{post.rt=new THREE.WebGLMultisampleRenderTarget(w,h,o);post.rt.samples=4}for(let i=0;i<post.lv;i++)post[i]=new THREE.WebGLRenderTarget(Math.max(2,w>>i+1),Math.max(2,h>>i+1),{...o,depthBuffer:false})}
function pass(mat,to,clear){post.mesh.material=mat;R.setRenderTarget(to);R.autoClear=clear;R.render(post.sc,post.cam);R.autoClear=true}
function renderFrame(){R.setRenderTarget(post.rt);R.render(scene,cam);const D=post.down.uniforms,U=post.up.uniforms;let src=post.rt;for(let i=0;i<post.lv;i++){D.t.value=src.texture;D.px.value.set(1/src.width,1/src.height);D.first.value=i?0:1;pass(post.down,post[i],true);src=post[i]}for(let i=post.lv-1;i>0;i--){U.t.value=post[i].texture;U.px.value.set(1/post[i].width,1/post[i].height);pass(post.up,post[i-1],false)}post.out.uniforms.t.value=post.rt.texture;post.out.uniforms.b.value=post[0].texture;pass(post.out,null,true)}

/* ----- the land: colour and lava map for the whole field, plus close-up stones, grass, sand or snow ----- */
const P2=(()=>{const p=new Uint8Array(512),r=mul(7);for(let i=0;i<256;i++)p[i]=i;for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<256;i++)p[i+256]=p[i];return p})();
function vn(x,y,per){let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const w=per||256;i=(i%w+w)%w;j=(j%w+w)%w;const i1=(i+1)%w,j1=(j+1)%w,h=(p,q)=>P2[(P2[p&255]+q)&255]/255;return(h(i,j)*(1-a)+h(i1,j)*a)*(1-b)+(h(i,j1)*(1-a)+h(i1,j1)*a)*b}
const f2=(x,y,o,per)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y,per);t+=a;a*=.5;x*=2;y*=2;if(per)per*=2}return s/t};
/* distance to the nearest crack between random stones */
function cells(x,y,per){const X=Math.floor(x),Y=Math.floor(y);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=((X+i)%per+per)%per,q=((Y+j)%per+per)%per,h=P2[(P2[p&255]+q)&255],g=P2[(P2[(p+91)&255]+q)&255],d=hyp(X+i+h/255-x,Y+j+g/255-y);if(d<a){b=a;a=d;id=h}else if(d<b)b=d}return[b-a,a,id]}
const DET={};
function detail(t){if(DET[t])return DET[t];const N=512,h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let z;
  if(t==='grass'){z=f2(u*90,v*22,2,2)*0+vn(u*96+vn(u*8,v*8,8)*5,v*28,0)*0;const w=vn(u*8,v*8,8)*3;z=.55*vn(u*128,v*78+w,0)+.45*vn(u*70+w,v*128,0);z=.5*z+.5*f2(u*8,v*8,5,8)}
  else if(t==='sand'){const w=f2(u*4,v*4,3,4)*2.4;z=.42+.16*Math.sin((v*18+w)*TAU)*(.4+f2(u*6,v*6,2,6))+.42*f2(u*32,v*32,4,32)-.1}
  else if(t==='snow'){z=.62*f2(u*5,v*5,5,5)+.2*f2(u*64,v*64,2,64)+.1}
  else if(t==='gravel'){const c=cells(u*46,v*46,46),d=cells(u*110,v*110,110);z=.22+.42*f2(u*7,v*7,6,7)+Math.min(1,c[0]*2.6)*(c[2]>205?.32:.02)+Math.min(1,d[0]*2)*.13}
  else{const wx=f2(u*6,v*6,3,6)*.9,c=cells(u*9+wx,v*9+wx*.7,9);z=Math.min(1,c[0]*4.5)*.5+(c[2]/255)*.12+.42*f2(u*14,v*14,5,14)}h[y*N+x]=z}
 const o=new Uint8Array(N*N*4),at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,s=5;o[i]=clamp(128+(at(x-1,y)-at(x+1,y))*s*127,0,255);o[i+1]=clamp(128+(at(x,y-1)-at(x,y+1))*s*127,0,255);o[i+2]=clamp(h[y*N+x],0,1)*255;o[i+3]=255}
 const x=new THREE.DataTexture(o,N,N,THREE.RGBAFormat);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.magFilter=THREE.LinearFilter;x.minFilter=THREE.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());x.needsUpdate=true;return DET[t]=x}
function landMap(b,seed){const N=640,o=new Uint8Array(N*N*4),A=lin(b.a),B=lin(b.b),C=lin(b.c),q=seed*3.7%200,cr=[],rs=mul(seed);for(let i=0;i<26;i++)cr.push([rs()*200-100,rs()*200-100,1.4+rs()*3.4]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=(x/N-.5)*240,Z=(y/N-.5)*240,i=(y*N+x)*4;const n1=f2(X*.045+q,Z*.045+q,4),n2=f2(X*.16+q*2,Z*.16+9,3);let k=clamp((n1-.36)*3.6,0,1),m=clamp((n2-.52)*4.5,0,1)*.75,r=A.r+(B.r-A.r)*k,g=A.g+(B.g-A.g)*k,l=A.b+(B.b-A.b)*k;r+=(C.r-r)*m;g+=(C.g-g)*m;l+=(C.b-l)*m;let d=.8+.4*n2,lava=0;
  for(const c of cr){const e=hyp(X-c[0],Z-c[1])/c[2];if(e<1.6)d*=e<1?.42+.3*e:1-.28*(1.6-e)/.6*(e<1.15?-.5:1)}
  if(b.lava){const wx=f2(X*.09+q,Z*.09,3)*7,e=cells((X+wx)*.052+50,(Z+wx*.8)*.052+50,256)[0],w=.028+.05*f2(X*.05+3,Z*.05+q,2)-.018;lava=clamp(1-e/w,0,1);d*=.35+.65*clamp(e/.16,0,1)}
  const s=v=>Math.sqrt(clamp(v*d,0,1))*255;o[i]=s(r);o[i+1]=s(g);o[i+2]=s(l);o[i+3]=lava*255}
 const t=new THREE.DataTexture(o,N,N,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const LAND={sunset:['sand',.95,.35],works:['gravel',.88,.6],coast:['sand',.95,.5],peace:['gravel',.9,.4],fallen:['gravel',.9,.55],city:['gravel',.9,.5],forest:['grass',.95,.6],desert:['sand',.92,.6],ice:['snow',.62,.42],ash:['rock',.85,.95],hell:['rock',.8,1]};
function landMat(b,id,seed){const m=new THREE.MeshStandardMaterial({roughness:.9}),L=LAND[id];m.userData.map=landMap(b,seed);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT,tA:{value:m.userData.map},tD:{value:detail(L[0])},uS:{value:b.sea?1:0},uL:{value:new V3(L[1],L[2],['city','works','peace','fallen'].includes(id)?1:0)},uV:{value:b.toxic?1:0},uCap:{value:b.dusk?.12:99}});
  s.vertexShader='varying vec3 wP;varying vec3 wN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;wN=normal;');
  s.fragmentShader='uniform sampler2D tA,tD;uniform vec3 uL;uniform float uT,uV,uS,uCap;varying vec3 wP;varying vec3 wN;float lav=0.,lrg=0.;vec2 dn=vec2(0.);\n'+NOISE+s.fragmentShader
  .replace('#include <map_fragment>',`vec4 mc=texture2D(tA,wP.xz/240.+.5);vec3 d1=texture2D(tD,wP.xz/7.).rgb,d2=texture2D(tD,vec2(wP.z,-wP.x)/23.+.37).rgb;float hh=d1.b*.6+d2.b*.4;vec3 gc=mc.rgb*mc.rgb;dn=(d1.xy-.5)*1.5+(d2.xy-.5)*1.2;
   lrg=uL.x;if(uL.z>.5){vec2 a=abs(vec2(wP.x,wP.z));vec2 a2=abs(vec2(wP.x+46.,wP.z-48.));float ed=(hh-.5)*1.6+(n3(wP*.6)-.5)*1.6;float rd=max(smoothstep(.3,-.3,min(a.x,a.y)-4.6+ed),smoothstep(.3,-.3,min(a2.x,a2.y)-3.8+ed));float rx=a.x<a.y?wP.x:wP.z,ry=a.x<a.y?wP.z:wP.x;float ln=smoothstep(.17,.1,abs(rx))*step(.45,fract(ry/5.))*step(5.5,max(a.x,a.y))*smoothstep(.35,.55,n3(wP*1.7)+hh*.3);float ck=smoothstep(.03,.0,abs(n3(wP*.45+4.)-.5))*.6;vec3 as=vec3(.052,.050,.052)*(.65+.8*d1.b)*(1.-ck);as=mix(as,vec3(.55,.43,.2),ln*.7);gc=mix(gc,as,rd);dn*=1.-.55*rd;lrg=mix(lrg,.78,rd);}
   gc*=.42+1.05*smoothstep(.12,.85,hh);if(uS>.5){float sh=-29.+3.*sin(wP.x*.07)+1.5*sin(wP.x*.17+1.);float d=wP.z-sh;float wet=1.-smoothstep(-.5,3.2+sin(uT*.55+wP.x*.05)*1.1,d);gc*=1.-.5*wet;lrg=mix(lrg,.32,wet*.85);dn*=1.-.7*wet;float g=smoothstep(8.,24.,d+(n3(wP*.13)-.5)*22.);gc=mix(gc,vec3(.095,.115,.042)*(.6+.9*hh),g);}float steep=1.-wN.y;gc*=1.-.5*smoothstep(.05,.4,steep);lav=mc.a;diffuseColor.rgb=gc;`)
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(uCap));')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(lrg-(hh-.5)*.25,.1,1.);')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(wN+vec3(dn.x,0.,dn.y)*uL.y*2.),0.)).xyz);')
  .replace('#include <emissivemap_fragment>','if(lav>.01){float f=n3(vec3(wP.xz*.9,uT*.35))*.6+n3(vec3(wP.xz*2.7+uT*.2,uT*.6))*.4;float c=smoothstep(.12,.95,lav+(hh-.5)*.7);totalEmissiveRadiance+=mix(vec3(.55,.03,.0),vec3(2.6,.72,.10),c*c*(.45+.8*f))*c*(1.-uV)+mix(vec3(.03,.22,.0),vec3(.55,1.7,.12),c*c*(.45+.8*f))*c*uV;diffuseColor.rgb*=1.-c;}')};return m}
let pm,envRT,envScene;
function reflect3(b,dark){if(!pm){pm=new THREE.PMREMGenerator(R);envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:null},b:{value:null},g:{value:null},s:{value:null},k:{value:1}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,g,s;uniform float k;void main(){vec3 v=normalize(p);vec3 c=v.y>0.?mix(a,b,pow(v.y,.6)):mix(a*.5,g,min(1.,-v.y*3.));c+=s*6.*smoothstep(.9,.99,dot(v,normalize(vec3(-.5,.75,-.4))));c+=s*.7*smoothstep(.5,1.,dot(v,normalize(vec3(.7,.3,.6))));gl_FragColor=vec4(c*k,1.);\n#include <encodings_fragment>\n}'})))}
 const u=envScene.children[0].material.uniforms;u.a.value=lin(dark?'#2c365e':b.sky);u.b.value=lin(dark?'#141a30':b.top);u.g.value=lin(b.b);u.s.value=lin(dark?'#5a6aa8':b.sun);u.k.value=dark?.55:1;if(envRT)envRT.dispose();const tm=R.toneMapping,oe=R.outputEncoding;envRT=pm.fromScene(envScene,.03);R.toneMapping=tm;R.outputEncoding=oe;return envRT.texture}
/* city blocks around the field: buildings and factories set along the streets, trees and cars between them */
function town(b,rs,hub){const near=hub?17:64;for(let gx=-6;gx<=6;gx++)for(let gz=-7;gz<=(hub?-1:6);gz++){const x=gx*18+(gx<0?-3:3)*(gx?1:0),z=gz*18+(gz<0?-3:3)*(gz?1:0),q=hyp(x,z);if(q<near||q>(hub?128:98)||Math.abs(x)<9||hub&&z>-24||Math.abs(z)<9&&!hub)continue;const y=landY(x,z)-.25,u=rs(),ro=(Math.abs(x)<Math.abs(z)?(z>0?Math.PI:0):(x>0?-Math.PI/2:Math.PI/2));
  if(u<(b.town===2?.46:.17))props.push(['factory',x,y,z,ro,.95]);else if(u<(b.town===2?.62:.66))props.push([['tower','tower2','tower3'][rs()*3|0],x,y,z,ro,1+rs()*.35]);else if(u<.76)props.push(['ruin',x,y,z,rs()*TAU,1.9]);else for(let i=0;i<7;i++)props.push(['tree',x+(rs()-.5)*14,y,z+(rs()-.5)*14,rs()*TAU,1+rs()*.6]);
  for(let i=0;i<2;i++)props.push(['tree',x+(rs()<.5?-9:9),y,z+(rs()-.5)*14,rs()*TAU,.9+rs()*.5]);props.push([rs()<.5?'sedan':'suv',x+(rs()-.5)*8,y+.1,z+(z>0?-9:9),Math.PI/2,1.1,PAINTS[rs()*PAINTS.length|0]])}
 const L=hub?5.9:8.2;for(let i=-5;i<=5;i++){const t=i*11;if(Math.abs(t)<8||hub&&t>-9)continue;if(!hub||t<-9)props.push(['lamp',-L,0,t,0,1],['lamp',L,0,t+5,Math.PI,1]);if(!hub)props.push(['lamp',t,0,-L,-Math.PI/2,1])}
 if(hub)for(let i=0;i<7;i++)props.push(['tree',(i%2?-1:1)*(13+rs()*9),0,-13-rs()*14,rs()*TAU,1+rs()*.4],[i%2?'sedan':'suv',(i%2?-1:1)*(8.5+rs()*2),0,-15-i*6,(rs()-.5)*.2,1.12,PAINTS[i]])}
function world(n,hub){
 const spot=typeof n==='string',d=spot?{biome:n}:LEVELS[n-1];const key=n+(hub?'h':'b')+(hub==='title');if(worldKey===key)return;worldKey=key;corpses=[];
 if(spot)n={peace:31,fallen:32}[n]||33;const b=BIOMES[d.biome],dark=d.dark&&!hub,rs=mul(n*77+5);
 if(ground){scene.remove(ground);ground.material.userData.map.dispose();ground.material.dispose();ground.geometry.dispose()}
 const g=new THREE.PlaneGeometry(240,240,120,120).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hyp(x,z),k=clamp((r-60)/40,0,1);const m=f2(x*.05+n*3+40,z*.05+40,4);p.setY(i,b.sea&&z<shoreZ(x)?seaY(x,z):b.sea&&z<-12?k*k*2:(f2(x*.12+9,z*.12+9,2)-.5)*.0+k*k*(m*26-3+(1-Math.abs(f2(x*.03+7,z*.03+n+40,3)*2-1))*9)*(b.town?.16:hub&&z>-8?.12:hub?1.25:.8))}g.computeVertexNormals();
 ground=new THREE.Mesh(g,landMat(b,d.biome,n*31+7));ground.receiveShadow=true;scene.add(ground);
 if(sea)sea.visible=!!b.sea;if(b.sea){makeSea();sea.cap.value=b.dusk?.5:99}
 const mist=new THREE.Color(b.sky).convertSRGBToLinear();scene.fog=new THREE.Fog(mist.multiplyScalar(dark?.03:.62),hub?34:dark?24:44,hub?175:dark?62:125);
 skyDome.material.uniforms.k2.value=b.dusk?1:0;skyDome.material.uniforms.d.value.set(...(b.dusk?[.2,.075,-1]:[-.55,.16,-1])).normalize();for(const[k,c]of[['a',b.sky],['b',b.top],['s',b.sun]])skyDome.material.uniforms[k].value.copy(lin(c));
 scene.environment=reflect3(b,dark);uMat.envMapIntensity=dark?.9:.75;ground.material.envMapIntensity=dark?.6:.5;
 sun.color.copy(lin(dark?'#7a90d8':b.sun));sun.intensity=dark?1.1:b.dusk?1.9:2.7;hemi.color.copy(lin(dark?'#3c4a80':b.sky)).lerp(new THREE.Color(1,1,1),dark?0:.35);hemi.groundColor.copy(lin(dark?'#16121e':b.amb));hemi.intensity=dark?.35:.4;lamp.intensity=dark?5:0;rimU.value.copy(lin(dark?'#8fa0e0':b.sun));parts.mat.uniforms.lit.value.copy(lin(b.sun)).multiplyScalar(dark?.3:.9);
 props=[];const ks=b.props;for(let i=0;i<(hub?120:120);i++){const a=rs()*TAU,q=(hub?24:61)+rs()*(hub?58:32);const x=Math.cos(a)*q,z=Math.sin(a)*q;if(hub&&(z>-6||Math.abs(x)<15&&z>-60))continue;const k=ks[rs()*ks.length|0];if(b.sea&&z<shoreZ(x)+2||b.town&&i%3)continue;props.push([k,x,landY(x,z)-.15,z,rs()*TAU,1+rs()*(hub?.7:.6)])}
 if(b.sea&&!b.dusk){props.push(['ship',34,-1.1,-86,1.15,1],['ship',-62,-1.1,-128,1.9,1],['boat',-26,-.55,shoreZ(-26)-6,.7,1.1],['boat',21,-.1,shoreZ(21)+1.2,2.5,1.1]);for(let i=0;i<9;i++){const x=(rs()-.5)*100;props.push(['palm',x,0,shoreZ(x)+(hub?6:38)+rs()*22,rs()*TAU,.9+rs()*.5])}}
 if(b.town&&hub!=='cut')town(b,rs,hub);
 if(['forest','desert','ice','city','works','coast'].includes(d.biome))for(let i=0;i<(d.biome==='forest'?420:170);i++){const a=rs()*TAU,q=Math.sqrt(rs())*58,x=Math.cos(a)*q,z=Math.sin(a)*q;if(b.town&&Math.min(Math.abs(x),Math.abs(z))<5||hub&&hyp(x,z+3)<9||b.sea&&z<shoreZ(x)+9)continue;props.push(['tuft',x,0,z,rs()*TAU,.7+rs()*.9,{forest:rs()<.5?'#6f8440':'#8d9450',desert:'#b59a62',ice:'#a9b3ae',city:'#8a8258',coast:'#8a8f52',works:'#7a7450'}[d.biome]])}
 for(let i=0;i<46;i++){const a=rs()*TAU,q=6+Math.sqrt(rs())*52;props.push(['rock',Math.cos(a)*q,-.06,Math.sin(a)*q,rs()*TAU,.1+rs()*.2])}
 if(!hub&&G)for(const o of G.obst){const k=o.k||ks[o.s*ks.length|0];props.push([k,o.x,0,o.z,o.a,o.sc||o.r/1.55,o.tint])}}
function landY(x,z){const g=ground.geometry.attributes.position,i=clamp(Math.round((x+120)/2),0,120),j=clamp(Math.round((z+120)/2),0,120);return g.getY(j*121+i)}

/* ----- the fallen: bodies drop, lie still, then sink away ----- */
let corpses=[];
/* ----- the ocean: rolling waves, clear shallows, foam on the sand ----- */
let sea;
function makeSea(){if(!sea){const g=new THREE.PlaneGeometry(300,150,110,70).rotateX(-Math.PI/2);const m=new THREE.MeshStandardMaterial({roughness:.09,metalness:0,transparent:true,depthWrite:false});const U={uT,uCap:{value:99},uD:{value:lin('#0d3f56').clone()},uS2:{value:lin('#2f7d80').clone()}};
  const SH='float shore(float x){return -29.+3.*sin(x*.07)+1.5*sin(x*.17+1.);}\n';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
   s.vertexShader='uniform float uT;varying vec3 wP;\n'+SH+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec3 w=(modelMatrix*vec4(position,1.)).xyz;float dp=clamp((shore(w.x)-w.z)*.11,0.,3.);transformed.y+=(sin(w.z*.32+uT*1.25+sin(w.x*.08)*1.6)*.5+sin(w.z*.19-w.x*.13+uT*.8)*.35+sin(w.x*.31+uT*1.1)*.2)*dp*.17+sin(uT*.55+w.x*.05)*.05;wP=w+vec3(0.,transformed.y,0.);');
   s.fragmentShader='uniform float uT,uCap;uniform vec3 uD,uS2;varying vec3 wP;\n'+SH+NOISE+`float wv(vec2 p){return n3(vec3(p*vec2(.34,.62)+vec2(uT*.10,uT*.36),uT*.22))*.55+n3(vec3(p*vec2(1.1,1.5)-vec2(uT*.22,-uT*.4),uT*.35))*.3\n#ifdef DETAIL\n+n3(vec3(p*3.1+uT*.3,uT*.6))*.13\n#endif\n;}\n`+s.fragmentShader
    .replace('#include <color_fragment>',`float d=shore(wP.x)-wP.z;float dep=clamp(d*.11,0.,6.);float far=clamp(length(wP-cameraPosition)/120.,0.,1.);float e=.12+far*.7;float h0=wv(wP.xz),hx=wv(wP.xz+vec2(e,0.)),hz=wv(wP.xz+vec2(0.,e));vec3 wn=normalize(vec3((h0-hx)/e*.55*(1.-far*.6),1.,(h0-hz)/e*.55*(1.-far*.6)));
     vec3 cw=mix(uS2,uD,smoothstep(.15,2.6,dep));cw+=uS2*smoothstep(.58,.8,h0)*.35*smoothstep(.2,1.,dep);
     float run=sin(uT*.55+wP.x*.05)*1.1;float lace=n3(vec3(wP.xz*1.5+vec2(uT*.12,0.),uT*.25))*.6+n3(vec3(wP.xz*4.,uT*.5))*.4;float fo=smoothstep(2.6,.0,abs(d+run*.6-.3))*smoothstep(.36,.62,lace+.12);float br=fract((d-uT*1.05)/8.5+n3(vec3(wP.x*.09,0.,3.))*1.4);fo=max(fo,smoothstep(.13,.0,abs(br-.12))*smoothstep(15.,5.,d)*step(0.,d)*smoothstep(.40,.62,lace+.1)*.9);fo=max(fo,smoothstep(.72,.86,h0+far*.02)*smoothstep(1.2,3.,dep)*.5*(1.-far));
     diffuseColor.rgb=mix(cw,vec3(.82,.86,.86),fo);diffuseColor.a=max(clamp(.18+dep*1.05,0.,.97)*smoothstep(-1.4-run,.6-run,d),fo*.95);`)
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(uCap));').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.10+far*.16,.8,fo);').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(wn,0.)).xyz);')};
  sea=new THREE.Mesh(g,m);sea.cap=U.uCap;sea.position.set(0,-.1,-96);sea.receiveShadow=true;sea.renderOrder=1;scene.add(sea)}
 sea.visible=true;sea.material.envMapIntensity=1.1;const lo=!!post.low;if(sea.lo!==lo){sea.lo=lo;if(lo)delete sea.material.defines.DETAIL;else sea.material.defines.DETAIL='';sea.material.needsUpdate=true}}
const wade=(x,z)=>G&&G.sea?seaY(x,z):0;
function addCorpse(k,o,s,tint,tw){if(!MODELS[k]||corpses.length>70)return;const h=G.hero,a=Math.atan2(o.x-h.x,o.z-h.z);corpses.push({k,x:o.x,y:o.y||0,z:o.z,rot:o.rot||0,s,tint,tw,t:0,ph:o.ph||0,d:o.boss?5:2.6,dir:Math.cos(ang(a-(o.rot||0)))>0?1:-1,sl:o.boss?1.3:.62,vx:Math.sin(a)*rnd(1,4),vz:Math.cos(a)*rnd(1,4),r:rnd(-.35,.35),vy:0})}
function drawCorpses(dt){for(const c of corpses){c.t+=dt;const f=clamp(c.t/c.sl,0,1),e=f*f*(1.6-.6*f),slow=Math.exp(-c.t*4);c.x+=c.vx*slow*dt;c.z+=c.vz*slow*dt;if(c.y>0){c.vy-=22*dt;c.y=Math.max(0,c.y+c.vy*dt)}const sink=clamp((c.t-c.d+1)/1,0,1);const flat=1.5*e+(f<1?0:Math.sin(Math.min(1,(c.t-c.sl)*5)*Math.PI)*-.07);put(c.k,c.x,c.y+.12*e*c.s-sink*sink*1.3*c.s,c.z,c.rot,c.s,c.ph,.25*(1-f),0,c.t<.1?.5:0,c.tint,c.dir*flat*-1,c.r*e,(c.tw??1)%2,Math.floor((c.tw??1)/2))}corpses=corpses.filter(c=>c.t<c.d)}
let shake=0,camX=0,camZ=0,dist=1,fxRings=[],texts=[];
function size(){const w=innerWidth,h=innerHeight;if(w===W&&h===H)return;W=w;H=h;PR=Math.min(devicePixelRatio||1,tiny?.75:APP.S&&APP.S.low?1:1.5);R.setPixelRatio(PR);R.setSize(W,H,false);cam.aspect=W/H;ov.width=W*PR;ov.height=H*PR;sizePost()}
function flush(dt){
 for(const k in kinds){const o=kinds[k];o.mesh.count=o.n;o.mesh.visible=o.n>0;if(o.n){o.mesh.instanceMatrix.needsUpdate=true;o.A.needsUpdate=true;o.T.needsUpdate=true}o.n=0}
 rays.mesh.count=rays.n;rays.mesh.instanceMatrix.needsUpdate=true;rays.mesh.instanceColor.needsUpdate=true;rays.n=0;
 decals.mesh.count=decals.n;decals.mesh.instanceMatrix.needsUpdate=true;decals.P.needsUpdate=decals.C.needsUpdate=true;decals.n=0;
 const P=parts.pos.array,C=parts.col.array,Z=parts.sz.array;for(let i=0;i<NP;i++){const im=i>=NP-400;if(im&&i-(NP-400)>=gl){Z[i*2]=0;C[i*4+3]=0;continue}
  if(!im){if(PT.t[i]<=0){Z[i*2]=0;C[i*4+3]=0;continue}PT.t[i]-=dt;PT.vy[i]-=PT.gr[i]*dt;PT.x[i]+=PT.vx[i]*dt;PT.y[i]+=PT.vy[i]*dt;PT.z[i]+=PT.vz[i]*dt;if(PT.y[i]<.1&&PT.gr[i]){PT.y[i]=.1;PT.vy[i]*=-.35;PT.vx[i]*=.6;PT.vz[i]*=.6}}
  const l=im?1:clamp(PT.t[i]/PT.d[i],0,1);P[i*3]=PT.x[i];P[i*3+1]=PT.y[i];P[i*3+2]=PT.z[i];C[i*4]=PT.r[i];C[i*4+1]=PT.g[i];C[i*4+2]=PT.b[i];C[i*4+3]=im?PT.grow[i]:l*(PT.add[i]?1:.55);Z[i*2]=PT.s[i]*(im?1:PT.add[i]?.4+.6*l:1+PT.grow[i]*(1-l));Z[i*2+1]=PT.add[i]}
 parts.pos.needsUpdate=parts.col.needsUpdate=parts.sz.needsUpdate=true;gl=0;parts.mat.uniforms.h.value=H*PR/(2*Math.tan(cam.fov*Math.PI/360))*1.4;
 renderFrame()}
const far=(x,z,m=0)=>Math.abs(x-camX)>30*dist*Math.max(1,W/H*.62)+m||z<camZ-34*dist-m||z>camZ+15*dist+m;
function drawProps(near){let i=0;for(const p of props){if(near&&far(p[1],p[3],p[0]==='tuft'||p[5]<.4?0:/tower|factory|bus/.test(p[0])?16:7))continue;if(APP.S.low&&p[0]==='tuft'&&i++%2)continue;put(p[0],p[1],p[2],p[3],p[4],p[5],p[1]*.7,.12,0,0,p[6]||null);if(p[0]==='factory'&&Math.random()<.16){const c=Math.cos(p[4]),s=Math.sin(p[4]);for(const[x,z,h]of[[-4.6,-7.2,17.6],[-1.2,-7.4,15.6]])if(Math.random()<.6)puff(p[1]+(x*c+z*s)*p[5],p[2]+h*p[5],p[3]+(-x*s+z*c)*p[5],rnd(.6,1.6),rnd(1.4,2.4),rnd(-.3,.3),4,rnd(2.4,3.6),'#8a8680',0,-.1,2)}}}
function putVehicle(k,x,y,z,rot,aim,col,ph,mv,fl,bank=0,s=1.12){
 const bob=VEHICLES[k].fly?Math.sin(uT.value*2.4)*.25:0;
 if(k==='tank'){put('tank',x,y,z,rot,s,ph,mv,0,fl,col);put('tankTop',x,y,z,aim,s,0,0,0,fl,col)}
 else if(k==='mech'){put('mech',x,y,z,rot,s*1.1,ph*.45,mv,0,fl,col);put('mechTop',x,y+Math.abs(Math.sin(ph*.45))*.2*mv,z,aim,s*1.1,0,0,0,fl,col)}
 else put(k,x,y+bob,z,k==='heli'?aim:rot,s*(k==='jet'?1:1),ph,mv,0,fl,col,k==='heli'?mv*.16:0,k==='jet'?-bank*.9:0)}

const TIER=['#7ff0e4','#7ff0e4','#8fd0ff','#ffb45e','#c98bff','#ff7ab0','#ffe07a'];
function drawBattle(dt){
 HI=0;
 const h=G.hero,T=uT.value,col=G.S.color,v=h.veh;world(G.n);skyDome.visible=false;
 handleEvents();
 // camera
 const por=H>W?1.42:1,want=(v?v.d.fly?1.3:1.14:1)*(G.bosses.some(b=>!b.dead)?1.12:1)*por;dist+=(want-dist)*Math.min(1,2*dt);
 const lx=h.x*.94+(h.vx||0)*.12,lz=h.z*.94+(h.vz||0)*.12;camX+=(lx-camX)*Math.min(1,7*dt);camZ+=(lz-camZ)*Math.min(1,7*dt);shake=Math.max(0,shake-dt*2.2);const sh=APP.calm?0:shake*shake*1.1;
 cam.fov=42;cam.clearViewOffset();cam.aspect=W/H;cam.position.set(camX+rnd(-sh,sh),18.8*dist+rnd(-sh,sh),camZ+16.6*dist);cam.lookAt(camX,0,camZ+.5);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sun.position.set(camX-26,46,camZ-20);sun.target.position.set(camX,0,camZ);sun.target.updateMatrixWorld();lamp.position.set(h.x,7,h.z+1);
 drawProps(true);drawCorpses(dt);decal(4,0,.05,0,AR+1.6,AR+1.6,0,'#ff5a3a',0,.1);
 // hero
 const s=1.42;
 if(!h.dead){if(!v){const at=h.swing>0?h.swing/.22:0,bl=h.inv>0&&h.dash<=0&&!h.spin&&(T*14%2<1)&&G.state==='play'?.25:0;put(G.S.hero,h.x,h.y+Math.abs(Math.sin(h.ph))*.08*h.mv,h.z,h.rot,s,h.ph,h.mv,at,Math.max(bl,h.fl>0?.4:0),col,0,0,.2);
   decal(4,h.x,.07,h.z,1.5,1.5,0,'#fff3d0',0,.9);const wt=G.S.gear.weapon;if(wt>1)glow(h.x+Math.sin(h.rot)*.9,h.y+1.3,h.z+Math.cos(h.rot)*.9,1.1+wt*.05,TIER[Math.min(6,wt/2|0)],.35)}
  else{putVehicle(v.k,h.x,h.y,h.z,v.rot,h.rot,col,h.ph,h.mv,h.fl>0?.4:0,v.bank||0);decal(4,h.x,.07,h.z,2.6,2.6,0,'#fff3d0',0,.7);if(v.d.fly){decal(3,h.x,.06,h.z,2.6,2.6,0,'#000',0,.6);if(v.k==='jet')puff(h.x-Math.sin(v.rot)*4,h.y+1.1,h.z-Math.cos(v.rot)*4,0,0,0,.35,1.2,'#9fd8ff')}else if(h.mv>.4&&Math.random()<.5)puff(h.x-Math.sin(v.rot)*2,.5,h.z-Math.cos(v.rot)*2,rnd(-1,1),1.4,rnd(-1,1),.7,1.4,LEVELS[G.n-1].biome==='ice'?'#eef6fa':'#a89684',0,0,1.2)}
  if(h.horn>0){decal(3,h.x,.06,h.z,5,5,0,'#ff9a3a',0,.7)}
  if(h.astral>0){decal(3,h.x,.06,h.z,7,7,0,'#ffd880',0,.4);glow(h.x,h.y+1.6,h.z,4.5,'#ffd070',.22)}
  if(h.halo)decal(4,h.x,h.y+3.1,h.z,.7,.7,0,'#ffe07a',0,1);
  const nb=boon('orbit');for(let j=0;j<nb;j++){const q=(h.oa||0)+j/nb*TAU;put('orb',h.x+Math.cos(q)*5,1.2,h.z+Math.sin(q)*5,-q+Math.PI,1.3)}
  if(h.slow>0&&Math.random()<.4)puff(h.x+rnd(-1,1),rnd(.3,2),h.z,0,.5,0,.5,.5,'#bfeaff')}
 if(G.sword&&G.sword.cur!==undefined){put('giant',h.x,2.2,h.z,G.sword.cur,1);for(let i=0;i<5;i++){const q=rnd(4,25);puff(h.x+Math.sin(G.sword.cur)*q,2.2,h.z+Math.cos(G.sword.cur)*q,0,rnd(0,4),0,.6,1.6,'#ffd27a')}decal(5,h.x,1.6,h.z,26,26,G.sword.a,'#ffe09a',1-G.sword.t/G.sword.dur*.0,.5)}
 for(const z of G.zones)if(z.k==='dome'){decal(4,z.x,.08,z.z,z.r,z.r,0,'#8ff0ff',0,1);decal(3,z.x,.07,z.z,z.r*1.1,z.r*1.1,0,'#4fd0e0',0,.5);for(let i=0;i<26;i++){const a=i*2.4+T*.6,y=(i%6)/6,q=Math.sqrt(1-y*y)*z.r;glow(z.x+Math.cos(a)*q,y*z.r*.8+.3,z.z+Math.sin(a)*q,.8,'#8ff0ff',Math.min(.8,z.t))}}
 // army
 for(const a of G.allies){decal(3,a.x,.05,a.z,a.r*1.7,a.r*1.7,0,'#000',0,.5);const s=a.beast?1.15*a.scale:1.2;put(a.k,a.x,(a.y||0)+(a.fly?Math.sin(T*3+a.i)*.25:Math.abs(Math.sin(a.ph))*.07*a.mv),a.z,a.rot,s*(a.k==='btank'?1.1:1),a.ph,a.mv,a.at>0?a.at/.2:0,a.fl>0?.14:0,col,0,0,1,a.beast?0:a.i%5);decal(4,a.x,.06,a.z,a.r+.3,a.r+.3,0,col,0,.75)}
 // people to save, and the truck that takes them away
 const ev8=G.evac;if(ev8){put('truck',ev8.x,0,ev8.z,ev8.rot,1.15,0,0,0,0,col);decal(4,ev8.x,.07,ev8.z,5.4,5.4,0,'#7affc0',0,.8);if(Math.random()<.22)puff(ev8.x+Math.sin(ev8.rot)*2.2,3.2,ev8.z+Math.cos(ev8.rot)*2.2,rnd(.6,1.4),rnd(1.6,2.6),-.6,1.7,.9,'#4fae86',0,0,1.3);glow(ev8.x+Math.sin(ev8.rot)*2.2,3,ev8.z+Math.cos(ev8.rot)*2.2,1.6+Math.sin(T*6),'#7affc0',.6)}
 for(const c of G.civs){const hid=c.st==='hide';put(c.k,c.x,Math.abs(Math.sin(c.ph))*.06*c.mv,c.z,c.rot,1.22,c.ph,c.mv*1.1,hid?.62+.3*Math.sin(T*7+c.i):0,c.fl>0?.35:0,null,0,0,1,(c.i*3+1)%5);decal(4,c.x,.07,c.z,.85,.85,0,hid?'#ffe07a':'#7affc0',0,.9);if(hid&&c.i%3===0)glow(c.x,4+Math.sin(T*4)*.3,c.z,1.4,'#ffe07a',.8)}
 // foes
 for(const f of G.foes){if(!f.boss&&far(f.x,f.z,3))continue;const bt=f.boss,sc=(bt?(f.f.beast?f.scale:f.scale*(f.k==='king'?1.15:1.1)):f.scale*(f.k==='rhino'||f.k==='drake'?1:1.12));
  const wd=f.wind>0,sq=wd&&!bt?Math.sin(T*50)*.05:0,up=f.fly||bt?1:clamp((G.t-f.bt)/.75,0,1),walk=!f.fly&&!f.f.beast&&f.k!=='witch';put(body(f),f.x,(f.y||0)+(f.fly?0:wade(f.x,f.z))-(1-up)*2.1+(f.fly?Math.sin(T*4+f.x)*.25:Math.abs(Math.sin(f.ph))*.1*f.mv),f.z,f.rot,sc*(1+sq),f.ph,walk?f.mv*.72:f.mv,f.wind>0?.9:f.at>0?clamp(f.at/.3,0,1):walk&&!bt?.05+.06*Math.sin(T*2.3+f.x):0,f.fl>0?.3:0,f.tint||null,(1-up)*-.5,walk?Math.sin(f.ph)*.09*f.mv:0);
  decal(3,f.x,.05,f.z,f.r*1.7,f.r*1.7,0,'#000',0,.5);if(f.ward>0)decal(4,f.x,.08,f.z,f.r+.5,f.r+.5,0,'#b6ff6a',0,1);if(f.slow>0&&Math.random()<.06)puff(f.x,1.2,f.z,0,1,0,.5,.6,'#bfeaff');
  if(bt){decal(4,f.x,.08,f.z,f.r+1,f.r+1,0,f.tint||'#a8f03a',0,.9);if(Math.random()<.5)puff(f.x+rnd(-2,2),rnd(1,5),f.z+rnd(-2,2),0,3,0,.7,.7,f.tint||'#a8f03a')}}
 for(const o of G.objs){if(o.dead)continue;if(o.k==='portal'){const a=Math.atan2(-o.x,-o.z);put('portal',o.x,0,o.z,a,1.15,0,0,0,o.fl>0?.1:0);o.fl=Math.max(0,(o.fl||0)-dt);glow(o.x,2.6,o.z,6+Math.sin(T*3),'#9cff3a',.3);decal(3,o.x,.06,o.z,6,6,0,'#5a9a1a',0,.6);if(Math.random()<.25)puff(o.x+rnd(-2,2),2,o.z+rnd(-2,2),rnd(-.4,.4),rnd(1,2.4),0,2,rnd(2,3.6),'#7a9a3a',0,0,1)}
  if(o.k==='reactor'){put('reactor',o.x,0,o.z,T*.1,1,0,0,0,o.fl>0?.1:0);o.fl=Math.max(0,(o.fl||0)-dt);glow(o.x,3.5,o.z,7,'#5fe8dc',.35);decal(4,0,.06,0,7,7,0,'#7ff0e4',0,.7)}
  if(o.k==='cage'){put('cage',o.x,0,o.z,0,1);for(let i=0;i<3;i++)put('civ_'+'abcd'[(i+Math.abs(o.x|0))%4],o.x+Math.cos(i*2.1)*.75,.22,o.z+Math.sin(i*2.1)*.75,T*.3+i*2,1.15,T*3+i,0,.45+.3*Math.sin(T*5+i*2),0,null,0,0,1,(i*2+1)%5);decal(0,o.x,.07,o.z,5,5,0,'#7ff0c4',Math.min(1,o.p),o.on?1:.6)}}
 // shots, marks, loot
 for(const q of G.shots){const l=hyp(q.vx,q.vz),k=q.k==='laser'?3.2:q.k==='fire'?.35:q.k==='shell'?.9:2.1,w=q.k==='laser'?.13:q.k==='shell'?.2:q.k==='fire'?.3:.065;ray(q.x-q.vx/l*k,q.y,q.z-q.vz/l*k,q.x,q.y,q.z,w,q.k==='bolt'&&!q.hero?'#ffb84a':q.c,2.6);if(q.k!=='bolt'||q.hero)glow(q.x,q.y,q.z,q.k==='fire'?2.6:q.k==='shell'?1.7:.9,q.c,q.k==='fire'?1:.6);if(q.k==='shell'&&Math.random()<.6)puff(q.x,q.y,q.z,0,.6,0,.4,.8,'#8a7a70',0,0,1)}
 for(const q of G.tele){const pr=q.t/q.dur;if(q.good){if(!q.q)decal(4,q.x,.07,q.z,q.r,q.r,0,'#ffe07a',0,.8);ray(q.x,24*(1-pr)+2,q.z,q.x,24*(1-pr),q.z,.4,'#ffd27a',1.4)}
  else if(q.s==='c'){decal(0,q.x,.1,q.z,q.r,q.r,0,'#ff2a1a',pr);if(q.sky){const y=30*(1-pr);glow(q.x+y*.2,y,q.z-y*.2,3.4,q.slow?'#8fe0ff':'#ff8a3a',1);put('rock',q.x+y*.2,y,q.z-y*.2,T*5,.6,0,0,0,.2)}}
  else decal(1,q.x+Math.sin(q.a)*q.len/2,.1,q.z+Math.cos(q.a)*q.len/2,q.w/2,q.len/2,q.a,'#ff2a1a',pr)}
 for(const p of G.picks){put(p.k,p.x,p.y+Math.sin(T*4+p.x)*.12,p.z,T*3+p.x,p.k==='cash'?.75:.85);if(p.k!=='cash')glow(p.x,p.y,p.z,1.8,{gem:'#7fe6ff',core:'#c98bff',hp:'#ff6a6a'}[p.k],.6)}
 for(const b of G.bolts){const n=b.w>5?1:5,al=clamp(b.t/.15,0,1);let px=b.x1,py=b.y1,pz=b.z1;for(let i=1;i<=n;i++){const k=i/n,j=i<n&&!(b.w>2)?.7:0,x=b.x1+(b.x2-b.x1)*k+rnd(-j,j),y=b.y1+(b.y2-b.y1)*k+rnd(-j,j),z=b.z1+(b.z2-b.z1)*k+rnd(-j,j);ray(px,py,pz,x,y,z,(b.w||1)*(b.w>5?.14:.055)*(b.w>5?1.6*al+.2:1),b.c,(b.w>5?1.6:2.6)*al);px=x;py=y;pz=z}glow(b.x2,b.y2,b.z2,1.5,b.c,al*.5)}
 for(const r of fxRings){r.t+=dt/r.d;decal(r.type,r.x,r.y||.12,r.z,r.r,r.r,r.a||0,r.c,Math.min(1,r.type===5?r.t*1.7:r.t),r.type===5?1-r.t:1)}fxRings=fxRings.filter(r=>r.t<1);
 const bi=LEVELS[G.n-1].biome;if(G.sea){for(let i=0;i<5;i++)put('bird',Math.sin(T*.3+i*1.3)*22+camX*.6,7+Math.sin(T*.7+i)*1.2,-24+Math.cos(T*.3+i*1.3)*9,T*-.3-i*1.3+Math.PI,1.6,T*2+i);for(const f of G.foes)if(!f.fly&&f.z<shoreZ(f.x)-1&&Math.random()<.12)burst(f.x,.05,f.z,3,2.4,'#dfeef0',.5,.5,0,9)}if(Math.random()<.5){const x=camX+rnd(-30,30),z=camZ+rnd(-28,16);if(bi==='ice')puff(x,12,z,rnd(-2,0),-5,rnd(0,2),2.4,.3,'#ffffff');else if(bi==='hell'||bi==='ash'||G.d.dark)puff(x,.2,z,rnd(-1,1),rnd(2,4),rnd(-1,1),2.5,.35,bi==='hell'?'#a8f03a':'#ff7a2a')}
 flush(dt)}
const ring=(x,z,r,c,d=.45,type=2,o={})=>fxRings.push({x,z,r,c,d,type,t:0,...o});
const DEADS=['imp','imp2','imp3','imp4'],body=f=>f.k==='imp'?DEADS[f.look||0]:f.k;
const BLOOD={imp:'#9a3a2a',spitter:'#a8f03a',wing:'#9a4a2a',bomber:'#d8c03a',brute:'#8a9a3a',shaman:'#b6ff6a',wolf:'#ffa07a',rhino:'#ffb07a',drake:'#8fd8ff',ogre:'#b8c04a',witch:'#8fe0ff',king:'#a8f03a'};
function handleEvents(){
 const near=e=>hyp(e.x-camX,e.z-camZ)<34;
 for(const e of G.ev){const k=e.k;
  if(k==='say'){banner(e.text,e.kind)}
  else if(k==='dmg'){if(near(e)&&texts.length<60&&(e.c||Math.random()<.35))texts.push({x:e.x+rnd(-.6,.6),y:e.y+.5,z:e.z,t:0,s:Math.round(e.n).toLocaleString('en-US'),c:e.c?'#ffe07a':'#fff',b:e.c})}
  else if(k==='die'){if(!near(e))continue;addCorpse(e.f.hero?G.S.hero:body(e.f),e.f,e.f.hero?1.42:e.f.boss?(e.f.f.beast?e.f.scale:e.f.scale*(e.f.k==='king'?1.15:1.1)):e.f.scale*(e.f.k==='rhino'||e.f.k==='drake'?1:1.12),e.f.hero?G.S.color:e.f.tint||null,e.f.hero?.2:1);const c=BLOOD[e.f.k]||'#ffd27a',b=e.f.boss||e.f.hero,y=(e.f.y||0)+1;burst(e.x,y,e.z,b?70:9,b?17:9,c,b?.9:.55,b?1.3:.55);burst(e.x,y,e.z,b?20:3,b?8:3,'#4a2a30',b?3:1.4,b?1.2:.7,0,-2);ring(e.x,e.z,b?14:2.4,c,b?.9:.3);if(b)shake=1.1;sfx(b?'bigboom':'die')}
  else if(k==='boom'){if(!near(e))continue;const r=e.r;glowPuff(e.x,1,e.z,r*1.5,e.foe?'#ff6a2a':'#ffc46a');burst(e.x,1,e.z,Math.min(34,6+r*3|0),r*2.6,'#ffb04a',.7,.6);burst(e.x,.8,e.z,Math.min(10,2+r|0),r*.9,'#5a4a48',r*.55,1,0,-2.5);ring(e.x,e.z,r*1.15,e.foe?'#ff7a4a':'#ffe0a0',.4);shake=Math.min(1.1,Math.max(shake,e.big?1:r*.07));sfx(e.big?'bigboom':'boom')}
  else if(k==='spark'){if(near(e))burst(e.x,1.3,e.z,2,6,e.c||'#ffd27a',.35,.25)}
  else if(k==='slash'){ring(e.x,e.z,e.r+.6,e.r>8?'#ffd0c0':'#dff6ff',.24,5,{a:e.a,y:1.3});sfx('slash')}
  else if(k==='shot'){glowPuff(e.x+Math.sin(e.a)*1.6,1.6+G.hero.y,e.z+Math.cos(e.a)*1.6,1.3,'#d0fff4',.07);sfx('shot')}
  else if(k==='shotBig'){glowPuff(e.x+Math.sin(e.a||0)*2,1.8+G.hero.y,e.z+Math.cos(e.a||0)*2,3,'#ffc87a',.09);shake=Math.max(shake,.22);sfx('cannon')}
  else if(k==='laser')sfx('laser');else if(k==='zap')sfx('zap');else if(k==='snipe'){if(Math.random()<.5)sfx('snipe')}
  else if(k==='hurt'){sfx('hurt');if(e.hero){shake=Math.max(shake,.35);flashHurt()}}
  else if(k==='found'){ring(e.x,e.z,6,'#ffe07a',.7);sfx('level')}
  else if(k==='saved'){ring(e.x,e.z,4,'#7affc0',.5);burst(e.x,1.5,e.z,14,4,'#7affc0',.6,.8,1,-4);sfx('heal')}
  else if(k==='civdown'){addCorpse(e.f.k,e.f,1.22,null,(e.f.i*3+1)%5*2);burst(e.x,1,e.z,10,5,'#7a2a20',.6,.6);sfx('fall')}
  else if(k==='turned'){burst(e.x,1,e.z,22,5,'#a8f03a',.9,.9,1,-2);sfx('roar')}
  else if(k==='fall'){if(e.f.k!=='btank'&&e.f.k!=='drone')addCorpse(e.f.k,e.f,1.2*(e.f.scale||1),G.S.color,1+(e.f.beast?0:e.f.i%5*2));burst(e.x,1,e.z,12,7,G.S.color,.6,.8);sfx('fall')}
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
  else if(k==='boss'||k==='rage'){shake=1;ring(e.x,e.z,20,'#a8f03a',1.1);burst(e.x,2,e.z,60,16,'#b8ff5a',1,1.2);sfx('roar')}
  else if(k==='spawn'){if(near(e)&&Math.random()<.5)burst(e.x,.4,e.z,5,4,'#4a3f34',1.1,.7,0,8)}
  else if(k==='vehicle'||k==='vehicleOff'){ring(e.x,e.z,8,'#7ff0e4',.6);burst(e.x,1,e.z,26,9,'#c8f8f0',.7,.6);sfx('vehicle')}
  else if(k==='jetpass')APP.flyby={t:0,x:e.x,z:e.z};
  else if(k==='prize')prizeToast(e.p);
  else if(k==='order')sfx('gem')}
 G.ev.length=0;
 if(APP.flyby){const f=APP.flyby;f.t+=1/60;for(let i=-1;i<=1;i++)put('jet',f.x+(f.t-.7)*90,11,f.z+i*5-Math.abs(i)*0,Math.PI/2,1.3,0,0,0,0,G.S.color);if(f.t>1.5)APP.flyby=null}}
const glowPuff=(x,y,z,s,c,d=.16)=>puff(x,y,z,0,0,0,d,s,c);

/* bars, numbers and arrows on a flat canvas above the 3D view */
function toScreen(x,y,z){_v.set(x,y,z).project(cam);return[(_v.x+1)/2*W,(1-_v.y)/2*H,_v.z]}
function drawOverlay(dt){
 const c=ovx;c.setTransform(PR,0,0,PR,0,0);c.clearRect(0,0,W,H);if(!G||APP.mode!=='battle')return;
 const bar=(x,y,z,w,p,col)=>{const[a,b]=toScreen(x,y,z);c.fillStyle='rgba(24,8,12,.75)';c.fillRect(a-w/2-1,b-1,w+2,6);c.fillStyle=col;c.fillRect(a-w/2,b,w*clamp(p,0,1),4)};
 for(const a of G.civs)if(a.hp<a.max*.99)bar(a.x,3,a.z,24,a.hp/a.max,'#ffe07a');for(const a of G.allies)if(a.hp<a.max*.99)bar(a.x,(a.y||0)+2.9*(a.scale||1),a.z,a.beast?40:24,a.hp/a.max,'#8ff0a0');
 for(const f of G.foes)if(!f.boss&&f.f.mass>=2&&f.hp<f.max)bar(f.x,(f.y||0)+f.r*2.6+1,f.z,34,f.hp/f.max,'#ff7a5a');
 for(const o of G.objs)if(!o.dead&&o.max)bar(o.x,8,o.z,90,o.hp/o.max,o.foe?'#ff7a5a':'#7ff0e4');
 const h=G.hero;if(!h.dead){if(h.veh)bar(h.x,h.y+5,h.z,60,h.veh.hp/h.veh.max,'#7ff0e4');else bar(h.x,h.y+3.4,h.z,46,h.hp/h.max,h.hp<h.max*.3?'#ff5a4a':'#ffe9c0')}
 c.textAlign='center';c.lineJoin='round';for(const t of texts){t.t+=dt;t.y+=dt*3;const[a,b,z]=toScreen(t.x,t.y,t.z);if(z>1)continue;c.globalAlpha=clamp(2-t.t*2.6,0,1);c.font=`600 ${t.b?26:17}px Teko, Impact, sans-serif`;c.strokeStyle='rgba(30,8,12,.85)';c.lineWidth=4;c.strokeText(t.s,a,b);c.fillStyle=t.c;c.fillText(t.s,a,b)}c.globalAlpha=1;texts=texts.filter(t=>t.t<.8);
 const arrow=(x,z,col)=>{let[a,b,q]=toScreen(x,1,z);const m=54;if(a>m&&a<W-m&&b>m+30&&b<H-m-70)return;const g=Math.atan2(z-h.z,x-h.x),cx=W/2,cy=H/2,k=Math.min((W/2-m)/Math.abs(Math.cos(g)||.01),(H/2-m-60)/Math.abs(Math.sin(g)||.01));a=cx+Math.cos(g)*k;b=cy+Math.sin(g)*k;c.save();c.translate(a,b);c.rotate(g);c.fillStyle=col;c.strokeStyle='rgba(30,8,12,.8)';c.lineWidth=4;c.beginPath();c.moveTo(17,0);c.lineTo(-10,-12);c.lineTo(-4,0);c.lineTo(-10,12);c.closePath();c.stroke();c.fill();c.restore()};
 for(const o of G.objs)if(!o.dead)arrow(o.x,o.z,o.foe?'#a8f03a':'#7ff0c4');const gs=new Set();for(const o of G.civs)if(o.st==='hide'&&!gs.has(o.g)){gs.add(o.g);arrow(o.x,o.z,'#ffe07a')}if(G.evac&&G.civs.some(o=>o.st==='follow'))arrow(G.evac.x,G.evac.z,'#7affc0');for(const b of G.bosses)if(!b.dead)arrow(b.x,b.z,'#ff5a3a');
 if(G.foes.length<5)for(const f of G.foes)if(!f.boss)arrow(f.x,f.z,'#ff7a4a');
 if(APP.stick){const s=APP.stick;c.globalAlpha=.55;c.strokeStyle='#fff3e0';c.lineWidth=3;c.beginPath();c.arc(s.x0,s.y0,52,0,TAU);c.stroke();c.fillStyle='#fff3e0';c.beginPath();c.arc(s.x0+clamp(s.x-s.x0,-52,52),s.y0+clamp(s.y-s.y0,-52,52),23,0,TAU);c.fill();c.globalAlpha=1}}

/* the camp: your hero, army, vehicle and beast standing ready */
let camp={a:0};
/* the title picture: a quiet beach at sunset, with the hero watching the sea */
function drawCalm(dt){const S=APP.S,T=uT.value,wide=W>820;HI=APP.S.low?0:15;world('sunset','cut');skyDome.visible=true;const sz=shoreZ(1.5);
 cam.fov=wide?34:46;cam.aspect=W/H;wide?cam.setViewOffset(W,H,-W*.17,0,W,H):cam.setViewOffset(W,H,W*.13,H*.2,W,H);cam.position.set(.2+Math.sin(T*.12)*.5,2.3+Math.sin(T*.17)*.08,sz+13.5);cam.lookAt(1,2.5,sz-20);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sun.position.set(7,9,sz-34);sun.target.position.set(1,0,sz+4);sun.target.updateMatrixWorld();lamp.intensity=0;drawProps();
 put(S.hero,1.1,0,sz+4.6,Math.PI+.12+Math.sin(T*.3)*.05,1.15,T*1.1,.03,0,0,S.color,0,0,.2);
 const q=(T*.45+25.5)%46-23;put('civ_b',q,0,shoreZ(q)+2.6,Math.PI/2,1.1,T*4,.3,0,0,null,0,0,1,1);put('civ_a',q-1.1,0,shoreZ(q)+3.1,Math.PI/2,1.12,T*4+2,.3,0,0,null,0,0,1,3);
 put('palm2',7.6,0,sz+1.6,2.9,1.2,0,0,0,0,null,0,.03+Math.sin(T*.6)*.012);put('palm2',9.4,0,sz+3.4,3.6,1,0,0,0,0,null,0,Math.sin(T*.6+1)*.012);put('palm2',-7.4,0,sz+2.4,.4,1.05,0,0,0,0,null,0,Math.sin(T*.6+2)*.012);
 for(const[x,z,s,a]of[[-5,-50,1.5,1.2],[25,-74,1.5,2.1]])put('sail',x+Math.sin(T*.04)*3,-.75+Math.sin(T*.8+x)*.12,sz+z,a,s,0,0,0,0,null,Math.sin(T*.7+x)*.03,Math.sin(T*.6+x)*.04);
 for(let i=0;i<7;i++)put('bird',(T*1.1+i*3.1+SEEDS[i]*5)%60-30,8.5+Math.sin(T*.5+i)*.7+SEEDS[i+9]*4,sz-26-i*3,Math.PI/2+.15,1.5,T*1.7+i);
 flush(dt)}
function drawCamp(dt,title){if(title)return drawCalm(dt);
 HI=APP.S.low?0:15;
 const S=APP.S,T=uT.value,n=title?20:Math.min(20,S.cleared+1);world(n,title?'title':'camp');skyDome.visible=true;
 const wide=W>820,tab=APP.tab;let tx=0,ty=1.9,tz=0,cx=2.6,cy=2.3,cz=9.2;
 if(title){tx=0;ty=5.6;tz=-8;cx=1;cy=1.7;cz=wide?13.5:21}
 else if(tab==='vehicle'){const m=S.vehicle==='mech';tx=6.4;ty=m?2.6:1.5;tz=-3;cx=9;cy=m?4.2:3.6;cz=m?12.5:9.5}
 else if(tab==='army'){tx=0;ty=1.2;tz=-6;cx=1;cy=7.4;cz=10}
 else if(tab==='beast'){tx=-5.6;ty=1.5;tz=-1.6;cx=-7;cy=3;cz=8.6}
 else if(tab==='map'){tx=0;ty=2.8;tz=-6;cx=3;cy=3.2;cz=15}
 const k=camp.on?Math.min(1,4*dt):1;camp.on=1;for(const[a,b]of Object.entries({tx,ty,tz,cx,cy,cz}))camp[a]=(camp[a]??b)+(b-(camp[a]??b))*k;
 cam.fov=36;cam.aspect=W/H;if(title)wide?cam.setViewOffset(W,H,-W*.19,0,W,H):cam.setViewOffset(W,H,0,H*.1,W,H);else if(wide)cam.setViewOffset(W,H,Math.min(230,W*.2),0,W,H);else cam.setViewOffset(W,H,0,H*.3,W,H);
 const pz=wide?1:1.45;cam.position.set(camp.cx+Math.sin(T*.25)*.35,camp.cy,camp.tz+(camp.cz-camp.tz)*(title?1:pz));cam.lookAt(camp.tx,camp.ty,camp.tz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sun.position.set(-20,26,22);sun.target.position.set(0,0,-4);sun.target.updateMatrixWorld();lamp.intensity=0;
 drawProps();put('pad',0,.02,0,0,.62);put(S.hero,0,.2,0,.2+Math.sin(T*.5)*.12,1.35,T*1.5,.06,0,0,S.color,0,0,.2);
 const vk=S.vehicle,vf=VEHICLES[vk].fly;putVehicle(vk,title?7.5:6.4,vf?1.6:0,-3.4,title?-.5:-.55,-.35,S.color,0,0,0);
 let i=0;const list=Object.entries(S.army).flatMap(([k,c])=>Array(c).fill(k)).sort((a,b)=>(UNITS[b].r||0)-(UNITS[a].r||0)*1);let col=0;for(const u of title?['rifle','guard','rifle','rocket','guard','rifle','sniper','rifle','guard','medic']:list){const big=UNITS[u].slots>3,row=i/7|0,x=((i%7)-3)*1.7+(row%2)*.8,z=-4.8-row*2.1-(big?2:0);put(u,big?-9-(col++)*4:x,UNITS[u].fly?2.4+Math.sin(T*2+i)*.2:0,big?-7:z,.05,1.05,T*1.3+i,.05,0,0,S.color,0,0,1,(i*2)%5);if(!big)i++}
 const b=title?'wolf':S.beast;if(b)put('b_'+b,-5.6,BEASTS[b].fly?1.2+Math.sin(T*2)*.2:0,-1.6,.5,1.15*(1+(S.beasts[b]||0)*.04),T*1.6,.1);
 if(title){put('king',-3,-1.5,-46,.08,4.4,T*.8,.03,.14+Math.sin(T*.7)*.06,0,'#a8f03a');for(let j=0;j<46;j++){const x=(j%23-11)*3.4+Math.sin(j*7)*1.4,z=-27-(j/23|0)*4-Math.cos(j*3)*2;put(j%9===4?'brute':j%5===2?'spitter':DEADS[j%4],x,0,z,Math.sin(j)*.2,1.3,T*4+j,.4,.15+.1*Math.sin(T*2+j),0,null,0,Math.sin(T*4+j)*.08)}for(let j=0;j<7;j++)put('wing',Math.sin(T*.3+j)*24,11+Math.sin(j*2+T)*2,-32+j,0,1.6,j);
  for(let j=0;j<3;j++){const p=(T*16+j*7)%150-75;put('jet',p,15+j*1.4,-20-j*5,Math.PI/2,1.3,0,0,0,0,S.color,0,.15)}if(Math.random()<.35)puff(rnd(-20,20),.2,rnd(-26,6),rnd(-1,1),rnd(2,4),0,2.6,.35,'#a8f03a')}
 flush(dt)}

/* small pictures of every unit for the shop */
const THUMB={};
function makeThumbs(){
 const tm=R.toneMapping;R.setRenderTarget(null);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;const sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(26,1,.1,100),l=new THREE.DirectionalLight('#fff2dc',3.2);l.position.set(-3,6,6);sc.add(l,new THREE.HemisphereLight('#ffe8d8','#6a5a54',.7));
 R.setPixelRatio(1);R.setSize(176,176,false);R.setClearColor(0,0);R.shadowMap.enabled=false;sc.environment=reflect3(BIOMES.desert);const mat=unitMat();mat.defines.DETAIL='',bx=new THREE.Box3();
 const jobs=[...Object.keys(HEROES),...Object.keys(UNITS),...Object.keys(VEHICLES),'b_wolf','b_rhino','b_drake','imp','imp2','civ_a','civ_b','spitter','wing','bomber','brute','shaman','wolf','rhino','drake','ogre','witch','king','cash','gem','core'];
 for(const k of jobs){const gs=[MODELS[k+'_h']?k+'_h':k,...(k==='tank'?['tankTop']:k==='mech'?['mechTop']:[])].map(q=>MODELS[q].clone());const ms=gs.map(g=>{g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array([0,0,0,0]),4));const c=lin('#2f8f8a');g.setAttribute('iT',new THREE.InstancedBufferAttribute(new Float32Array([c.r,c.g,c.b,UNITS[k]||VEHICLES[k]?1:0]),4));const m=new THREE.InstancedMesh(g,mat,1);m.setMatrixAt(0,new THREE.Matrix4());m.frustumCulled=false;sc.add(m);return m});
  bx.makeEmpty();gs.forEach(g=>{g.computeBoundingBox();bx.union(g.boundingBox)});const c=bx.getCenter(new V3()),z=bx.getSize(new V3()),r=k==='king'?5:k.startsWith('civ')||k in HEROES||k in UNITS&&k!=='btank'&&k!=='drone'?1.12:Math.max(z.x*.8,z.y,z.z*.8)*.47;if(k==='king'||k==='kato'||k==='nyra')c.set(0,k==='king'?4:1.15,0);
  const d=r/Math.tan(13*Math.PI/180)*1.02;cm.position.set(c.x+d*.42,c.y+d*.26,c.z+d*.87);cm.lookAt(c);R.render(sc,cm);THUMB[k]=R.domElement.toDataURL('image/png');ms.forEach(m=>sc.remove(m));gs.forEach(g=>g.dispose())}
 R.shadowMap.enabled=true;R.toneMapping=THREE.NoToneMapping;R.outputEncoding=THREE.LinearEncoding;W=0}
