/* Sculpting kit: turns lists of smooth solids into meshes with joints, baked shading and materials. Runs in Node only. */
const THREE=require('three');const{MeshoptSimplifier:MS}=require('meshoptimizer');
MS.useExperimentalFeatures=true;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const MAT={skin:0,cloth:1,paint:2,steel:3,bone:4,fur:5,leather:6,stone:7,glow:8,hide:9,armor:10,glass:11,rift:12,rust:13,bark:14,ice:15,leaf:16,eye:17,camo:18,hair:19,human:20,dead:21,dirty:22,gloss:23};
const TYPE={torso:0,leg:1,arm:2,swing:3,head:4,tail:5,held:6,wing:7,cloth:8,spin:9,wheel:10,rigid:11,rotor:13};
/* ---- noise ---- */
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1000003);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);const L=(a,b,t)=>a+(b-a)*t;return L(L(L(hash(X,Y,Z),hash(X+1,Y,Z),x),L(hash(X,Y+1,Z),hash(X+1,Y+1,Z),x),y),L(L(hash(X,Y,Z+1),hash(X+1,Y,Z+1),x),L(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),x),y),z)*2-1}
const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*noise(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s};
/* ---- smooth solids ---- */
const col=c=>{const k=new THREE.Color(c).convertSRGBToLinear();return[k.r,k.g,k.b]};
class Sculpt{
 constructor(){this.p=[];this.disp=null;this.hard=[]}
 add(f,c,r,o){this.p.push({f,bc:c,br:r,o,col:col(o.c||'#888'),k:o.k??.03});return this}
 /* tapered limb between two points */
 cap(a,b,ra,rb,o={}){const ax=a[0],ay=a[1],az=a[2],dx=b[0]-ax,dy=b[1]-ay,dz=b[2]-az,l=dx*dx+dy*dy+dz*dz||1e-9;const fl=o.flat||1,fx=o.flatx||1;
  return this.add((x,y,z)=>{const px=x-ax,py=y-ay,pz=z-az,t=cl((px*dx+py*dy+pz*dz)/l);const qx=(px-dx*t)/fx,qy=py-dy*t,qz=(pz-dz*t)/fl;return(Math.sqrt(qx*qx+qy*qy+qz*qz)-(ra+(rb-ra)*t))*Math.min(1,fl,fx)},[ax+dx/2,ay+dy/2,az+dz/2],Math.sqrt(l)/2+Math.max(ra,rb)*Math.max(1,fl,fx),o)}
 rotf(c,rot){if(!rot)return(x,y,z)=>[x-c[0],y-c[1],z-c[2]];const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).invert().elements;return(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];return[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z]}}
 ell(c,r,o={},rot){const R=this.rotf(c,rot),m=Math.min(...r);return this.add((x,y,z)=>{const p=R(x,y,z),a=p[0]/r[0],b=p[1]/r[1],d=p[2]/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=p[0]/r[0]**2,f=p[1]/r[1]**2,g=p[2]/r[2]**2,k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-m:k0*(k0-1)/k1},c,Math.max(...r),o)}
 box(c,h,r,o={},rot){const R=this.rotf(c,rot);return this.add((x,y,z)=>{const p=R(x,y,z),a=Math.abs(p[0])-h[0]+r,b=Math.abs(p[1])-h[1]+r,d=Math.abs(p[2])-h[2]+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r},c,Math.hypot(...h),o)}
 /* curved horn, tail or tentacle through points */
 chain(pts,r0,r1,o={}){for(let i=0;i<pts.length-1;i++){const n=pts.length-1;this.cap(pts[i],pts[i+1],r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,{k:.015,...o})}return this}
 d(x,y,z,near){let d=1e9,b=1e9,bi=-1;const P=near||this.p;for(let i=0;i<P.length;i++){const p=P[i];const e=p.f(x,y,z);if(p.o.sub){const k=p.k,h=cl(.5-.5*(d+e)/k);d=d*(1-h)-e*h+k*h*(1-h);if(-e>b-.004&&e<.004&&p.o.c)bi=i;continue}
   if(e<b){b=e;bi=i}const k=p.k;if(d>1e8)d=e;else{const h=cl(.5+.5*(d-e)/k);d=d*(1-h)+e*h-k*h*(1-h)}}
  if(this.disp)d+=this.disp(x,y,z,bi<0?'':P[bi].o.m||'skin');this.hit=bi<0?null:P[bi];return d}
 mesh(cell,tris){
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of this.p){if(p.o.sub)continue;for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p.bc[i]-p.br-cell*2);hi[i]=Math.max(hi[i],p.bc[i]+p.br+cell*2)}}
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),nx=n[0],ny=n[1],nz=n[2],F=new Float32Array(nx*ny*nz).fill(9);
  /* only look at solids near each block of space */
  const B=8;for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){const c=[lo[0]+(i0+B/2)*cell,lo[1]+(j0+B/2)*cell,lo[2]+(k0+B/2)*cell],rad=B*cell*.95+.13;const near=this.p.filter(p=>Math.hypot(p.bc[0]-c[0],p.bc[1]-c[1],p.bc[2]-c[2])<p.br+rad+(p.o.sub?.2:0));if(!near.some(p=>!p.o.sub))continue;
   for(let k=k0;k<Math.min(nz,k0+B);k++)for(let j=j0;j<Math.min(ny,j0+B);j++)for(let i=i0;i<Math.min(nx,i0+B);i++)F[i+nx*(j+ny*k)]=this.d(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell,near)}
  const id=new Int32Array(F.length).fill(-1),P=[],I=[],at=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,X=0,Y=0,Z=0,m=0;const v=[];for(let q=0;q<8;q++){v[q]=F[at(i+(q&1),j+(q>>1&1),k+(q>>2))];if(v[q]<0)m|=1<<q}if(m===0||m===255)continue;
   for(let a=0;a<8;a++)for(const s of[1,2,4]){if(a&s)continue;const b=a|s;if((v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);X+=(a&1)+(s===1?t:0);Y+=(a>>1&1)+(s===2?t:0);Z+=(a>>2)+(s===4?t:0);c++}
   id[at(i,j,k)]=P.length/3;P.push(lo[0]+(i+X/c)*cell,lo[1]+(j+Y/c)*cell,lo[2]+(k+Z/c)*cell)}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[at(i,j,k)]<0;if(s!==(F[at(i+1,j,k)]<0))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!==(F[at(i,j+1,k)]<0))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!==(F[at(i,j,k+1)]<0))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
  const nv=P.length/3,pos=new Float32Array(P),A=new Float32Array(nv*6);const g=[0,0,0],e=cell*.35;
  const grad=(x,y,z,e)=>{g[0]=this.d(x+e,y,z)-this.d(x-e,y,z);g[1]=this.d(x,y+e,z)-this.d(x,y-e,z);g[2]=this.d(x,y,z+e)-this.d(x,y,z-e);const l=Math.hypot(...g)||1;g[0]/=l;g[1]/=l;g[2]/=l};
  for(let i=0;i<nv;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];for(let q=0;q<2;q++){const d=this.d(x,y,z);grad(x,y,z,e);x-=g[0]*d*.8;y-=g[1]*d*.8;z-=g[2]*d*.8}pos.set([x,y,z],i*3);grad(x,y,z,e);this.d(x,y,z);const h=this.hit;A.set([g[0],g[1],g[2],...(h?h.col:[.5,.5,.5])],i*6)}
  let idx=new Uint32Array(I);if(idx.length/3>tris)idx=MS.simplifyWithAttributes(idx,pos,3,A,6,[.12,.12,.12,1.2,1.2,1.2],null,tris*3,.05)[0];
  const map=new Map(),out=[],ix=[];for(const i of idx){if(!map.has(i)){map.set(i,out.length);const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];grad(x,y,z,e*1.4);const nn=[...g];let ao=0;for(const[h,w]of[[.03,.9],[.07,.8],[.15,.7],[.3,.45]])ao+=w*Math.max(0,h-this.d(x+nn[0]*h,y+nn[1]*h,z+nn[2]*h))/h;ao=cl(1-ao*.42,.12,1);this.d(x,y,z);const p=this.hit||this.p[0];out.push(vert([x,y,z],nn,p.col,p.o,ao))}ix.push(map.get(i))}
  if(this.drop)for(const v of out)if(v.b[0]===4)v.p[1]-=this.drop;return{v:out,i:ix}}}
/* joint info for one vertex. A bone: {type, off, A joint, J second joint, E end, s bend sign} */
const TORSO={type:'torso',P:[.95,1.5]};
function bind(p,b){b=b||TORSO;const t=TYPE[b.type];if(b.type==='torso')return[t,0,0,0,b.P[0],b.P[1],0,0];
 if(b.type==='leg'||b.type==='arm'||b.type==='swing'||b.type==='wing'){const dot=(q,a,d)=>(q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2],dir=(a,c)=>{const d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=Math.hypot(...d)||1;return d.map(v=>v/l)};const u=dir(b.A,b.J),l=dir(b.J,b.E),m=dir([0,0,0],[u[0]+l[0],u[1]+l[1],u[2]+l[2]]),r=b.r||.1;
  const w1=b.full?1:ss(-r*.6,r*1.1,dot(p,b.A,u)),w2=b.full===2?1:ss(-r*.6,r*.6,dot(p,b.J,m));const wi=b.type==='wing';return[t,b.off||0,w1,w2*(b.s||1),wi?Math.abs(b.A[0]):b.A[1],wi?b.A[1]:b.A[2],wi?Math.abs(b.J[0]):b.J[1],wi?b.J[1]:b.J[2]]}
 if(b.type==='tail'||b.type==='cloth'){const d=b.type==='tail'?Math.abs(p[2]-b.A[2]):Math.abs(p[1]-b.A[1]);return[t,b.off||0,cl(d/b.len),0,b.A[1],b.A[2],0,0]}
 const A=b.A||[0,0,0];return[t,b.off||0,1,0,b.type==='spin'?A[0]:A[1],A[2],b.type==='rotor'?0:0,0]}
const vert=(p,n,c,o,ao)=>({p,n,c,b:bind(p,o.b),g:o.g||0,t:o.t||0,m:MAT[o.m||'skin'],ao});
/* ---- hard parts: machines, weapons, plates ---- */
const tf=(g,p=[0,0,0],r=[0,0,0],s=[1,1,1])=>g.applyMatrix4(new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),V(...s)));
function bev(w,h,d,b){b=Math.min(b??Math.min(w,h,d)*.16,w*.49,h*.49,d*.49);const x=w/2,y=h/2,z=d/2,P=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[-1,1])P.push([[sx*x,sy*(y-b),sz*(z-b)],[sx*(x-b),sy*y,sz*(z-b)],[sx*(x-b),sy*(y-b),sz*z]]);return hull(P.flat())}
function hull(pts){const p=pts.flat?pts:pts,T=[],n=p.length,eps=1e-6,done=new Set();for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){const a=V(...p[i]),nn=V(...p[j]).sub(a).cross(V(...p[k]).sub(a));if(nn.length()<1e-9)continue;nn.normalize();let pos=0,neg=0;const on=[];for(let q=0;q<n;q++){const d=nn.dot(V(...p[q]).sub(a));if(d>eps)pos++;else if(d<-eps)neg++;else on.push(q)}if(pos&&neg)continue;const key=on.join();if(done.has(key))continue;done.add(key);if(pos)nn.negate();const c=on.reduce((s,q)=>s.add(V(...p[q])),V(0,0,0)).multiplyScalar(1/on.length),ux=V(...p[on[0]]).sub(c).normalize(),uy=nn.clone().cross(ux);on.sort((s,t)=>{const A=V(...p[s]).sub(c),B=V(...p[t]).sub(c);return Math.atan2(A.dot(uy),A.dot(ux))-Math.atan2(B.dot(uy),B.dot(ux))});for(let q=1;q<on.length-1;q++)T.push(...p[on[0]],...p[on[q]],...p[on[q+1]])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T,3));return g}
/* side outline [z,y] pushed out to a width, edges bevelled */
function prof(pts,w,b=.04){const s=new THREE.Shape(pts.map(([z,y])=>new THREE.Vector2(-z,y)));return new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:8}).translate(0,0,-(w-b*2)/2).rotateY(Math.PI/2)}
/* flat outline [x,z] with thickness, for wings and fins */
function plate(pts,h,b=.02){const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z)));return new THREE.ExtrudeGeometry(s,{depth:h-b*2,bevelEnabled:true,bevelThickness:b,bevelSize:b*2,bevelOffset:-b*2,bevelSegments:1}).translate(0,0,-(h-b*2)/2).rotateX(-Math.PI/2)}
/* body lofted through cross sections: [z, y, half width, half height, squareness] */
function loft(S,seg=20){const P=[],T=[];for(const[z,y,w,h,q=2]of S)for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=2/q;P.push([Math.sign(c)*Math.abs(c)**e*w,y+Math.sign(s)*Math.abs(s)**e*h,z])}for(let j=0;j<S.length-1;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg;T.push(...P[a],...P[b],...P[d],...P[a],...P[d],...P[c])}
 for(const[j,f]of[[0,1],[S.length-1,0]])for(let i=1;i<seg-1;i++){const a=P[j*seg],b=P[j*seg+i],c=P[j*seg+i+1];f?T.push(...a,...c,...b):T.push(...a,...b,...c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T,3));return g}
const lathe=(pts,seg=18)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const cyl=(r,h,seg=16,r2=r,b=Math.min(r,h)*.12)=>lathe([[0,-h/2],[r-b,-h/2],[r,-h/2+b],[r2,h/2-b],[r2-b,h/2],[0,h/2]],seg);
const tube=(pts,r,seg=6,n=pts.length*4)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'catmullrom',.2),n,r,seg,false);
/* curved sheet: cloth and wing skin, f(u,v) gives a point */
function sheet(f,nu=8,nv=8){const T=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=f(i/nu,j/nv),b=f((i+1)/nu,j/nv),c=f((i+1)/nu,(j+1)/nv),d=f(i/nu,(j+1)/nv);T.push(...a,...b,...c,...a,...c,...d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T,3));return g}
function split(P,max){let out=[];const st=[];for(let i=0;i<P.length;i+=9)st.push(P.slice(i,i+9));while(st.length){const t=st.pop(),L=[0,1,2].map(k=>{const a=k*3,b=(k+1)%3*3;return Math.hypot(t[a]-t[b],t[a+1]-t[b+1],t[a+2]-t[b+2])}),m=Math.max(...L);if(m<=max){out.push(...t);continue}const k=L.indexOf(m),a=t.slice(k*3,k*3+3),b=t.slice((k+1)%3*3,(k+1)%3*3+3),c=t.slice((k+2)%3*3,(k+2)%3*3+3),h=[0,1,2].map(i=>(a[i]+b[i])/2);st.push([...a,...h,...c],[...h,...b,...c])}return out}
/* parts: [geometry, options]; options may hold p, r, s (place), mir (mirror copy with its own bone) */
function hardMesh(parts,{max=.5,crease=.75,ao=true}={}){
 const V0=[],tri=[];
 for(const[g0,o]of parts)for(const mx of o.mir?[1,-1]:[1]){let g=g0.clone();if(g.index)g=g.toNonIndexed();tf(g,o.p,o.r,o.s);let P=Array.from(g.attributes.position.array);if(mx<0){for(let i=0;i<P.length;i+=9){for(const k of[0,3,6])P[i+k]*=-1;for(let k=0;k<3;k++){const t=P[i+3+k];P[i+3+k]=P[i+6+k];P[i+6+k]=t}}}
  P=split(P,o.max||max);let b=o.b||{type:'rigid'};if(mx<0){b=o.b2||{...b,A:b.A&&[-b.A[0],b.A[1],b.A[2]],J:b.J&&[-b.J[0],b.J[1],b.J[2]],E:b.E&&[-b.E[0],b.E[1],b.E[2]]}}
  const fn=[],H=new Map(),key=(i)=>[0,1,2].map(k=>Math.round(P[i+k]*2e3)).join();for(let i=0;i<P.length;i+=9){const a=V(P[i],P[i+1],P[i+2]),n=V(P[i+3],P[i+4],P[i+5]).sub(a).cross(V(P[i+6],P[i+7],P[i+8]).sub(a));fn.push(n);if(n.length()<1e-10)continue;for(let k=0;k<3;k++){const q=key(i+k*3);(H.get(q)||H.set(q,[]).get(q)).push(fn.length-1)}}
  const cc=Math.cos(o.crease??crease),c=col(o.c||'#888');for(let i=0,f=0;i<P.length;i+=9,f++){if(fn[f].length()<1e-10)continue;const u=fn[f].clone().normalize(),ids=[];for(let k=0;k<3;k++){const p=[P[i+k*3],P[i+k*3+1],P[i+k*3+2]],n=V(0,0,0);for(const q of H.get(key(i+k*3)))if(fn[q].clone().normalize().dot(u)>cc)n.add(fn[q]);n.normalize();ids.push(V0.length);V0.push({p,n:[n.x,n.y,n.z],c,o:{...o,b},ao:1})}tri.push(ids)}}
 if(ao&&V0.length)bake(V0,tri);
 const H=new Map(),v=[],i=[];for(const t of tri)for(const q of t){const a=V0[q],k=[...a.p.map(x=>Math.round(x*2e3)),...a.n.map(x=>Math.round(x*40)),...a.c.map(x=>x*99|0),a.o.m,a.o.g|0,a.o.b.type,a.o.b.off].join();if(!H.has(k)){H.set(k,v.length);v.push(vert(a.p,a.n,a.c,a.o,a.ao))}i.push(H.get(k))}return{v,i}}
/* darken corners by casting rays */
function bake(V0,tri){const N=tri.length,E=new Float64Array(N*9);tri.forEach((t,k)=>{const a=V0[t[0]].p,b=V0[t[1]].p,c=V0[t[2]].p;for(let i=0;i<3;i++){E[k*9+i]=a[i];E[k*9+3+i]=b[i]-a[i];E[k*9+6+i]=c[i]-a[i]}});
 let hi=0;for(const v of V0)for(const x of v.p)hi=Math.max(hi,Math.abs(x));const G=22,cs=hi*2.02/G,grid=Array.from({length:G**3},()=>[]),gi=x=>cl(Math.floor((x+hi*1.01)/cs),0,G-1);for(let k=0;k<N;k++){const o=k*9,b=[0,1,2].map(i=>{const p=[E[o+i],E[o+i]+E[o+3+i],E[o+i]+E[o+6+i]];return[gi(Math.min(...p)),gi(Math.max(...p))]});for(let x=b[0][0];x<=b[0][1];x++)for(let y=b[1][0];y<=b[1][1];y++)for(let z=b[2][0];z<=b[2][1];z++)grid[x+G*(y+G*z)].push(k)}
 const D=[];for(let i=0;i<20;i++){const y=1-(i+.5)/20*.96,r=Math.sqrt(1-y*y),a=i*2.39996;D.push([Math.cos(a)*r,y,Math.sin(a)*r])}const R=Math.min(1.1,hi*.5),memo=new Map();
 for(const v of V0){const mk=v.p.map(x=>Math.round(x*200)).join()+v.n.map(x=>Math.round(x*8)).join();if(memo.has(mk)){v.ao=memo.get(mk);continue}const n=V(...v.n),t=Math.abs(n.y)<.9?V(0,1,0):V(1,0,0),u=t.cross(n).normalize(),w=n.clone().cross(u);let occ=0,W=0;for(const d of D){const x=u.x*d[0]+n.x*d[1]+w.x*d[2],y=u.y*d[0]+n.y*d[1]+w.y*d[2],z=u.z*d[0]+n.z*d[1]+w.z*d[2];W+=d[1];const ox=v.p[0]+n.x*.012,oy=v.p[1]+n.y*.012,oz=v.p[2]+n.z*.012;let best=R,last=-1;if(y<0&&oy/-y<best)best=Math.max(.02,oy/-y);
   for(let s=cs*.25;s<R;s+=cs*.5){const c=gi(ox+x*s)+G*(gi(oy+y*s)+G*gi(oz+z*s));if(c===last)continue;last=c;for(const k of grid[c]){const o=k*9,ax=E[o+3],ay=E[o+4],az=E[o+5],bx=E[o+6],by=E[o+7],bz=E[o+8],px=y*bz-z*by,py=z*bx-x*bz,pz=x*by-y*bx,q=ax*px+ay*py+az*pz;if(Math.abs(q)<1e-9)continue;const f=1/q,sx=ox-E[o],sy=oy-E[o+1],sz=oz-E[o+2],U=f*(sx*px+sy*py+sz*pz);if(U<0||U>1)continue;const qx=sy*az-sz*ay,qy=sz*ax-sx*az,qz=sx*ay-sy*ax,Q=f*(x*qx+y*qy+z*qz);if(Q<0||U+Q>1)continue;const T=f*(bx*qx+by*qy+bz*qz);if(T>.01&&T<best)best=T}if(best<s)break}occ+=d[1]*(1-best/R)}
  v.ao=cl(1-occ/W*.95,.15,1);memo.set(mk,v.ao)}}
const join=(...ms)=>{const v=[],i=[];for(const m of ms){const o=v.length;v.push(...m.v);for(const q of m.i)i.push(q+o)}return{v,i}};
/* pack to bytes: 28 bytes a vertex */
function pack(m){const n=m.v.length,b=Buffer.alloc(12+n*28+m.i.length*(n>65535?4:2));let hi=0,hp=0;for(const v of m.v){for(const x of v.p)hi=Math.max(hi,Math.abs(x));for(const x of v.b.slice(4))hp=Math.max(hp,Math.abs(x))}hi=Math.max(hi,hp)+1e-4;b.writeUInt32LE(n,0);b.writeUInt32LE(m.i.length,4);b.writeFloatLE(hi,8);let o=12;for(const v of m.v){for(const x of v.p){b.writeInt16LE(Math.round(x/hi*32767),o);o+=2}for(const x of v.b.slice(4)){b.writeInt16LE(Math.round(x/hi*32767),o);o+=2}for(const x of v.n){b.writeInt8(Math.round(cl(x,-1,1)*127),o++)}for(const x of v.c)b.writeUInt8(Math.round(Math.sqrt(cl(x))*255),o++);b.writeUInt8(v.b[0],o++);b.writeInt8(Math.round(cl(v.b[1]/Math.PI/2,-1,1)*127),o++);b.writeUInt8(Math.round(v.b[2]*255),o++);b.writeInt8(Math.round(v.b[3]*127),o++);b.writeUInt8(Math.round(cl(v.g/3)*255),o++);b.writeUInt8(Math.round(cl(v.t)*255),o++);b.writeUInt8(v.m,o++);b.writeUInt8(Math.round(v.ao*255),o++)}for(const q of m.i){b.writeUInt16LE(q,o);o+=2}return b}
module.exports={Sculpt,TORSO,hardMesh,bev,hull,prof,plate,loft,lathe,cyl,tube,sheet,join,pack,fbm,noise,THREE,MS,cl,ss};
