/* ---------- MODELS: unpacks the sculpted models and brings them to life in the shader ---------- */
const V3=THREE.Vector3;
const MODELS={};
async function loadModels(){
 const z=Uint8Array.from(atob(MODEL_DATA),c=>c.charCodeAt(0));
 const buf=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
 let at=0;for(const[k,len]of MODEL_LIST){MODELS[k]=unpack(buf.slice(at,at+len));at+=len}}
/* 28 bytes a point: place, joint place, facing, colour, joint, weights, glow, team colour, material, shade */
function unpack(b){const d=new DataView(b),n=d.getUint32(0,true),m=d.getUint32(4,true),q=d.getFloat32(8,true)/32767;const P=new Float32Array(n*3),J=new Float32Array(n*4),N=new Float32Array(n*3),C=new Float32Array(n*3),L=new Float32Array(n*4),S=new Float32Array(n*4);
 for(let i=0,o=12;i<n;i++,o+=28){for(let k=0;k<3;k++){P[i*3+k]=d.getInt16(o+k*2,true)*q;N[i*3+k]=d.getInt8(o+14+k)/127;const c=d.getUint8(o+17+k)/255;C[i*3+k]=c*c}for(let k=0;k<4;k++)J[i*4+k]=d.getInt16(o+6+k*2,true)*q;L[i*4]=d.getUint8(o+20);L[i*4+1]=d.getInt8(o+21)/127*TAU;L[i*4+2]=d.getUint8(o+22)/255;L[i*4+3]=d.getInt8(o+23)/127;S[i*4]=d.getUint8(o+24)/85;S[i*4+1]=d.getUint8(o+25)/255;S[i*4+2]=d.getUint8(o+26);S[i*4+3]=d.getUint8(o+27)/255}
 const g=new THREE.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));A('position',P,3);A('normal',N,3);A('color',C,3);A('aL',L,4);A('aP',J,4);A('aG',S,4);g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,12+n*28,m),1));return g}

/* every body moves here, on the graphics card: walking, swinging, flapping, breathing, recoil */
const RIG=`attribute vec4 aL;attribute vec4 aP;attribute vec4 aG;attribute vec4 iA;attribute vec4 iT;uniform float uT;
void rx(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);vec2 q=p.yz-o;p.yz=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+o;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void ry(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);vec2 q=p.xz-o;p.xz=vec2(q.x*c+q.y*s,-q.x*s+q.y*c)+o;n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}
void rz(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);vec2 q=p.xy-o;p.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void rig(inout vec3 p,inout vec3 n){
 float k=aL.x,ph=iA.x,mv=iA.y,at=iA.z,hit=iA.w,off=aL.y,w1=aL.z,w2=aL.w,bw=0.,br=sin(uT*1.9+ph*.3);vec2 hip=vec2(.95,0.);
 if(k<.5){bw=aP.x>8.?0.:smoothstep(aP.x,aP.y,p.y);p+=n*br*.006*bw;}
 else if(k<1.5){float s=sin(ph+off),c=cos(ph+off);rx(p,n,aP.zw,(max(0.,c)*1.05+.1)*mv*w2);rx(p,n,aP.xy,(-s*.62-.06)*mv*w1);return;}
 else if(k<3.5){float s=sin(ph+off),a=k>2.5?at:at*.35;rx(p,n,aP.zw,(-.55*mv-a*.9-.06*br)*w2);rx(p,n,aP.xy,(-s*.55*mv-a*2.3+.05*br)*w1);if(k>2.5)rz(p,n,vec2(sign(p.x)*.2,aP.x),a*.25*w1);bw=1.;hip.x=aP.x*.61;}
 else if(k<4.5){rx(p,n,aP.xy,.05*br+sin(ph*2.)*.05*mv-at*.18);ry(p,n,vec2(0.),sin(uT*.7+ph*.1)*.16*(1.-mv));bw=aP.y<aP.x*.3?1.:0.;hip.x=aP.x*.56;}
 else if(k<5.5){float a=uT*2.6+ph*.5-w1*2.4;p.x+=sin(a)*w1*w1*.42;p.y+=cos(a*.7)*w1*w1*.12;return;}
 else if(k<6.5){p.z-=at*.07;p.y+=sin(ph*2.)*.012*mv+at*.012;bw=1.;}
 else if(k<7.5){float t=uT*8.5*off+ph*.2,s=sign(p.x);rz(p,n,vec2(s*aP.z,aP.w),s*sin(t-1.1)*.5*w2);rz(p,n,vec2(s*aP.x,aP.y),s*(sin(t)*.62+.1)*w1);return;}
 else if(k<8.5){float a=uT*2.2+off+p.x*1.7;p.z-=w1*w1*(.42*mv+.05*sin(a)+.12*at);p.x+=w1*w1*.05*sin(a*.8+1.);p.z+=sin(ph*2.+off)*.07*w1*mv;return;}
 else if(k<9.5){ry(p,n,vec2(aP.x,aP.y),uT*off*7.);return;}
 else if(k<10.5){rx(p,n,aP.xy,ph*1.1);return;}
 else if(k>12.5){rx(p,n,aP.xy,uT*off*8.);return;}
 else return;
 if(bw>0.){if(k<.5)hip.x=aP.x;ry(p,n,vec2(0.),(sin(ph)*.17*mv+at*.35)*bw);rx(p,n,hip,(.13*mv+at*-.16-hit*.5)*bw);}}
`;
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const uT={value:0},rimU={value:new THREE.Color(1,.6,.4)};
/* material table: roughness, metalness, bump strength, bump scale */
const TABLE='vec4[24](vec4(.58,0.,.010,16.),vec4(.95,0.,.006,34.),vec4(.5,.3,.004,11.),vec4(.34,.92,.004,18.),vec4(.5,0.,.008,20.),vec4(.92,0.,.022,26.),vec4(.72,0.,.008,24.),vec4(.93,0.,.030,5.),vec4(.6,0.,0.,1.),vec4(.46,.05,.024,9.),vec4(.5,.5,.008,9.),vec4(.08,.85,0.,1.),vec4(.9,0.,0.,3.),vec4(.85,.45,.016,9.),vec4(.95,0.,.03,9.),vec4(.12,.05,.02,5.),vec4(.8,0.,0.,1.),vec4(.06,0.,0.,1.),vec4(.93,0.,.005,34.),vec4(.52,0.,.005,60.),vec4(.5,0.,.0014,60.),vec4(.46,0.,.006,30.),vec4(.92,0.,.007,30.),vec4(.2,.3,0.,1.))';
function unitMat(){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uRim=rimU;
  s.vertexShader=RIG+`const vec4 TB[24]=${TABLE};varying vec3 vO;varying vec3 vK;flat varying vec4 vM;flat varying float vI;varying float vW;\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 rigP=position;rig(rigP,objectNormal);')
   .replace('#include <begin_vertex>','vec3 transformed=rigP;vO=position;vK=vec3(aG.x,aG.w,iA.w);vM=TB[mi];vI=aG.z;vW=aG.y;')
   .replace('#include <color_vertex>','#include <color_vertex>\nint mi=int(aG.z+.5);vec3 tc=iT.rgb;float tl=dot(tc,vec3(.3,.6,.1)),tone=floor(iT.w*.5),tw=iT.w-tone*2.;tc=mix(vec3(tl),tc,.6)*.5;if(mi==23)tc=iT.rgb*.85;if(mi>17&&mi<19)tc=mix(vec3(.105,.115,.062),tc,.42);vColor=mix(vColor,tc,aG.y*tw);if(mi==20)vColor*=tone<.5?vec3(1.):tone<1.5?vec3(.30,.24,.21):tone<2.5?vec3(.62,.55,.50):tone<3.5?vec3(1.18,1.24,1.30):vec3(.44,.37,.33);');
  s.fragmentShader='uniform float uT;uniform vec3 uRim;varying vec3 vO;varying vec3 vK;flat varying vec4 vM;flat varying float vI;varying float vW;\n'+NOISE+s.fragmentShader
   .replace('#include <common>',`#include <common>
vec3 bumpN(vec3 N,float h,float a){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);return normalize(abs(d)*N-a*sign(d)*(hx*r1+hy*r2));}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   float fp=length(fwidth(vO))*vM.w,fd=1.-smoothstep(.35,1.3,fp),big=n3(vO*2.6+vI),hh=.5,edge=0.;
   #ifdef DETAIL
   if(fd>.01){vec3 q=vO*vM.w;if(vI>4.5&&vI<5.5)q*=vec3(1.,.45,.3);if(vI>13.5&&vI<14.5)q*=vec3(1.,.25,1.);hh=n3(q)*.65+n3(q*2.3)*.35;if(vI>.5&&vI<1.5)hh=hh*.45+.55*n3(vO*vec3(9.,5.,9.)+2.);}
   #endif
   float soil=smoothstep(.75,0.,vO.y)*.35;diffuseColor.rgb*=(.72+.5*big)*mix(1.,.62+.76*hh,fd)*(1.-soil);
   if(vI>1.5&&vI<3.5||vI>9.5&&vI<10.5){float sc=smoothstep(.62,.8,n3(vO*vec3(7.,19.,7.)+3.))*smoothstep(.45,.75,big);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.29,.28),sc*.55);edge=sc;}
   if(vI>12.5&&vI<13.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.052,.026),smoothstep(.35,.75,n3(vO*5.))*.7);
   if(vI>17.5&&vI<18.5){vec3 q=vO*vec3(6.2,7.4,6.2);float w=n3(vO*30.)*.10,a=n3(q)+w,b=n3(q*1.7+7.)+w,d=n3(q*2.1+19.)+w;vec3 k=diffuseColor.rgb;vec3 cam=k;cam=mix(cam,vec3(.200,.165,.092)*(.8+.4*hh),smoothstep(.53,.56,a));cam=mix(cam,vec3(.090,.060,.034),smoothstep(.62,.65,b));cam=mix(cam,vec3(.026,.028,.022),smoothstep(.70,.73,d));diffuseColor.rgb=cam*(.85+.3*big);}
   if(vI>19.5&&vI<20.5){float bl=n3(vO*31.);diffuseColor.rgb*=.93+.14*bl;diffuseColor.r*=1.+.10*smoothstep(.45,.8,n3(vO*13.));}
   if(vI>20.5&&vI<21.5){float a=n3(vO*9.+4.),b=n3(vO*19.),v=abs(n3(vO*12.+31.)-.5);vec3 k=diffuseColor.rgb;k=mix(k,k*vec3(.62,.70,.52),smoothstep(.5,.68,a));k=mix(k,vec3(.13,.075,.095),smoothstep(.6,.78,b)*.6);k=mix(k,k*vec3(.42,.36,.42),smoothstep(.035,.0,v)*.7);k=mix(k,vec3(.075,.012,.009),smoothstep(.70,.82,n3(vO*7.+50.))*.75);diffuseColor.rgb=k;}
   if(vI>21.5&&vI<22.5){float st=smoothstep(.55,.72,n3(vO*5.+60.)+.12*n3(vO*26.)-.06),mu=smoothstep(.4,.75,n3(vO*3.3+20.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.062,.046),mu*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.013,.009),st*.7);edge=-st*1.5;}
   if(vI>18.5&&vI<19.5)diffuseColor.rgb*=.6+.9*n3(vO*vec3(150.,22.,60.));
   diffuseColor.rgb*=mix(.22,1.,vK.y);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vM.x+(hh-.5)*.3*fd-edge*.12,.05,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(vM.y+max(edge,0.)*.4,0.,1.);')
   .replace('#include <normal_fragment_maps>','if(vI>15.5&&vI<16.5)normal*=faceDirection;if(vM.z>0.)normal=bumpN(normal,hh,vM.z*fd*2.2);')
   .replace('#include <emissivemap_fragment>',`float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);totalEmissiveRadiance+=uRim*rim*.22*vK.y*(vColor+.05)+vec3(1.,.55,.4)*vK.z*.5;
   if(vI>11.5&&vI<12.5){float a=atan(vO.z+vO.y*.0+.001,vO.x);vec3 q=vec3(vO.xy*1.6,vO.z*1.6);float sw=n3(q*1.4+vec3(uT*.7,-uT*.9,uT*.4)),s2=n3(q*3.4-vec3(uT*1.1,uT*.6,0.));totalEmissiveRadiance+=vColor*vK.x*(.25+3.2*pow(sw*.6+s2*.4,2.2)*1.6);diffuseColor.rgb*=.15;}
   else totalEmissiveRadiance+=vColor*vK.x*1.5;
   if(vI>19.5&&vI<20.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.026,.016)*(.3+rim*1.6);
   if(vI>8.5&&vI<9.5){float r=abs(n3(vO*4.2)-.5)+abs(n3(vO*8.1+5.)-.5)*.35;float v=smoothstep(.075,.0,r)*smoothstep(.35,.7,n3(vO*1.7+9.));totalEmissiveRadiance+=vec3(.28,.85,.05)*v*(1.1+.7*sin(uT*2.4+vO.y*5.));}`)};
 return m}
/* shadows must move with the body */
function shadowMat(){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=RIG+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec3 rn=vec3(0.,1.,0.);rig(transformed,rn);')};return m}
