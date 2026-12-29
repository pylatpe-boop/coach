// Mannequin 3D : squelette, muscles, matériel et mouvements. Corps CC0 (MakeHuman) dans body.js.
// Un seul dessin WebGL est déplacé d'écran en écran. Sans WebGL 2, l'appli garde l'ancienne silhouette.
const Body3D = (() => {
"use strict";
const smooth=t=>t*t*t*(t*(t*6-15)+10);
// ---------- Vecteurs et rotations (matrices 3x3 en lignes) ----------
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>mul(a,1/(len(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),rad=d=>d*Math.PI/180,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const mm=(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o;};
const tr=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],I=[1,0,0,0,1,0,0,0,1];
function rot(ax,a){const [x,y,z]=norm(ax),c=Math.cos(a),s=Math.sin(a),t=1-c;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];}
const RX=d=>rot([1,0,0],rad(d)),RY=d=>rot([0,1,0],rad(d)),RZ=d=>rot([0,0,1],rad(d));
const flip=m=>[m[0],-m[1],-m[2],-m[3],m[4],m[5],-m[6],m[7],m[8]],fx=v=>[-v[0],v[1],v[2]]; // symétrie gauche/droite
const basis=(d,h)=>{d=norm(d);h=norm(sub(h,mul(d,dot(h,d))));const k=cross(d,h);return [d[0],h[0],k[0],d[1],h[1],k[1],d[2],h[2],k[2]];};
const align=(d0,h0,d,h)=>mm(basis(d,h),tr(basis(d0,h0)));
function swing(a,b){a=norm(a);b=norm(b);const c=cross(a,b),s=len(c),d=dot(a,b);if(s<1e-6)return I;return rot(c,Math.atan2(s,d));}
function twistOf(R,ax){const w=[R[7]-R[5],R[2]-R[6],R[3]-R[1]],q=Math.sqrt(Math.max(0,1+R[0]+R[4]+R[8]))/2;if(q<1e-4)return Math.PI;return 2*Math.atan2(dot(mul(w,1/(4*q)),norm(ax)),q);}

// ---------- Squelette ----------
const R0=BODY.rest,L=n=>R0[n+"L"],BI=Object.fromEntries(BODY.bones.map((b,i)=>[b,i]));
const REST=(()=>{
  const S=L("ua1"),E=L("fa1"),W=L("hand"),H=L("th1"),K=L("sh"),A=L("foot");
  const knu=[2,3,4,5].map(i=>L("f"+i+"1")),mid=mul(knu.reduce(add),.25),hd=norm(sub(mid,W)),ac=norm(sub(L("f21"),L("f51")));
  const u=sub(E,S),f=sub(W,E),sw=norm(sub(W,S)),p=norm(sub(u,mul(sw,dot(u,sw))));
  return {S,E,W,H,K,A,u:norm(u),f:norm(f),lu:len(u),lf:len(f),eh:norm(cross(p,sw)),t:norm(sub(K,H)),s:norm(sub(A,K)),lt:len(sub(K,H)),ls:len(sub(A,K)),
    kh:norm(cross([0,0,1],norm(sub(A,H)))),hd,palm:norm(cross(hd,ac)),ac,palmC:sub(mid,W)};
})();
if(REST.palm[0]>0)REST.palm=mul(REST.palm,-1);
function two(root,end,l1,l2,pole){let d=sub(end,root),n=Math.min(len(d),(l1+l2)*.998);d=norm(d);const x=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=norm(sub(pole,mul(d,dot(pole,d))));
  return {mid:add(add(root,mul(d,x)),mul(p,h)),end:add(root,mul(d,n)),hinge:norm(cross(p,d))};}
// Pose -> matrices. Chaque os : rotation depuis la position de repos et position de son articulation.
function solve(P){
  const B={},put=(n,R,at)=>{B[n]={R,at};},child=(par,n)=>add(B[par].at,mv(B[par].R,sub(R0[n],R0[par]))); 
  const pr=mm(RY(P.yaw||0),mm(RX(P.pitch||0),RZ(P.roll||0)));put("pelvis",pr,P.hip);
  const sp=P.spine||0,tw=P.twist||0;let R=pr;
  for(const [n,par,k] of [["sp1","pelvis",.3],["sp2","sp1",.4],["chest","sp2",.3]]){R=mm(R,mm(RY(tw*k),RX(sp*k)));put(n,R,child(par,n));}
  put("neck",mm(R,RX((P.head||0)*.5)),child("chest","neck"));put("head",mm(R,RX(P.head||0)),child("neck","head"));
  for(const s of [1,-1]){
    const N=s>0?"L":"R",m=s>0?(v=>v):fx,M=s>0?(v=>v):flip;                 // le côté droit est calculé en miroir
    const Rp=M(pr),hipAt=add(m(P.hip),mv(Rp,sub(REST.H,R0.pelvis)));
    const F=(s>0?P.legL:P.legR)||P.leg||{p:[.1,.1,0]}, yaw=F.yaw||0,pt=F.pitch||0;
    const fwd=mv(mm(RY(yaw),RX(pt*.0)),[0,0,1]),pole=F.pole||add(fwd,[0,.0001,0]);
    const k=two(hipAt,F.p,REST.lt,REST.ls,pole),Rt=align(REST.t,REST.kh,sub(k.mid,hipAt),k.hinge),Rs=align(REST.s,REST.kh,sub(k.end,k.mid),k.hinge);
    const tdir=norm(sub(k.mid,hipAt)),S1=mm(swing(mv(Rp,REST.t),tdir),Rp),tt=twistOf(mm(Rt,tr(S1)),tdir);
    const out=(n,R,at)=>put(n+N,M(R),m(at));
    out("th1",mm(rot(tdir,tt*.5),S1),hipAt);out("th2",Rt,hipAt);out("sh",Rs,k.mid);
    const Rf=F.rot||mm(RY(yaw),RX(pt));out("foot",Rf,k.end);
    out("toe",F.rot||mm(RY(yaw),RX(F.toe===undefined?(pt>100?pt:Math.min(0,pt)):pt-F.toe)),add(k.end,mv(Rf,sub(L("toe"),REST.A))));
    // Bras
    const H=(s>0?P.armL:P.armR)||P.arm,Rc0=M(B.chest.R),cAt=add(m(B.chest.at),mv(Rc0,sub(L("clav"),R0.chest)));
    const hdir=norm(H.dir),palm=norm(sub(H.palm,mul(hdir,dot(H.palm,hdir))));
    let W=H.p||sub(sub(H.grip,mul(hdir,.088)),mul(palm,.034)),Rc=Rc0,S;
    for(let i=0;i<2;i++){S=add(cAt,mv(Rc,sub(REST.S,L("clav"))));const d=mv(tr(Rc0),norm(sub(W,S))),up=clamp((d[1]+.35)/1.35),fo=clamp(d[2])*(1-up);
      Rc=mm(Rc0,mm(RZ(24*up+(H.shrug||0)),RY(-9*fo-(H.reach||0))));}
    const e=two(S,W,REST.lu,REST.lf,H.pole),ud=norm(sub(e.mid,S)),fd=norm(sub(e.end,e.mid));
    const Ru=align(REST.u,REST.eh,ud,e.hinge),Re=align(REST.f,REST.eh,fd,e.hinge),Rh=align(REST.hd,REST.palm,hdir,palm);
    const Su=mm(swing(mv(Rc,REST.u),ud),Rc),ut=twistOf(mm(Ru,tr(Su)),ud),ht=twistOf(mm(mm(swing(hdir,mv(Re,REST.hd)),Rh),tr(Re)),mv(Re,REST.hd));
    out("clav",Rc,cAt);out("ua1",mm(rot(ud,ut*.45),Su),S);out("ua2",mm(rot(ud,ut*.85),Su),S);
    out("fa1",mm(rot(fd,ht*.25),Re),e.mid);out("fa2",mm(rot(fd,ht*.7),Re),e.mid);out("hand",Rh,e.end);
    const g=H.curl===undefined?1:H.curl,ax=mv(Rh,REST.ac);
    for(let i=1;i<=5;i++){let Rq=Rh,at=add(e.end,mv(Rh,sub(L("f"+i+"1"),REST.W)));
      for(let j=1;j<=3;j++){const a=i===1?[[12,38,30],[-6,-6,-8]]:[[52,72,38],[-22,-14,-10]],ang=g>=0?a[0][j-1]*g:-a[1][j-1]*g;
        const hv=mv(Rh,REST.hd),fist=i===1?clamp((g-1)*2.2):0,axis=i===1?norm(add(mul(hv,-.75),mul(ax,.35))):ax;Rq=mm(rot(axis,rad(-ang*(1-fist*2.4))*FS),Rq);if(fist&&j>1)Rq=mm(rot(cross(hv,mul(ax,-1)),rad(j===2?55:55)*fist),Rq);out("f"+i+j,Rq,at);
        if(j<3)at=add(at,mv(Rq,sub(L("f"+i+(j+1)),L("f"+i+j))));}}
    const key=s>0?"L":"R";B["grip"+key]={at:m(add(add(e.end,mul(hdir,.088)),mul(palm,.034))),dir:m(hdir),palm:m(palm),ax:m(ax),wrist:m(e.end)};B["toe_"+key]=m(k.end);
  }
  return B;
}
// Sens de fermeture des doigts : vers la paume.
const FS=(()=>{const v=mv(rot(REST.ac,-.3),REST.hd);return dot(v,REST.palm)>0?1:-1;})();
function pack(B){const o=new Float32Array(BODY.bones.length*12);BODY.bones.forEach((n,i)=>{const {R,at}=B[n],r=R0[n],t=sub(at,mv(R,r));for(let k=0;k<3;k++)o.set([R[k*3],R[k*3+1],R[k*3+2],t[k]],i*12+k*4);});return o;}

// ---------- Accessoires (formes simples) ----------
function shape(list){ // -> positions, normales, couleurs
  const p=[],n=[],c=[],tri=(A,B,C,na,nb,nc,k)=>{p.push(...A,...B,...C);n.push(...na,...nb,...nc);c.push(...k,...k,...k);};
  for(const o of list){const k=o.c;
    if(o.t==="cyl"){const d=norm(sub(o.b,o.a)),x=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),y=cross(d,x),q=o.q||28;
      for(let i=0;i<q;i++){const a=i/q*6.28319,b=(i+1)/q*6.28319,u=add(mul(x,Math.cos(a)),mul(y,Math.sin(a))),v=add(mul(x,Math.cos(b)),mul(y,Math.sin(b)));
        const A=add(o.a,mul(u,o.r)),B=add(o.a,mul(v,o.r)),C=add(o.b,mul(v,o.r2||o.r)),D=add(o.b,mul(u,o.r2||o.r));tri(A,B,C,u,v,v,k);tri(A,C,D,u,v,u,k);
        const m=mul(d,-1);tri(o.a,B,A,m,m,m,k);tri(o.b,D,C,d,d,d,k);}}
    if(o.t==="ball"){const q=22,h=12,f=(i,j)=>{const a=i/q*6.28319,b=j/h*3.14159;return [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];};
      for(let i=0;i<q;i++)for(let j=0;j<h;j++){const N=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],V=N.map(e=>add(o.a,mul(e,o.r)));tri(V[0],V[1],V[2],N[0],N[1],N[2],k);tri(V[0],V[2],V[3],N[0],N[2],N[3],k);}}
    if(o.t==="box"){const [X,Y,Z]=o.ax||[[1,0,0],[0,1,0],[0,0,1]],s=o.s;
      for(const [u,v,w,a,b,e] of [[X,Y,Z,0,1,2],[Y,Z,X,1,2,0],[Z,X,Y,2,0,1]])for(const g of [1,-1]){const m=mul(w,g),ce=add(o.a,mul(w,g*s[e])),q=(i,j)=>add(ce,add(mul(u,i*s[a]),mul(v,j*s[b])));tri(q(-1,-1),q(1,-1),q(1,1),m,m,m,k);tri(q(-1,-1),q(1,1),q(-1,1),m,m,m,k);}}
  }
  return {p:new Float32Array(p),n:new Float32Array(n),c:new Float32Array(c),count:p.length/3};
}
const STEEL=[.62,.65,.7],IRON=[.11,.12,.14],LIME=[.62,.82,.18],PAD=[.13,.15,.19],FRAME=[.3,.33,.38];
const PROPS={
  bar(B,o={}){const l=B.gripL.at,r=B.gripR.at,c=mul(add(l,r),.5),d=norm(sub(l,r)),w=o.w||.62,R=o.r||.225,at=k=>add(c,mul(d,k)),out=[{t:"cyl",a:at(-w-.36),b:at(w+.36),r:.0135,c:STEEL}];
    for(const s of [1,-1]){out.push({t:"cyl",a:at(s*w),b:at(s*(w+.025)),r:.032,c:STEEL},{t:"cyl",a:at(s*(w+.025)),b:at(s*(w+.36)),r:.0245,c:STEEL},{t:"cyl",a:at(s*(w+.028)),b:at(s*(w+.068)),r:R,c:IRON,q:44},{t:"cyl",a:at(s*(w+.026)),b:at(s*(w+.07)),r:R*.42,c:LIME});
      if(R>.2)out.push({t:"cyl",a:at(s*(w+.072)),b:at(s*(w+.102)),r:R*.72,c:IRON,q:40});}return out;},
  bells(B){return ["L","R"].flatMap(s=>{const g=B["grip"+s],a=k=>add(g.at,mul(g.ax,k));return [{t:"cyl",a:a(-.075),b:a(.075),r:.0145,c:STEEL},...[1,-1].flatMap(k=>[{t:"cyl",a:a(k*.066),b:a(k*.125),r:.05,c:IRON,q:6},{t:"cyl",a:a(k*.125),b:a(k*.129),r:.028,c:LIME}])];});},
  kettle(B){const l=B.gripL,r=B.gripR,c=mul(add(l.at,r.at),.5),d=norm(add(l.dir,r.dir)),x=norm(sub(l.at,r.at)),out=[],q=(a,h)=>add(c,add(mul(x,a),mul(d,h)));
    const pts=[[-.062,.11],[-.078,.05],[-.066,.01],[-.04,0],[.04,0],[.066,.01],[.078,.05],[.062,.11]];for(let i=0;i<7;i++){out.push({t:"cyl",a:q(...pts[i]),b:q(...pts[i+1]),r:.0165,c:STEEL,q:14},{t:"ball",a:q(...pts[i+1]),r:.0165,c:STEEL});}
    out.push({t:"ball",a:q(0,.185),r:.104,c:IRON},{t:"cyl",a:q(0,.27),b:q(0,.292),r:.07,c:LIME});return out;},
  bench(B,o={}){const y=o.y||.42,z=o.z||0;return [{t:"box",a:[0,y-.035,z],s:[.14,.035,.62],c:PAD},{t:"box",a:[0,y-.085,z],s:[.03,.018,.58],c:FRAME},...[1,-1].flatMap(s=>[{t:"box",a:[0,(y-.09)/2,z+s*.48],s:[.028,(y-.09)/2,.028],c:FRAME},{t:"box",a:[0,.018,z+s*.48],s:[.24,.018,.03],c:FRAME}])];},
  pull(B,o){return [{t:"cyl",a:[-.72,o.y,o.z],b:[.72,o.y,o.z],r:.016,c:STEEL},...[1,-1].flatMap(s=>[{t:"box",a:[s*.72,o.y/2+.03,o.z],s:[.03,o.y/2+.03,.03],c:FRAME},{t:"box",a:[s*.72,.02,o.z],s:[.03,.02,.35],c:FRAME}])];},
  small(B,o={}){return PROPS.bar(B,{w:.36,r:.115,...o});},
  grip(B,o={}){const l=B.gripL.at,r=B.gripR.at,c=mul(add(l,r),.5),d=norm(sub(l,r)),w=o.w||.26;return [{t:"cyl",a:add(c,mul(d,w)),b:add(c,mul(d,-w)),r:.0135,c:STEEL}];},
  // Poulie : colonne, roue et câble jusqu'aux points donnés.
  cable(a,to,o={}){const s=o.side,h=Math.max(a[1]+.12,2.1),x=s?a[0]+Math.sign(a[0])*.1:a[0],z=s?a[2]:a[2]+(o.back?-.1:.1);
    return [{t:"box",a:[x,h/2,z],s:s?[.035,h/2,.09]:[.09,h/2,.035],c:FRAME},{t:"box",a:[x,.02,z],s:[.26,.02,.26],c:FRAME},{t:"cyl",a:s?[a[0],a[1],a[2]-.02]:[a[0]-.02,a[1],a[2]],b:s?[a[0],a[1],a[2]+.02]:[a[0]+.02,a[1],a[2]],r:.045,c:IRON},...(Array.isArray(to[0])?to:[to]).map(p=>({t:"cyl",a:a,b:p,r:.005,c:LIME,q:8}))];},
  rope(B,c){return ["L","R"].flatMap(s=>{const g=B["grip"+s],e=add(g.at,mul(g.ax,g.ax[1]>0?-.07:.07));return [{t:"cyl",a:c,b:g.at,r:.012,c:STEEL,q:10},{t:"cyl",a:g.at,b:e,r:.013,c:STEEL,q:10},{t:"ball",a:e,r:.022,c:IRON}];});},
  // Planche inclinée ou dossier : centre du bas, longueur, angle depuis l'horizontale (la tête va vers l'arrière).
  back(z,y,l,a,o={}){const r=rad(a),u=[0,Math.sin(r),-Math.cos(r)],n=[0,Math.cos(r),Math.sin(r)],c=add([0,y,z],add(mul(u,l/2),mul(n,-.035)));return [{t:"box",a:c,s:[o.w||.14,l/2,.035],ax:[[1,0,0],u,n],c:PAD}];},
  seat(z,y,o={}){const l=o.l||.2;return [{t:"box",a:[0,y-.035,z],s:[o.w||.18,.035,l],c:PAD},{t:"box",a:[0,(y-.07)/2,z],s:[.035,(y-.07)/2,.035],c:FRAME},{t:"box",a:[0,.018,z],s:[.24,.018,.2],c:FRAME}];},
  cross(z,y){return [{t:"box",a:[0,y-.035,z],s:[.5,.035,.14],c:PAD},...[1,-1].map(s=>({t:"box",a:[s*.38,(y-.07)/2,z],s:[.03,(y-.07)/2,.1],c:FRAME}))];},
  hold(B,l=.07){return ['L','R'].map(s=>{const g=B['grip'+s];return {t:'cyl',a:add(g.at,mul(g.ax,-l)),b:add(g.at,mul(g.ax,l)),r:.0145,c:STEEL,q:14};});},
  one(at,ax,o={}){const a=k=>add(at,mul(ax,k));return [{t:"cyl",a:a(-.075),b:a(.075),r:.0145,c:STEEL},...[1,-1].flatMap(k=>[{t:"cyl",a:a(k*.066),b:a(k*.125),r:.05,c:IRON,q:6},{t:"cyl",a:a(k*.125),b:a(k*.129),r:.028,c:LIME}])];},
  mat(B,o={}){return [{t:"box",a:[0,.004,o.z||0],s:[.36,.004,.98],c:[.17,.2,.26]}];}
};

// ---------- Affichage WebGL2 ----------
const NB=BODY.bones.length,VSB=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aJ;layout(location=4)in vec4 aW;layout(location=5)in vec3 aC;
uniform vec4 B[${NB*3}];uniform mat4 VP,SM;uniform vec3 lo,hi;uniform int kind;out vec3 vP,vN,vC;out vec2 vU;out vec4 vS;
void main(){vec3 p=aP,n=aN;if(kind==1){p=lo+aP*(hi-lo);vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0);for(int i=0;i<4;i++){int j=int(aJ[i])*3;r0+=B[j]*aW[i];r1+=B[j+1]*aW[i];r2+=B[j+2]*aW[i];}
 vec4 q=vec4(p,1.);p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));n=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));}
 vP=p;vN=n;vU=aU;vC=aC;vS=SM*vec4(p,1.);gl_Position=VP*vec4(p,1.);}`;
const FSB=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;in vec3 vP,vN,vC;in vec2 vU;in vec4 vS;out vec4 o;
uniform sampler2D tA,tB;uniform sampler2DShadow tS;uniform vec3 eye,sun;uniform int kind;uniform float pulse,texel;
float shade(float b){vec3 s=vS.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float t=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)t+=texture(tS,vec3(s.xy+vec2(i,j)*texel*1.3,s.z-b));return t/25.;}
void main(){vec3 n=normalize(vN),v=normalize(eye-vP),l=normalize(sun);vec3 base;float gloss=.12,cav=1.;
 if(kind==2){float d=length(vP.xz);vec2 g=abs(fract(vP.xz*2.+.5)-.5)/fwidth(vP.xz*2.);float ln=(1.-clamp(min(g.x,g.y),0.,1.))*.035;vec3 bg=vec3(.086,.102,.125);float f=1.-smoothstep(.9,2.3,d);float sh=mix(.42,1.,shade(.002));o=vec4(mix(bg,(vec3(.115,.134,.163)+ln)*sh,f),1.);return;}
 if(kind==0){base=vC;gloss=.35;}
 else{vec4 a=texture(tA,vU);float ts=1./1024.;float hx=texture(tA,vU+vec2(ts,0)).a-texture(tA,vU-vec2(ts,0)).a,hy=texture(tA,vU+vec2(0,ts)).a-texture(tA,vU-vec2(0,ts)).a;
  vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);vec2 dh=vec2(hx,hy)*.5/ts*BUMP;float hX=dot(dh,ux),hY=dot(dh,uy);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
  vec3 g=(abs(det)>1e-12)?sign(det)*(hX*r1+hY*r2)/abs(det):vec3(0);float gl=length(g);g*=min(1.,.9/max(gl,1e-4));n=normalize(n-g);
  cav=mix(.80,1.06,smoothstep(.05,.8,a.a));vec3 cl=texture(tB,vU).rgb;base=cl;gloss=.16;
  float hot=a.r,sec=a.g;vec3 H=vec3(.60,.86,.12),S=vec3(.18,.56,.60);base=mix(base,S,sec*.72);base=mix(base,H,hot*(.80+.2*pulse));}
 float sh=shade(.0022+.003*(1.-max(dot(n,l),0.)));float df=max(dot(n,l),0.)*sh;float wrap=max((dot(n,l)+.45)/1.45,0.);
 float sky=.5+.5*n.y;vec3 fill=normalize(vec3(-l.x,.25,-l.z*.6));float f2=max(dot(n,fill),0.);float rim=pow(1.-max(dot(n,v),0.),3.);
 vec3 c=base*(vec3(.17,.19,.23)*(.55+.75*sky)*cav+vec3(1.,.97,.92)*(df*.78+wrap*.10*sh)*cav+vec3(.55,.68,.9)*f2*.20);
 vec3 h=normalize(l+v);c+=gloss*pow(max(dot(n,h),0.),34.)*sh+base*pow(max(dot(n,v),0.),1.5)*.26*cav+rim*vec3(.55,.68,.85)*.17*(.4+.6*sky);
 c=pow(c,vec3(.88));o=vec4(c,1.);}`.replace(/BUMP/g,"BUMPK");
const BUMPK=(BODY.bump||.0042).toFixed(5);
const VSD=VSB,FSD=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1);}`;
const b64=s=>{const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a;};
function mat4mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;}
function look(e,t){const f=norm(sub(t,e)),r=norm(cross(f,[0,1,0])),u=cross(r,f);return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1]);}
const persp=(fy,as,n,f)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);};
const ortho=(w,n,f)=>new Float32Array([1/w,0,0,0,0,1/w,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
async function Viewer(cv){
  const gl=cv.getContext("webgl2",{antialias:true,preserveDrawingBuffer:true,powerPreference:"low-power"});if(!gl)throw new Error("webgl2");
  const prog=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f.replace(/BUMPK/g,BUMPK)]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const U={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace("[0]","");U[n]=gl.getUniformLocation(p,n);}return {p,U};};
  const main=prog(VSB,FSB),dep=prog(VSD,FSD),raw=b64(BODY.bin).buffer,n=BODY.n,t=BODY.t;let o=0;
  const attr=(loc,size,type,nz,bytes)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw,o,bytes),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,type,nz,0,0);o+=bytes;};
  const body=gl.createVertexArray();gl.bindVertexArray(body);attr(0,3,gl.UNSIGNED_SHORT,true,n*6);attr(2,2,gl.UNSIGNED_SHORT,true,n*4);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(raw,o,t*6),gl.STATIC_DRAW);o+=t*6;
  attr(1,3,gl.BYTE,true,n*3);attr(3,4,gl.UNSIGNED_BYTE,false,n*4);attr(4,4,gl.UNSIGNED_BYTE,true,n*4);
  const prop=gl.createVertexArray(),pb=[0,1,2].map(()=>gl.createBuffer());gl.bindVertexArray(prop);[[0,0],[1,1],[5,2]].forEach(([l,i])=>{gl.bindBuffer(gl.ARRAY_BUFFER,pb[i]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0);});
  const floor=gl.createVertexArray(),fb=gl.createBuffer();gl.bindVertexArray(floor);gl.bindBuffer(gl.ARRAY_BUFFER,fb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-4,0,-4,-4,0,4,4,0,4,-4,0,-4,4,0,4,4,0,-4]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.bindVertexArray(null);
  // Ombre portée
  const SZ=1024,sh=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sh);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sh,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  // Carte des muscles
  const img=new Image();img.src="data:image/png;base64,"+BODY.map;await img.decode();const N=img.width,c2=document.createElement("canvas");c2.width=c2.height=N;const cx=c2.getContext("2d",{willReadFrequently:true});cx.drawImage(img,0,0);const px=cx.getImageData(0,0,N,N).data;
  const tex=(u8,unit,N=img.width)=>{const T=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,T);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,u8);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return T;};
  const CLOTH=[[178,184,192],[44,50,60],[214,218,224],[120,205,40],[62,58,56],[96,104,114]],colr=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const k=CLOTH[Math.min(5,px[i*4]&7)];colr.set([k[0],k[1],k[2],255],i*4);}
  for(let r=0;r<2;r++){const q=colr.slice();for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=(y*N+x)*4;if(y<12&&x>N-13)continue;for(let k=0;k<3;k++)colr[i+k]=(q[i+k]*2+q[i+k-4]+q[i+k+4]+q[i+k-N*4]+q[i+k+N*4])/6;}}
  const tB=tex(colr,1);let tA=null,propN=0;
  const stock=new Map();
  function muscles(id,on,sec,half){const key=id+(half?"~":"");let T=stock.get(key);
    if(!T){const act=new Uint8Array(32),se=new Uint8Array(32);on.forEach(m=>act[BODY.muscles.indexOf(m)]=1);sec.forEach(m=>se[BODY.muscles.indexOf(m)]=1);
      const s=half?2:1,M=N/s,d=new Uint8Array(M*M*4);for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=(y*s*N+x*s)*4,o=(y*M+x)*4,k=px[i]>>3,c=px[i+1];d[o]=act[k]*c;d[o+1]=se[k]*c;d[o+3]=px[i+2];}T=tex(d,0,M);}
    stock.delete(key);stock.set(key,T);tA=T;while(stock.size>14){const [k,o]=stock.entries().next().value;stock.delete(k);gl.deleteTexture(o);}}
  gl.enable(gl.DEPTH_TEST);const sun=[.55,1.25,.75];
  function draw(B,props,cam,pulse){
    const g=shape(props);gl.bindVertexArray(null);[g.p,g.n,g.c].forEach((a,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,pb[i]);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);});propN=g.count;
    const bones=pack(B),ct=[cam.target[0],.6,cam.target[2]],SM=mat4mul(ortho(1.55,.5,7),look(add(ct,mul(norm(sun),3.6)),ct));
    const pass=(P,VP,floorToo)=>{gl.useProgram(P.p);gl.uniformMatrix4fv(P.U.VP,false,VP);if(P.U.SM)gl.uniformMatrix4fv(P.U.SM,false,SM);gl.uniform4fv(P.U.B,bones);gl.uniform3fv(P.U.lo,BODY.lo);gl.uniform3fv(P.U.hi,BODY.hi);
      gl.uniform1i(P.U.kind,1);gl.bindVertexArray(body);gl.drawElements(gl.TRIANGLES,t*3,gl.UNSIGNED_SHORT,0);
      if(propN){gl.uniform1i(P.U.kind,0);gl.bindVertexArray(prop);gl.drawArrays(gl.TRIANGLES,0,propN);}
      if(floorToo){gl.uniform1i(P.U.kind,2);gl.bindVertexArray(floor);gl.drawArrays(gl.TRIANGLES,0,6);}};
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);pass(dep,SM,false);gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.086,.102,.125,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tA);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tB);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,sh);
    gl.useProgram(main.p);gl.uniform1i(main.U.tA,0);gl.uniform1i(main.U.tB,1);gl.uniform1i(main.U.tS,2);gl.uniform3fv(main.U.eye,cam.eye);gl.uniform3fv(main.U.sun,sun);gl.uniform1f(main.U.pulse,pulse);gl.uniform1f(main.U.texel,1/SZ);
    pass(main,cam.VP,true);
  }
  return {draw,muscles,gl,cv};
}
function camera(yaw,pitch,target,size,as){const d=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],fy=rad(26),dist=size/2/Math.tan(fy/2)/Math.min(1,as*1.22),eye=add(target,mul(d,dist));if(eye[1]<.06)eye[1]=.06;return {eye,target,VP:mat4mul(persp(fy,as,.3,30),look(eye,target))};}
// ---------- Mouvements. y : hauteur, z : avant, x : côté gauche (le droit est symétrique). d : 0 départ, 1 fin d'effort ----------
const UPRIGHT={hip:[0,.925,-.008],leg:{p:[.12,.072,.0],yaw:8}};
const hang=(o={})=>({p:[.27,.86,.03],dir:[.02,-1,.06],palm:[-1,0,-.1],pole:[.3,0,-1],curl:.35,...o});
// Point le plus avancé des jambes à une hauteur donnée.
function legFront(B,y){let z=-9;const f=(a,b,r1,r2)=>{for(let i=0;i<=24;i++){const t=i/24,c=mix(a,b,t),r=lerp(r1,r2,t),h=y-c[1];if(Math.abs(h)<r)z=Math.max(z,c[2]+Math.sqrt(r*r-h*h));}};f(B.pelvis.at,B.pelvis.at,.108,.108);f(B.th1L.at,B.shL.at,.122,.068);f(B.shL.at,B.footL.at,.06,.044);return z;}
const EX={
 squat:{name:"Squat",on:["quadriceps","fessiers"],sec:["adducteurs","lombaires","ischios"],muscles:"cuisses et fessiers · en soutien : adducteurs, arrière des cuisses, bas du dos",
  phases:[[1.9,0,1,"Descendez : hanches en arrière, talons au sol."],[.35,1,1,"En bas : genoux dans l'axe des pieds, dos neutre."],[1.3,1,0,"Poussez dans le sol et soufflez."],[.6,0,0,"Debout, hanches tendues, sans cambrer."]],
  pose:d=>({hip:[0,lerp(.918,.475,d),lerp(-.008,-.225,Math.pow(d,.8))],pitch:36*Math.sin(d*1.57),spine:4*d,head:-24*d,leg:{p:[.165,.072,.0],yaw:lerp(16,20,d),pole:[lerp(.3,.48,d),0,1]},
   arm:{p:mix([.25,.88,.06],[.17,.90,.60],smooth(d)),dir:mix([0,-1,.1],[-.05,.02,1],d),palm:mix([-1,0,0],[-.35,-1,0],d),pole:[.6,-.8,-.4],curl:-.4}}),view:[.95,.12],target:[0,.86,.04],size:2.05},
 pompes:{name:"Pompes",on:["pec","triceps","delt_a"],sec:["abdos","obliques"],muscles:"pectoraux, triceps, avant des épaules · en soutien : abdominaux",
  phases:[[1.9,0,1,"Descendez, coudes à environ 45° du buste."],[.3,1,1,"Poitrine près du sol, corps aligné."],[1.2,1,0,"Repoussez le sol et soufflez."],[.5,0,0,"Bras tendus, ventre et fessiers serrés."]],
  pose:d=>{const a=lerp(20.5,4.2,d),A=[.09,.173,-.78],t=rad(a),hip=[0,A[1]+.862*Math.sin(t)-.005,A[2]+.862*Math.cos(t)];
   return {hip,pitch:90-a,head:-14,leg:{p:A,yaw:0,pitch:78-a*.4,pole:[0,-1,.3]},arm:{p:[.265,.062,.535],dir:[.06,-.03,1],palm:[0,-1,-.03],pole:[.75,.35,-.75],curl:-.45}};},view:[1.05,.2],target:[0,.3,.0],size:2.5,props:B=>PROPS.mat(B)},
 curl:{name:"Curl haltères",on:["biceps"],sec:["avantbras","delt_a"],muscles:"biceps · en soutien : avant-bras",
  phases:[[1.3,0,1,"Montez en soufflant, coudes près du corps."],[.35,1,1,"Serrez les biceps, sans avancer les coudes."],[1.9,1,0,"Redescendez lentement."],[.4,0,0,"Bras presque tendus, buste immobile."]],
  pose:d=>{const u=rad(lerp(2,10,d)),f=u+rad(lerp(10,126,d)),E=[.268,1.385-.012-.252*Math.cos(u),-.0+.252*Math.sin(u)],dir=[.05,-Math.cos(f),Math.sin(f)],W=add(E,mul(norm(dir),.266)),s=smooth(clamp((d-.16)*2.2));
   return {...UPRIGHT,head:2,arm:{p:W,dir,palm:mix([-1,0,.1],norm([-.12,Math.sin(f),Math.cos(f)]),s),pole:[.02,-1,-.45]}};},view:[.6,.08],target:[0,.9,.05],size:2.0,props:B=>PROPS.bells(B)},
 souleve:{name:"Soulevé de terre",on:["fessiers","ischios","lombaires"],sec:["quadriceps","trap","dorsal","avantbras"],muscles:"fessiers, arrière des cuisses, bas du dos · en soutien : cuisses, trapèzes, dorsaux",
  phases:[[1.5,0,1,"Poussez le sol, barre contre les jambes."],[.5,1,1,"Hanches tendues, épaules basses, sans cambrer."],[1.7,1,0,"Reculez les hanches, dos plat."],[.5,0,0,"Au sol : dos neutre, bras tendus, ventre serré."]],
  // La barre glisse devant les jambes : sa position est déduite de la surface des tibias, genoux et cuisses.
  pose:d=>{const k=d<.45?d/.45:(d-.45)/.55,q=(a,b,c)=>{const m1=(b-a)/.45,m2=(c-b)/.55,m=(m1+m2)/2*.9;const H=(p0,p1,t0,t1,t)=>{const u=t*t,w=u*t;return (2*w-3*u+1)*p0+(w-2*u+t)*t0+(3*u-2*w)*p1+(w-u)*t1;};return d<.45?H(a,b,m1*.45,m*.45,k):H(b,c,m*.55,m2*.4*.55,k);};
   const P={hip:[0,q(.60,.805,.922),q(-.315,-.325,-.012)],pitch:q(57,45,0),head:q(-26,-16,0),leg:{p:[.115,.072,-.05],yaw:8,pole:[.12,0,1]}},B=solve({...P,arm:hang()}),S=B.ua1L.at;
   let y=.5,z=.05;for(let i=0;i<6;i++){{const f=legFront(B,y)+.029,g=.074;z=(f+g+Math.sqrt((f-g)*(f-g)+.0004))/2;}const dz=z+.034-S[2];y=S[1]-Math.sqrt(Math.max(.01,.603*.603-dz*dz-.005));}
   const dir=norm([.02,S[1]*-1+y,z-S[2]]);P.arm={grip:[.262,y,z],dir,palm:[0,dir[2],-1],pole:[.35,0,-1]};return P;},view:[1.0,.12],target:[0,.8,0],size:2.1,props:B=>PROPS.bar(B)},
 couche:{name:"Développé couché",on:["pec","triceps","delt_a"],sec:["avantbras"],muscles:"pectoraux, triceps, avant des épaules",
  phases:[[1.8,0,1,"Descendez la barre vers le bas de la poitrine."],[.35,1,1,"Avant-bras verticaux, omoplates serrées."],[1.2,1,0,"Poussez en soufflant, pieds ancrés au sol."],[.5,0,0,"Bras tendus, au-dessus des épaules."]],
  pose:d=>({hip:[0,.53,.34],pitch:-90,spine:-7,head:7,leg:{p:[.27,.072,.60],yaw:16,pole:[.45,1,.6]},arm:{grip:[.38,lerp(1.115,.755,d),lerp(-.115,.055,d)],dir:[.0,1,-.1],palm:[0,.1,1],pole:[.75,-.6,.42]}}),view:[1.0,.32],target:[0,.6,0],size:2.3,props:B=>[...PROPS.bench(B,{y:.415,z:-.12}),...PROPS.bar(B)]},
 rowing:{name:"Rowing barre",on:["dorsal","hautdos","trap"],sec:["biceps","delt_p","lombaires","avantbras"],muscles:"dorsaux, haut du dos, trapèzes · en soutien : biceps, arrière des épaules",
  phases:[[1.1,0,1,"Tirez les coudes vers l'arrière en soufflant."],[.4,1,1,"Barre au nombril, omoplates rapprochées."],[1.6,1,0,"Redescendez en contrôlant."],[.35,0,0,"Bras tendus, dos plat et immobile."]],
  pose:d=>({hip:[0,.80,-.24],pitch:56,spine:0,head:-26,leg:{p:[.125,.072,-.02],yaw:9,pole:[.2,0,1]},arm:{grip:[.25,lerp(.565,.845,d),lerp(.17,.155,d)],dir:[-.02,-1,lerp(.02,.22,d)],palm:[0,lerp(.02,-.2,d),-1],pole:[.32,.4,-1],reach:lerp(5,-14,d)}}),view:[2.3,.25],target:[0,.75,.0],size:2.0,props:B=>PROPS.bar(B)},
 militaire:{name:"Développé militaire",on:["delt_a","delt_l","triceps"],sec:["trap","pec","abdos"],muscles:"épaules, triceps · en soutien : trapèzes, haut des pectoraux, abdominaux",
  phases:[[1.2,0,1,"Poussez au-dessus de la tête en soufflant."],[.4,1,1,"Bras tendus, barre au-dessus du milieu du pied."],[1.7,1,0,"Redescendez jusqu'aux clavicules."],[.4,0,0,"Coudes sous la barre, fessiers serrés."]],
  pose:d=>({...UPRIGHT,pitch:lerp(-4,0,d),head:lerp(-10,4,d),arm:{grip:[.255,lerp(1.455,2.045,d),lerp(.135,.0,smooth(d))+.13*Math.sin(d*3.14)],dir:[.0,1,lerp(-.35,-.18,d)],palm:[0,lerp(.35,.18,d),1],pole:[lerp(.35,1,d),lerp(-1,-.2,d),lerp(.3,.35,d)]}}),view:[.6,.05],target:[0,1.06,.02],size:2.5,props:B=>PROPS.bar(B)},
 fente:{name:"Fente haltères",on:["quadriceps","fessiers"],sec:["ischios","adducteurs","mollets"],muscles:"cuisses et fessiers · en soutien : arrière des cuisses, mollets",
  phases:[[1.7,0,1,"Descendez droit, le genou arrière vers le sol."],[.35,1,1,"Genou avant au-dessus du pied, buste droit."],[1.2,1,0,"Poussez dans le talon avant."],[.5,0,0,"Remontez sans verrouiller le genou."]],
  pose:d=>({hip:[0,lerp(.835,.54,d),lerp(-.02,-.03,d)],pitch:lerp(3,8,d),head:-4,legL:{p:[.11,.072,.33],yaw:4,pole:[.08,0,1]},legR:{p:[.11,lerp(.156,.18,d),lerp(-.44,-.47,d)],yaw:2,pitch:lerp(42,62,d),pole:[.05,-.3,1]},arm:hang({p:add([.27,-.06,.02],[0,lerp(.835,.54,d),lerp(0,.03,d)])})}),view:[1.1,.1],target:[0,.82,-.03],size:2.0,props:B=>PROPS.bells(B)},
 traction:{name:"Traction",on:["dorsal","biceps"],sec:["hautdos","trap","avantbras","delt_p","abdos"],muscles:"dorsaux, biceps · en soutien : haut du dos, avant-bras",
  phases:[[1.3,0,1,"Tirez les coudes vers les côtes en soufflant."],[.35,1,1,"Menton au-dessus de la barre, épaules basses."],[1.9,1,0,"Descendez en contrôlant."],[.4,0,0,"Bras tendus, épaules actives."]],
  pose:d=>{const y=lerp(1.17,1.615,d),z=lerp(-.02,-.13,d);return {hip:[0,y,z],pitch:lerp(4,-9,d),spine:lerp(0,-6,d),head:lerp(-8,-8,d),leg:{p:[.075,y-.80,z-.20],yaw:0,pitch:42,toe:0,pole:[.1,0,1]},arm:{grip:[.31,2.22,0],dir:[.05,1,.12],palm:[0,-.12,1],pole:[1,-.35,lerp(.35,-.1,d)],shrug:lerp(6,-10,d)}};},view:[2.55,.02],target:[0,1.25,0],size:2.75,props:B=>PROPS.pull(B,{y:2.22,z:0})},
 swing:{name:"Swing kettlebell",on:["fessiers","ischios"],sec:["lombaires","abdos","delt_a","trap","quadriceps"],muscles:"fessiers, arrière des cuisses · en soutien : dos, abdominaux, épaules",linear:true,
  phases:[[.62,0,1,"Projetez les hanches vers l'avant et soufflez."],[.12,1,1,"Debout, gainé : les bras ne tirent pas."],[.66,1,0,"Laissez redescendre, puis pliez aux hanches."],[.06,0,0,"Dos plat, tibias presque verticaux."]],
  pose:d=>{const h=smooth(clamp(d*1.75)),a=rad(lerp(-28,86,d)),pit=lerp(66,0,h),hip=[0,lerp(.75,.918,h),lerp(-.27,.0,h)],sh=add(hip,[0,.452*Math.cos(rad(pit)),.452*Math.sin(rad(pit))]);const r=.565,dir=[-.0,-Math.cos(a),Math.sin(a)],g=add(sh,mul(dir,r));
   return {hip,pitch:pit,head:lerp(-30,0,h),leg:{p:[.24,.072,-.02],yaw:22,pole:[.6,0,1]},arm:{grip:[.036,g[1],g[2]],dir:[-.12,dir[1],dir[2]],palm:norm(cross(dir,[-1,0,0])),pole:[1,-.3,-.2],reach:10}};},view:[1.2,.1],target:[0,.86,.12],size:2.15,props:B=>PROPS.kettle(B)},
 laterales:{name:"Élévations latérales",on:["delt_l"],sec:["trap","delt_a","delt_p"],muscles:"côté des épaules · en soutien : trapèzes",
  phases:[[1.2,0,1,"Montez les bras sur les côtés en soufflant."],[.35,1,1,"À hauteur d'épaules, sans hausser les trapèzes."],[1.8,1,0,"Redescendez lentement."],[.35,0,0,"Coudes légèrement pliés."]],
  pose:d=>{const a=rad(lerp(9,86,d)),dir=norm([Math.sin(a),-Math.cos(a),.22]),S=[.19,1.375+.02*d,.0],W=add(S,mul(dir,.505));return {...UPRIGHT,head:0,arm:{p:W,dir:norm(add(dir,[0,-.05,.12])),palm:norm([-Math.cos(a),-Math.sin(a),0]),pole:[.1,.25,-1],shrug:-7*d}};},view:[.35,.05],target:[0,.95,0],size:2.05,props:B=>PROPS.bells(B)},
 crunch:{name:"Crunch",on:["abdos"],sec:["obliques"],muscles:"abdominaux · en soutien : obliques",
  phases:[[1.2,0,1,"Enroulez le buste en soufflant."],[.4,1,1,"Omoplates décollées, bas du dos au sol."],[1.6,1,0,"Déroulez lentement."],[.3,0,0,"Ne tirez pas sur la nuque."]],
  pose:d=>{const s=lerp(2,46,d),b=-90;const P={hip:[0,.115,.22],pitch:b-0,spine:s,head:lerp(4,16,d),leg:{p:[.13,.072,.66],yaw:4,pole:[.1,1,.1]}};
   const B=solve({...P,arm:hang()}),H=B.head,q=v=>add(H.at,mv(H.R,v));P.arm={p:q([.155,.06,-.1]),dir:mv(H.R,[-.86,.42,-.28]),palm:mv(H.R,[-.3,-.1,.95]),pole:mv(H.R,[1,.1,.12]),curl:.15};return P;},view:[1.15,.22],target:[0,.28,0],size:1.75,props:B=>PROPS.mat(B,{z:0})}
};
// ---------- Outils d'écriture ----------
const ph=(a,b,c1,c2,c3,c4,o={})=>[[a,0,1,c1],[o.h||.35,1,1,c2],[b,1,0,c3],[o.r||.45,0,0,c4]];
const sag=a=>[0,-Math.cos(rad(a)),Math.sin(rad(a))],sagP=a=>[0,Math.sin(rad(a)),Math.cos(rad(a))],neg=v=>mul(v,-1),IN=[-1,0,0],FW=[0,0,1],BK=[0,0,-1],UP=[0,1,0];
const shoulder=(P,s="L")=>{const S=solve({...P,armL:0,armR:0,arm:hang()})["ua1"+s].at;return s==="L"?S:fx(S);};
// Bras donné par la direction du haut du bras et de l'avant-bras.
function fk(P,up,fo,palm,o={}){up=norm(up);fo=norm(fo);const S=o.S||shoulder(P),W=add(add(S,mul(up,REST.lu)),mul(fo,REST.lf));return {p:W,dir:fo,palm,pole:add(sub(up,fo),mul(o.bias||[.05,0,-1],.12)),...o.x};}
const ST=(o={})=>({hip:[0,.925,-.008],leg:{p:[.13,.072,0],yaw:9},...o});
const SPLIT={hip:[0,.875,-.02],legL:{p:[.11,.072,.17],yaw:4},legR:{p:[.11,.118,-.3],yaw:8,pitch:20}};
const SIT=(o={})=>({hip:[0,.52,0],leg:{p:[.17,.072,.42],yaw:10,pole:[.25,1,.4]},...o});
const midG=B=>mul(add(B.gripL.at,B.gripR.at),.5);
const BENCH={hip:[0,.53,.34],pitch:-90,spine:-7,head:7,leg:{p:[.27,.072,.60],yaw:16,pole:[.45,1,.6]}};
const benchP=B=>PROPS.bench(B,{y:.415,z:-.12});
// Talons levés : la cheville tourne autour de l'avant du pied.
const TOE=sub(L("toe"),REST.A),heel=(p,a)=>{const v=mv(RX(a),TOE);return add(p,sub(TOE,v));};
// Barre guidée devant les jambes, bras tendus (soulevés de terre).
function pullBar(P,gx=.262){const B=solve({...P,arm:hang()}),S=B.ua1L.at;let y=.5,z=.05;for(let i=0;i<7;i++){const f=legFront(B,y)+.029,g=.074;z=(f+g+Math.sqrt((f-g)*(f-g)+.0004))/2;const dz=z+.034-S[2];y=S[1]-Math.sqrt(Math.max(.01,.3586-dz*dz));}
  const dir=norm([.02,y-S[1],z-S[2]]);return {...P,arm:{grip:[gx,y,z],dir,palm:[0,dir[2],-1],pole:[.35,0,-1]}};}
// Barre posée sur le haut du dos.
function backBar(P,gx=.40){const B=solve({...P,arm:hang()}),c=add(B.chest.at,mv(B.chest.R,sub([0,1.437,-.092],R0.chest))),R=B.chest.R;
  return {...P,arm:{grip:[gx,c[1],c[2]],dir:norm(mv(R,[.12,1,-.12])),palm:mv(R,[0,.12,1]),pole:mv(R,[.35,-1,-.35])}};}
const backProp=(P,B)=>PROPS.bar(B,{w:.66});
// Position verrouillée du squat, réutilisée par plusieurs variantes.
const SQ=(d,p=36)=>({hip:[0,lerp(.918,.475,d),lerp(-.008,-.225,Math.pow(d,.8))],pitch:p*Math.sin(d*1.57),spine:4*d,head:-.62*p*d,leg:{p:[.165,.072,0],yaw:lerp(16,20,d),pole:[lerp(.3,.48,d),0,1]}});
const BULG=d=>({hip:[0,lerp(.86,.565,d),lerp(-.05,-.09,d)],pitch:lerp(4,15,d),head:-6,legL:{p:[.11,.072,.24],yaw:4,pole:[.08,0,1]},legR:{p:[.11,.475,-.70],yaw:0,pitch:lerp(150,165,d),pole:[.12,-1,.35]}});
const bulgP=()=>PROPS.cross(-.80,.415);
const INCL=(a)=>({hip:[0,.53,.16],pitch:-(90-a),spine:-3,head:10,leg:{p:[.24,.072,.52],yaw:14,pole:[.4,1,.5]}});
const inclP=a=>[...PROPS.seat(.17,.425,{l:.17}),...PROPS.back(.03,.425,.80,a),{t:"box",a:[0,.22,-.28],s:[.03,.22,.03],c:FRAME},{t:"box",a:[0,.018,-.28],s:[.24,.018,.05],c:FRAME}];
const mach=[.42,.45,.5];
const post=(x,y,z)=>({t:"box",a:[x,y/2,z],s:[.035,y/2,.035],c:FRAME}),tube=(a,b,r=.016,c=FRAME)=>({t:"cyl",a,b,r,c,q:14});

const FENTE=EX.fente;
Object.assign(EX,{
 goblet:{on:["quadriceps","fessiers"],sec:["adducteurs","abdos","biceps"],phases:ph(1.9,1.3,"Descendez entre les hanches, buste fier.","Coudes à l'intérieur des genoux, talons au sol.","Poussez dans le sol et soufflez.","Debout, charge contre la poitrine."),
  pose:d=>{const P=SQ(d,27),B=solve({...P,arm:hang()}),R=B.chest.R,q=(x,y,z)=>add(B.chest.at,mv(R,sub([x,y,z],R0.chest)));return {...P,arm:{grip:q(.062,1.26,.255),dir:mv(R,[-.25,.85,.45]),palm:mv(R,[-1,-.1,-.2]),pole:mv(R,[.35,-1,-.1])}};},
  props:B=>{const c=midG(B),u=norm(mv(B.chest.R,[0,-1,0])),x=norm(sub(B.gripL.at,B.gripR.at)),q=(a,h)=>add(c,add(mul(x,a),mul(u,h)));return [...[1,-1].map(s=>tube(q(s*.062,-.05),q(s*.062,.07),.0155,STEEL)),tube(q(-.062,-.05),q(.062,-.05),.0155,STEEL),{t:"ball",a:q(0,.135),r:.1,c:IRON},{t:"cyl",a:q(0,.21),b:q(0,.24),r:.066,c:LIME}];},view:[.85,.12],target:[0,.86,.02],size:2.0},
 backsquat:{on:["quadriceps","fessiers"],sec:["lombaires","adducteurs","ischios"],phases:ph(1.9,1.3,"Descendez en contrôlant, talons au sol.","Genoux dans l'axe des pieds, dos neutre.","Poussez dans le sol et soufflez.","Debout, barre au-dessus du milieu du pied."),pose:d=>backBar(SQ(d,41)),props:B=>PROPS.bar(B,{w:.66}),view:[.8,.14],target:[0,.86,0],size:2.2},
 barcalf:{on:["mollets"],sec:["tibial"],phases:ph(1,1.6,"Montez sur la pointe des pieds.","Marquez une seconde en haut.","Redescendez lentement.","Talons au sol, jambes tendues."),pose:d=>{const a=38*d,p=[.12,.072,-.02],A=heel(p,a);return backBar({hip:[0,.925+A[1]-p[1],-.008+A[2]-p[2]+.03*d],leg:{p:A,yaw:0,pitch:a}});},props:B=>PROPS.bar(B,{w:.66}),view:[2.2,.1],target:[0,.9,0],size:2.15},
 barrdl:{on:["ischios","fessiers"],sec:["lombaires","dorsal","trap","avantbras"],phases:ph(1.8,1.3,"Reculez les hanches, barre contre les cuisses.","Dos plat, étirement derrière les cuisses.","Poussez les hanches vers l'avant.","Debout, sans cambrer."),
  pose:d=>pullBar({hip:[0,lerp(.922,.845,d),lerp(-.012,-.27,d)],pitch:lerp(0,66,d),head:-26*d,leg:{p:[.115,.072,-.05],yaw:8,pole:[.12,0,1]}}),props:B=>PROPS.bar(B),view:[1.1,.1],target:[0,.82,-.02],size:2.1},
 legpress:{on:["quadriceps","fessiers"],sec:["adducteurs","ischios"],phases:ph(1.8,1.2,"Laissez descendre, bas du dos plaqué.","Genoux dans l'axe des pieds.","Poussez sans verrouiller les genoux.","Jambes presque tendues."),
  pose:d=>{const h=[0,.40,-.22],r=lerp(.815,.50,d),u=[0,Math.SQRT1_2,Math.SQRT1_2],a=add(h,mul(u,r));return {hip:h,pitch:-48,head:14,leg:{p:[.13,a[1],a[2]],pitch:-135,toe:0,pole:[.35,.9,-.5]},arm:{p:[.33,.40,-.16],dir:[0,-.35,1],palm:IN,pole:[.4,-.2,-1]}};},
  props:(B,d)=>{const f=B.toe_L,u=[0,Math.SQRT1_2,Math.SQRT1_2],n=[0,Math.SQRT1_2,-Math.SQRT1_2],c=add([0,f[1],f[2]],add(mul(u,.092),mul(n,.05)));return [{t:"box",a:c,s:[.30,.018,.2],ax:[[1,0,0],u,n],c:FRAME},...[1,-1].flatMap(s=>[tube([s*.36,.12,.0],[s*.36,1.06,.94],.024),tube([s*.36,.6,.48],[s*.36,0,.48],.022),tube([s*.36,1.06,.94],[s*.36,0,.94],.022),tube(add(c,[s*.30,0,0]),add(c,[s*.56,0,0]),.022,STEEL),{t:"cyl",a:add(c,[s*.40,0,0]),b:add(c,[s*.45,0,0]),r:.2,c:IRON,q:40}]),...PROPS.hold(B,.09),...[1,-1].map(s=>tube([s*.31,.22,-.02],[s*.31,B.gripL.at[1],B.gripL.at[2]+.085],.012)),tube([-.31,.22,-.02],[.31,.22,-.02],.012),...PROPS.back(-.30,.29,.82,42,{w:.2}),{t:"box",a:[0,.27,-.18],s:[.2,.03,.15],c:PAD},{t:"box",a:[0,.12,-.2],s:[.3,.12,.03],c:FRAME}];},view:[1.0,.18],target:[0,.6,.1],size:2.2},
 legext:{on:["quadriceps"],sec:[],phases:ph(1.2,1.8,"Tendez les jambes en soufflant.","Serrez les cuisses une seconde.","Redescendez lentement.","Dos contre le dossier."),
  pose:d=>{const a=lerp(-6,80,d),h=[0,.66,-.12],k=[.13,.655,.295],p=add(k,mul([0,-Math.cos(rad(a)),Math.sin(rad(a))],.437));return {hip:h,pitch:-10,leg:{p,pitch:-a,toe:0,pole:[0,1,.35]},arm:{p:[.29,.62,.02],dir:[0,-.5,.8],palm:IN,pole:[.3,0,-1]}};},
  props:B=>{const f=B.footL.at,k=B.shL.at,u=norm(sub(f,k)),n=norm(cross([1,0,0],u)),s=n[2]<0?mul(n,-1):n,c=add([0,f[1],f[2]],add(mul(u,-.055),mul(s,.098)));return [...PROPS.hold(B,.08),{t:"cyl",a:add(c,[-.27,0,0]),b:add(c,[.27,0,0]),r:.045,c:PAD},...PROPS.seat(-.03,.555,{l:.2}),...PROPS.back(-.225,.56,.62,80,{w:.19}),...[1,-1].flatMap(x=>[tube([x*.30,k[1],k[2]],add(c,[x*.30,0,0]),.02),tube([x*B.gripL.at[0],B.gripL.at[1]-.07,B.gripL.at[2]+.05],[x*.16,.52,.02],.013)]),post(.3,.62,.295),post(-.3,.62,.295)];},view:[1.0,.12],target:[0,.75,.1],size:1.75},
 legcurl:{on:["ischios"],sec:["mollets"],phases:ph(1.2,1.8,"Ramenez les talons vers les fesses.","Bassin plaqué sur le banc.","Redescendez lentement.","Jambes presque tendues."),
  pose:d=>{const a=lerp(6,112,d),k=[.10,.565,-.415],p=add(k,mul([0,Math.sin(rad(a)),-Math.cos(rad(a))],.437));return {hip:[0,.59,0],pitch:90,head:-17,leg:{p,pitch:84+a,toe:0,pole:[0,-1,-.3]},arm:{p:[.24,.38,.55],dir:[0,-1,.1],palm:IN,pole:[.6,.2,-.6]}};},
  props:B=>{const f=B.footL.at,k=B.shL.at,u=norm(sub(f,k)),n=[0,-u[2],u[1]],q=add([0,f[1],f[2]],add(mul(u,-.06),mul(n,.095)));return [...PROPS.hold(B,.08),{t:"cyl",a:add(q,[-.25,0,0]),b:add(q,[.25,0,0]),r:.045,c:PAD},{t:"box",a:[0,.40,.17],s:[.17,.035,.53],c:PAD},post(0,.38,.5),post(0,.38,-.2),{t:"box",a:[0,.018,.5],s:[.26,.018,.04],c:FRAME},{t:"box",a:[0,.018,-.2],s:[.26,.018,.04],c:FRAME},...[1,-1].flatMap(s=>[tube([s*.27,.555,-.415],add(q,[s*.27,0,0]),.019),tube([s*.27,.555,-.415],[s*.27,.40,-.3],.019),tube(add(B.gripL.at,[0,0,.07]).map((v,i)=>i?v:v*s),[s*.05,.36,.60],.013)])];},view:[1.15,.2],target:[0,.55,-.05],size:2.1},
 barthrust:{on:["fessiers"],sec:["ischios","quadriceps","adducteurs"],phases:ph(1.1,1.5,"Montez le bassin en serrant les fessiers.","Cuisses et buste alignés, sans cambrer.","Redescendez en contrôlant.","Haut du dos calé sur le banc."),
  pose:d=>{const a=lerp(38,3,d),S=[0,.545,-.40],h=[0,S[1]-.40*Math.sin(rad(a))-.0,S[2]+.40*Math.cos(rad(a))],P={hip:h,pitch:-90+a,head:lerp(26,34,d),leg:{p:[.16,.072,.44],yaw:10,pole:[.25,1,.35]}},n=[0,Math.cos(rad(a)),Math.sin(rad(a))],g=add(h,add(mul(n,lerp(.262,.16,d)),mul([0,-Math.sin(rad(a)),Math.cos(rad(a))],lerp(-.035,.01,d))));return {...P,arm:{grip:[.33,g[1],g[2]],dir:norm([0,-.35,1]),palm:norm([0,-1,-.35]),pole:[1,.3,-.4]}};},
  props:B=>[...PROPS.cross(-.50,.425),...PROPS.bar(B,{w:.56}),{t:"cyl",a:[-.16,midG(B)[1],midG(B)[2]],b:[.16,midG(B)[1],midG(B)[2]],r:.034,c:PAD}],view:[1.05,.16],target:[0,.45,.0],size:2.0},
 bulgare:{on:["quadriceps","fessiers"],sec:["ischios","adducteurs"],phases:ph(1.8,1.2,"Descendez à la verticale.","Genou avant dans l'axe du pied.","Poussez dans le talon avant.","Le pied arrière sert juste d'appui."),pose:d=>{const P=BULG(d);return {...P,arm:{p:[.09,P.hip[1]+.36,P.hip[2]+.29+.1*d],dir:[-.75,.5,.1],palm:[-.4,-.4,-.8],pole:[.8,-1,-.2],curl:.3}};},props:bulgP,view:[1.15,.1],target:[0,.82,-.15],size:2.1},
 dbsplit:{on:["quadriceps","fessiers"],sec:["ischios","adducteurs","avantbras"],phases:ph(1.8,1.2,"Descendez à la verticale, haltères le long du corps.","Genou avant dans l'axe du pied.","Poussez dans le talon avant.","Le pied arrière sert juste d'appui."),pose:d=>{const P=BULG(d),S=shoulder(P);return {...P,arm:{p:[.285,S[1]-.505,S[2]+.03],dir:[0,-1,.03],palm:IN,pole:[.3,0,-1]}};},props:B=>[...bulgP(),...PROPS.bells(B)],view:[1.15,.1],target:[0,.82,-.15],size:2.1},
 splitsquat:{on:["quadriceps","fessiers"],sec:["ischios","adducteurs","mollets"],phases:FENTE.phases,pose:d=>{const P=FENTE.pose(d);return {...P,arm:{p:[.09,P.hip[1]+.36,P.hip[2]+.27+.05*d],dir:[-.75,.5,.1],palm:[-.4,-.4,-.8],pole:[.8,-1,-.2],curl:.3}};},view:[1.1,.1],target:[0,.82,-.03],size:2.0},

 closebench:{on:["triceps","pec"],sec:["delt_a","avantbras"],phases:ph(1.8,1.2,"Descendez, coudes près du corps.","Barre au bas de la poitrine.","Poussez en soufflant.","Bras tendus, au-dessus des épaules."),pose:d=>({...BENCH,arm:{grip:[.2,lerp(1.13,.765,d),lerp(-.115,.085,d)],dir:[0,1,-.08],palm:[0,.08,1],pole:[.4,-.7,.6]}}),props:B=>[...benchP(B),...PROPS.bar(B)],view:[1.0,.32],target:[0,.6,0],size:2.3},
 dbincline:{on:["pec","delt_a"],sec:["triceps"],phases:ph(1.8,1.2,"Descendez, coudes sous les poignets.","Haltères à hauteur du haut de la poitrine.","Poussez en soufflant.","Bras tendus, au-dessus des épaules."),pose:d=>{const P=INCL(35),S=shoulder(P);return {...P,arm:{grip:add(S,mix([.02,.585,.05],[.13,.16,.10],d)),dir:[0,1,-.05],palm:[0,.05,1],pole:[.8,-.7,.25]}};},props:B=>[...inclP(35),...PROPS.bells(B)],view:[.95,.18],target:[0,.72,.0],size:2.0},
 dbseatpress:{on:["delt_a","delt_l","triceps"],sec:["trap"],phases:ph(1.2,1.8,"Poussez vers le plafond en soufflant.","Bras tendus, sans cogner les haltères.","Redescendez jusqu'aux oreilles.","Dos calé, ventre serré."),pose:d=>{const P=SIT({pitch:-10,head:4}),S=shoulder(P);return {...P,arm:{grip:add(S,mix([.17,.24,.05],[.0,.61,.05],d)),dir:[0,1,-.05],palm:[0,.05,1],pole:[1,-.8,.15]}};},props:B=>[...PROPS.seat(.05,.415,{l:.2}),...PROPS.back(-.125,.415,.72,80),...PROPS.bells(B)],view:[.7,.1],target:[0,.85,.1],size:2.05},
 arnold:{on:["delt_a","delt_l"],sec:["triceps","trap"],phases:ph(1.4,1.8,"Ouvrez les coudes puis poussez.","Bras tendus, paumes vers l'avant.","Revenez en tournant les poignets.","Haltères devant vous, paumes vers vous."),pose:d=>{const P=ST(),S=shoulder(P),k=smooth(clamp(d*1.5)),a=rad(lerp(180,0,k));return {...P,arm:{grip:add(S,mix(mix([-.05,.13,.25],[.18,.26,.07],clamp(d*2)),[.02,.60,.03],smooth(clamp(d*2-1)))),dir:[0,1,-.04],palm:[-Math.sin(a),0,Math.cos(a)],pole:mix([.25,-1,.5],[1,-.7,.1],k)}};},props:B=>PROPS.bells(B),view:[.5,.05],target:[0,1.02,.02],size:2.3},
 dbfront:{on:["delt_a"],sec:["delt_l","trap","pec"],phases:ph(1.2,1.8,"Montez les bras devant vous.","À hauteur d'épaules, sans élan.","Redescendez lentement.","Haltères devant les cuisses."),pose:d=>{const P=ST(),a=lerp(23,88,d);return {...P,arm:fk(P,norm(add(sag(a-3),[.06,0,0])),norm(add(sag(a+4),[-.04,0,0])),neg(sagP(a+4)))};},props:B=>PROPS.bells(B),view:[.95,.08],target:[0,.95,.1],size:2.05},
 cablelateral:{on:["delt_l"],sec:["trap","delt_a"],phases:ph(1.2,1.8,"Montez le bras sur le côté.","À hauteur d'épaule, sans hausser.","Redescendez lentement.","Poignée devant la cuisse."),pose:d=>{const P=ST(),a=rad(lerp(14,84,d)),dir=norm([Math.sin(a),-Math.cos(a),lerp(.42,.24,d)]);return {...P,armL:{p:add(shoulder(P),mul(dir,.508)),dir,palm:norm([-Math.cos(a),-Math.sin(a),0]),pole:[.1,.2,-1]},armR:{p:[.315,1.035,-.01],dir:[-.75,-.35,.45],palm:[-.6,0,-.8],pole:[1,.1,-.5],curl:.4}};},props:B=>[...PROPS.cable([-.85,.14,.30],B.gripL.at,{side:1}),...PROPS.one(B.gripL.at,B.gripL.ax).slice(0,1)],view:[.35,.08],target:[-.05,.95,0],size:2.2},
 cableupright:{on:["delt_l","trap"],sec:["biceps","avantbras"],phases:ph(1.2,1.7,"Tirez les coudes vers le haut.","Coudes à hauteur d'épaules, pas plus.","Redescendez lentement.","Bras tendus, barre devant les cuisses."),pose:d=>{const P=ST(),y=lerp(.80,1.23,d);return {...P,arm:{grip:[.13,y,lerp(.17,.185,d)],dir:mix([-.05,-1,.05],[-.35,-1,.1],d),palm:[0,.05,-1],pole:mix([1,0,-.4],[1,.75,-.2],d)}};},props:B=>[...PROPS.grip(B,{w:.24}),...PROPS.cable([0,.1,.75],midG(B))],view:[.65,.08],target:[0,.92,.2],size:2.15},
 cablefly:{on:["pec"],sec:["delt_a"],phases:ph(1.3,1.8,"Rapprochez les mains devant vous.","Serrez les pectoraux une seconde.","Ouvrez lentement.","Bras ouverts, coudes un peu pliés."),pose:d=>{const P={...SPLIT,pitch:14,head:-8},u=norm(mix([.96,-.02,.18],[.33,-.68,.72],d)),f=norm(mix([.93,.15,.42],[-.26,-.50,.85],d));return {...P,arm:fk(P,u,f,norm(mix([.1,-.1,1],[-1,0,.25],d)),{bias:[.4,.3,-1]})};},props:B=>[...PROPS.cable([1.2,1.95,-.25],B.gripL.at,{side:1}),...PROPS.cable([-1.2,1.95,-.25],B.gripR.at,{side:1}),...["L","R"].flatMap(s=>PROPS.one(B["grip"+s].at,B["grip"+s].ax).slice(0,1))],view:[.45,.1],target:[0,1.0,0],size:2.5},
 cableflylow:{on:["pec"],sec:["delt_a","biceps"],phases:ph(1.3,1.8,"Montez les mains devant la poitrine.","Serrez le haut des pectoraux.","Redescendez lentement.","Bras ouverts vers le bas."),pose:d=>{const P={...SPLIT,pitch:5,head:-4},u=norm(mix([.62,-.80,.05],[.16,-.22,.95],d)),f=norm(mix([.60,-.72,.32],[-.42,.36,.90],d));return {...P,arm:fk(P,u,f,norm(mix([-.4,0,1],[-.8,.5,-.2],d)),{bias:[.4,-.2,-1]})};},props:B=>[...PROPS.cable([1.2,.15,-.25],B.gripL.at,{side:1}),...PROPS.cable([-1.2,.15,-.25],B.gripR.at,{side:1}),...["L","R"].flatMap(s=>PROPS.one(B["grip"+s].at,B["grip"+s].ax).slice(0,1))],view:[.45,.1],target:[0,1.0,0],size:2.5},
 dbfly:{on:["pec"],sec:["delt_a","biceps"],phases:ph(1.9,1.3,"Ouvrez les bras en arc de cercle.","Étirement de la poitrine, coudes souples.","Refermez comme pour enlacer.","Haltères au-dessus de la poitrine."),pose:d=>{const a=rad(lerp(4,80,d)),u=norm([Math.sin(a),Math.cos(a),.12]),b=a-rad(lerp(8,26,d)),f=norm([Math.sin(b),Math.cos(b),0]);return {...BENCH,arm:fk(BENCH,u,f,norm([-Math.cos(b),Math.sin(b),0]),{bias:[.3,-1,.3]})};},props:B=>[...benchP(B),...PROPS.bells(B)],view:[.75,.4],target:[0,.6,0],size:2.2},
 pecdeck:{on:["pec"],sec:["delt_a"],phases:ph(1.3,1.8,"Rapprochez les mains devant vous.","Serrez les pectoraux une seconde.","Ouvrez lentement.","Dos contre le dossier."),pose:d=>{const P=SIT({pitch:-4}),u=norm(mix([.98,-.08,.05],[.36,-.08,.93],d)),f=norm(mix([.80,.05,.62],[-.36,.03,.93],d));return {...P,arm:fk(P,u,f,norm(mix([-.6,0,.8],[-.93,0,-.36],d)),{bias:[.5,-.2,-1]})};},
  props:B=>[...PROPS.seat(.03,.415,{l:.2}),...PROPS.back(-.165,.415,.78,87,{w:.15}),post(0,1.75,-.33),tube([-.5,1.74,-.33],[.5,1.74,-.33],.03),...["L","R"].flatMap((s,i)=>{const g=B["grip"+s].at,x=i?-1:1,t=[x*.25,1.74,-.1];return [tube([x*.25,1.74,-.33],t,.022),tube(t,[g[0],1.55,g[2]],.018),tube([g[0],1.55,g[2]],[g[0],g[1]-.09,g[2]],.0135,STEEL)];})],view:[.5,.14],target:[0,.85,.1],size:2.1},
 reversepec:{on:["delt_p","hautdos"],sec:["trap"],phases:ph(1.3,1.8,"Ouvrez les bras vers l'arrière.","Omoplates rapprochées, sans élan.","Revenez lentement.","Poitrine contre le dossier."),pose:d=>{const P=SIT({pitch:5,head:-3,leg:{p:[.27,.072,.36],yaw:25,pole:[.7,1,.3]}}),u=norm(mix([.22,-.06,.97],[.97,-.06,-.10],d)),f=norm(mix([.02,.02,1],[.98,.02,.20],d));return {...P,arm:fk(P,u,f,norm(mix([-1,0,.02],[-.2,0,.98],d)),{bias:[1,-.1,0]})};},
  props:B=>[...PROPS.seat(-.02,.415,{l:.17}),{t:"box",a:[0,1.02,.29],s:[.11,.2,.03],c:PAD},post(0,1.75,.40),tube([-.5,1.74,.40],[.5,1.74,.40],.03),...["L","R"].flatMap((s,i)=>{const g=B["grip"+s].at,x=i?-1:1,t=[x*.28,1.74,.2];return [tube([x*.28,1.74,.40],t,.022),tube(t,[g[0],1.5,g[2]],.018),tube([g[0],1.5,g[2]],[g[0],g[1]-.09,g[2]],.0135,STEEL)];})],view:[2.5,.16],target:[0,.85,.05],size:2.1},
 chestmachine:{on:["pec","triceps"],sec:["delt_a"],phases:ph(1.2,1.8,"Poussez les poignées en soufflant.","Bras presque tendus, épaules basses.","Revenez en contrôlant.","Dos contre le dossier."),pose:d=>{const P=SIT({pitch:-6}),S=shoulder(P);return {...P,arm:{grip:[lerp(.32,.25,d),S[1]-.10,S[2]+lerp(.17,.555,d)],dir:[0,.05,1],palm:[0,-1,.05],pole:[1,-.45,-.3]}};},
  props:B=>[...PROPS.seat(.04,.415,{l:.2}),...PROPS.back(-.145,.415,.78,84,{w:.15}),post(0,1.7,-.36),tube([-.42,1.68,-.36],[.42,1.68,-.36],.03),...["L","R"].flatMap((s,i)=>{const g=B["grip"+s].at,x=i?-1:1,e=[x*.42,g[1],g[2]];return [tube([x*.42,1.68,-.36],[x*.42,1.62,g[2]-.05],.022),tube([x*.42,1.62,g[2]-.05],e,.02),tube(e,[g[0]-x*.07,g[1],g[2]],.0145,STEEL)];})],view:[.8,.12],target:[0,.85,.15],size:2.1},
 cablepush:{on:["triceps"],sec:["avantbras"],phases:ph(1.1,1.7,"Tendez les bras vers le bas.","Coudes immobiles, triceps serrés.","Remontez jusqu'à l'angle droit.","Coudes au corps, buste gainé."),pose:d=>{const P=ST({pitch:8,head:-4}),a=lerp(104,14,d);return {...P,arm:fk(P,norm(add(sag(lerp(14,5,d)),[.03,0,0])),norm(add(sag(a),[-.13,0,0])),neg(sagP(a)),{bias:[.05,-.2,-1]})};},props:B=>[...PROPS.grip(B,{w:.2}),...PROPS.cable([0,2.05,.44],midG(B))],view:[1.0,.08],target:[0,1.05,.15],size:2.3},
 cableoverext:{on:["triceps"],sec:["delt_a","abdos"],phases:ph(1.2,1.8,"Tendez les bras vers l'avant.","Coudes fixes, triceps serrés.","Pliez lentement derrière la tête.","Buste un peu penché, ventre serré."),pose:d=>{const P={...SPLIT,pitch:24,head:-10},u=norm([.12,.72,.70]),b=lerp(-122,8,d),c=rad(45+b*-1+0),f=norm(add([0,Math.sin(rad(45-b)),Math.cos(rad(45-b))],[-.16,0,0]));return {...P,arm:fk(P,u,f,norm([-1,0,.05]),{bias:[.2,1,.3]})};},props:B=>{const c=add(midG(B),mul(norm(sub([0,1.95,-1.0],midG(B))),.13));return [...PROPS.rope(B,c),...PROPS.cable([0,1.95,-1.0],c,{back:1})];},view:[1.15,.08],target:[0,1.0,-.1],size:2.35},
 barskull:{on:["triceps"],sec:["avantbras"],phases:ph(1.8,1.2,"Pliez les coudes vers le front.","Coudes fixes, serrés.","Tendez les bras en soufflant.","Bras tendus, légèrement vers l'arrière."),pose:d=>{const u=norm([.0,1,-.22]),b=rad(lerp(100,205,d)),f=norm([-.03,Math.sin(b),Math.cos(b)]);return {...BENCH,arm:fk(BENCH,u,f,norm([0,-Math.cos(b),Math.sin(b)]),{bias:[.05,.3,1]})};},props:B=>[...benchP(B),...PROPS.small(B)],view:[1.0,.3],target:[0,.6,-.05],size:2.1},
 dboverext:{on:["triceps"],sec:["delt_a","abdos"],phases:ph(1.2,1.8,"Tendez les bras vers le plafond.","Coudes près de la tête.","Descendez derrière la tête.","Côtes basses, ventre serré."),pose:d=>{const P=ST(),u=norm([.05,1,lerp(.22,.02,d)]),b=lerp(-128,2,d),f=norm([-.36+.1*d,Math.cos(rad(b)),Math.sin(rad(b))]);return {...P,head:4,arm:fk(P,u,f,IN,{bias:[.3,.2,1]})};},props:B=>{const v=norm(add(B.gripL.dir,B.gripR.dir));return PROPS.one(add(midG(B),mul(v,.0)),v);},view:[1.1,.05],target:[0,1.1,0],size:2.4},
 dbcurl:EX.curl,
 hammer:{on:["biceps","avantbras"],sec:["delt_a"],phases:ph(1.3,1.9,"Montez, paumes face à face.","Serrez, sans avancer les coudes.","Redescendez lentement.","Bras presque tendus, buste immobile."),pose:d=>{const P=ST(),u=lerp(2,10,d),f=u+lerp(9,122,d);return {...P,head:2,arm:fk(P,norm(add(sag(u),[.22,0,0])),norm(add(sag(f),[lerp(.12,0,d),0,0])),IN)};},props:B=>PROPS.bells(B),view:[.75,.08],target:[0,.9,.05],size:2.0},
 barcurl:{on:["biceps"],sec:["avantbras","delt_a"],phases:ph(1.3,1.9,"Montez la barre en soufflant.","Serrez, coudes près du corps.","Redescendez lentement.","Bras presque tendus, buste immobile."),pose:d=>{const P=ST(),u=lerp(3,9,d),f=u+lerp(16,118,d);return {...P,head:2,arm:fk(P,norm(add(sag(u),[.05,0,0])),norm(add(sag(f),[.02,0,0])),sagP(f))};},props:B=>PROPS.bar(B,{w:.45,r:.15}),view:[.7,.08],target:[0,.92,.05],size:2.1},
 cablehammer:{on:["biceps","avantbras"],sec:["delt_a"],phases:ph(1.3,1.8,"Montez la corde, paumes face à face.","Serrez en haut.","Redescendez lentement.","Bras presque tendus, buste immobile."),pose:d=>{const P=ST(),u=lerp(4,8,d),f=u+lerp(36,120,d);return {...P,arm:fk(P,norm(add(sag(u),[.05,0,0])),norm(add(sag(f),[-.28,0,0])),IN)};},props:B=>{const m=midG(B),a=[0,.1,.78],c=add(m,mul(norm(sub(a,m)),.13));return [...PROPS.rope(B,c),...PROPS.cable(a,c)];},view:[.85,.08],target:[0,.92,.2],size:2.15},
 inclcurl:{on:["biceps"],sec:["avantbras"],phases:ph(1.3,1.9,"Montez sans avancer les coudes.","Serrez les biceps.","Redescendez jusqu'à l'étirement.","Épaules contre le banc."),pose:d=>{const P=INCL(52),f=lerp(4,122,d)-6;return {...P,arm:fk(P,norm([.38,-1,-.10]),norm(add(sag(f),[.08+.22*Math.sin(d*3.14),0,0])),norm(mix(IN,sagP(f),smooth(clamp((d-.12)*2)))),{bias:[.05,-.5,-1]})};},props:B=>[...inclP(52),...PROPS.bells(B)],view:[.85,.14],target:[0,.7,0],size:1.95},
 concurl:{on:["biceps"],sec:["avantbras"],phases:ph(1.3,1.8,"Montez l'haltère vers l'épaule.","Serrez, coude calé contre la cuisse.","Redescendez lentement.","Buste penché, dos plat."),pose:d=>{const P={hip:[0,.52,-.12],pitch:44,head:-14,leg:{p:[.36,.072,.27],yaw:28,pole:[1,1,.6]}},S=shoulder(P),f=lerp(6,118,d),E=[.13,S[1]-.235,S[2]+.02],u=sub(E,S),fo=norm(add(sag(f),[-.18*Math.sin(rad(f)),0,-0]));return {...P,armL:fk(P,u,fo,sagP(f),{bias:[.1,0,-1]}),armR:{p:[.27,.60,.17],dir:[.1,-.35,.9],palm:[-.1,-1,-.35],pole:[1,.4,-.4],curl:.35}};},props:B=>[...PROPS.bench(B,{y:.415,z:-.58}),...PROPS.one(B.gripL.at,B.gripL.ax)],view:[.35,.14],target:[0,.6,0],size:1.6},

 latpull:{on:["dorsal"],sec:["biceps","hautdos","trap","avantbras"],phases:ph(1.2,1.9,"Tirez les coudes vers les côtes.","Barre au haut de la poitrine.","Remontez en contrôlant.","Bras tendus, poitrine haute."),pose:d=>{const P=SIT({pitch:lerp(-6,-14,d),head:-2}),S=shoulder(P);return {...P,arm:{grip:[.38,lerp(S[1]+.565,1.045,d),lerp(.10,.155,d)],dir:norm([lerp(.18,-.0,d),1,lerp(.12,.05,d)]),palm:[0,-.1,1],pole:[1,-.7,lerp(.2,-.1,d)],shrug:lerp(5,-8,d)}};},props:B=>[...PROPS.grip(B,{w:.52}),{t:"cyl",a:midG(B),b:[0,2.25,.16],r:.005,c:LIME},{t:"cyl",a:[-.02,2.25,.16],b:[.02,2.25,.16],r:.045,c:IRON},...PROPS.seat(0,.415,{l:.17}),{t:"cyl",a:[-.26,.68,.25],b:[.26,.68,.25],r:.05,c:PAD},tube([0,.68,.25],[0,.68,.62],.02),post(0,2.3,.62),tube([0,2.28,.62],[0,2.28,.12],.03)],view:[2.4,.08],target:[0,1.1,.1],size:2.6},
 cableclose:{on:["dorsal","biceps"],sec:["hautdos","avantbras"],phases:ph(1.2,1.9,"Tirez les coudes le long du corps.","Poignée au haut de la poitrine.","Remontez en contrôlant.","Bras tendus, poitrine haute."),pose:d=>{const P=SIT({pitch:lerp(-6,-16,d),head:-2}),S=shoulder(P);return {...P,arm:{grip:[.065,lerp(S[1]+.575,1.06,d),lerp(.13,.20,d)],dir:norm([lerp(-.12,-.25,d),1,lerp(.15,.3,d)]),palm:IN,pole:[.55,-1,lerp(.6,-.2,d)],shrug:lerp(5,-8,d)}};},props:B=>[tube(add(B.gripL.at,[0,0,-.07]),add(B.gripL.at,[0,0,.07]),.0135,STEEL),tube(add(B.gripR.at,[0,0,-.07]),add(B.gripR.at,[0,0,.07]),.0135,STEEL),...["L","R"].map(s=>tube(add(B["grip"+s].at,[0,0,.07]),add(midG(B),[0,.12,.05]),.009,STEEL)),{t:"cyl",a:add(midG(B),[0,.12,.05]),b:[0,2.25,.16],r:.005,c:LIME},{t:"cyl",a:[-.02,2.25,.16],b:[.02,2.25,.16],r:.045,c:IRON},...PROPS.seat(0,.415,{l:.17}),{t:"cyl",a:[-.26,.68,.25],b:[.26,.68,.25],r:.05,c:PAD},tube([0,.68,.25],[0,.68,.62],.02),post(0,2.3,.62),tube([0,2.28,.62],[0,2.28,.12],.03)],view:[1.0,.08],target:[0,1.1,.1],size:2.6},
 cablerow:{on:["dorsal","hautdos"],sec:["biceps","trap","delt_p","lombaires"],phases:ph(1.2,1.8,"Tirez la poignée vers le nombril.","Omoplates rapprochées, buste droit.","Revenez en contrôlant.","Bras tendus, dos droit."),pose:d=>{const P={hip:[0,.42,-.30],pitch:lerp(10,-6,d),head:-3,leg:{p:[.13,.30,.42],pitch:-62,toe:0,yaw:3,pole:[.15,1,.1]}},S=shoulder(P);return {...P,arm:{grip:[.055,lerp(.70,.66,d),lerp(S[2]+.57,S[2]+.255,d)],dir:norm([-.05,lerp(-.25,-.05,d),1]),palm:IN,pole:[.35,-1,-.5],reach:lerp(6,-12,d)}};},props:B=>[tube(add(B.gripL.at,[0,-.07,0]),add(B.gripL.at,[0,.07,0]),.0135,STEEL),tube(add(B.gripR.at,[0,-.07,0]),add(B.gripR.at,[0,.07,0]),.0135,STEEL),...["L","R"].flatMap(s=>[1,-1].map(k=>tube(add(B["grip"+s].at,[0,k*.07,0]),add(midG(B),[0,0,.13]),.008,STEEL))),...PROPS.cable([0,.62,.98],add(midG(B),[0,0,.13])),{t:"box",a:[0,.285,-.35],s:[.17,.035,.32],c:PAD},{t:"box",a:[0,.12,-.35],s:[.03,.12,.2],c:FRAME},{t:"box",a:[0,.06,.2],s:[.035,.03,.55],c:FRAME},...[1,-1].map(s=>({t:"box",a:[s*.135,.328,.549],s:[.07,.13,.012],ax:[[1,0,0],norm([0,.88,.47]),norm([0,.47,-.88])],c:FRAME}))],view:[1.15,.14],target:[0,.7,.15],size:2.1},
 dbonerow:{on:["dorsal","hautdos"],sec:["biceps","delt_p","trap"],phases:ph(1.2,1.7,"Tirez le coude vers la hanche.","Omoplate serrée, buste immobile.","Redescendez en contrôlant.","Main libre en appui sur la cuisse."),pose:d=>{const P={hip:[0,.77,-.2],pitch:58,head:-24,legL:{p:[.13,.072,-.22],yaw:10,pole:[.2,0,1]},legR:{p:[.13,.072,.20],yaw:6,pole:[.15,0,1]}},S=shoulder(P);return {...P,armL:{grip:[lerp(.27,.285,d),lerp(S[1]-.60,S[1]-.30,d),lerp(S[2]-.0,S[2]-.24,d)],dir:[0,-1,lerp(0,.12,d)],palm:IN,pole:[.25,.5,-1],reach:lerp(5,-14,d)},armR:(()=>{const B=solve({...P,arm:hang()}),H=fx(B.th1R.at),K=fx(B.shR.at),v=norm(sub(K,H)),n=norm(cross([1,0,0],v)),m=n[1]>0?n:mul(n,-1);return {p:add(mix(H,K,.68),add(mul(m,.105),[.01,0,0])),dir:norm(add(v,[-.1,0,0])),palm:mul(m,-1),pole:[1,.3,-.5],curl:.1};})()};},props:B=>PROPS.one(B.gripL.at,B.gripL.ax),view:[1.0,.16],target:[0,.72,0],size:1.95},
 cablestraight:{on:["dorsal"],sec:["triceps","abdos","delt_p"],phases:ph(1.3,1.8,"Amenez la barre vers les cuisses.","Bras presque tendus, dorsaux serrés.","Remontez en contrôlant.","Buste penché, dos plat."),pose:d=>{const P=ST({hip:[0,.89,-.10],pitch:lerp(30,20,d),head:-12}),a=lerp(118,30,d);return {...P,arm:fk(P,norm(add(sag(a+4),[.03,0,0])),norm(add(sag(a-6),[-.03,0,0])),neg(sagP(a-6)),{bias:[.7,.2,-.4]})};},props:B=>[...PROPS.grip(B,{w:.28}),...PROPS.cable([0,2.05,1.0],midG(B))],view:[1.15,.08],target:[0,1.0,.3],size:2.4},
 cablefacepull:{on:["delt_p","trap"],sec:["hautdos","biceps"],phases:ph(1.2,1.8,"Tirez la corde vers le front.","Coudes hauts, mains de chaque côté de la tête.","Revenez en contrôlant.","Bras tendus, épaules basses."),pose:d=>{const P=ST({pitch:-2,leg:{p:[.14,.072,0],yaw:9}}),S=shoulder(P);return {...P,arm:{grip:mix([.06,1.50,S[2]+.575],[.235,1.60,S[2]+.20],d),dir:norm(mix([-.1,.12,1],[-.12,.75,.65],d)),palm:mix([-1,0,0],[-.85,-.1,.0],d),pole:mix([1,-.1,-.2],[1,.15,-.6],d)}};},props:B=>{const m=midG(B),a=[0,1.62,1.25],c=add(m,mul(norm(sub(a,m)),.14));return [...PROPS.rope(B,c),...PROPS.cable(a,c)];},view:[.75,.1],target:[0,1.05,.35],size:2.35},
 dbshrug:{on:["trap"],sec:["avantbras"],phases:ph(.9,1.4,"Montez les épaules vers les oreilles.","Tenez une seconde.","Relâchez lentement.","Bras tendus, buste droit."),pose:d=>({...ST(),arm:hang({p:[.275,.872+.058*d,.02],dir:[0,-1,.03],shrug:20*d,curl:1})}),props:B=>PROPS.bells(B),view:[2.6,.08],target:[0,.95,0],size:2.0},
 bardl:EX.souleve,benchpress:EX.couche,barrow:EX.rowing,ohp:EX.militaire,pullup:EX.traction,dblateral:EX.laterales,pushup:EX.pompes,

 plank:{hold:true,on:["abdos"],sec:["obliques","delt_a","fessiers","quadriceps"],phases:[[2,0,1,"Tenez : épaules, bassin et talons alignés."],[2,1,0,"Respirez calmement, ventre serré."]],pose:d=>{const a=6.2-.5*d,A=[.09,.175,-.78],t=rad(a),h=[0,A[1]+.862*Math.sin(t)+.012*d,A[2]+.862*Math.cos(t)];const P={hip:h,pitch:90-a-1,head:-10,leg:{p:A,pitch:78-a*.4,pole:[0,-1,.3]}},S=shoulder(P);return {...P,arm:{p:[.13,.052,S[2]+.255],dir:[-.12,-.02,1],palm:[-1,-.15,-.1],pole:[.35,-1,-.6],curl:.9}};},props:B=>PROPS.mat(B),view:[1.1,.18],target:[0,.28,0],size:2.4},
 sideplank:{hold:true,on:["obliques"],sec:["abdos","delt_l","fessiers"],phases:[[2,0,1,"Tenez : corps aligné, bassin haut."],[2,1,0,"Respirez, puis changez de côté."]],pose:d=>{const r=-(76-1.5*d),q=rad(-r),u=[Math.sin(q),Math.cos(q),0],h=[0,.36+.014*d,0],a=k=>add(h,mul(u,-k));const R=RZ(r),f1=add(a(.845),mv(R,[.055,0,.05])),f2=add(a(.845),mv(R,[-.055,0,-.05]));const P={hip:h,roll:r,legL:{p:f1,rot:R,pole:FW},legR:{p:fx(f2),rot:flip(R),pole:FW}},B=solve({...P,arm:hang()}),S=B.ua1L.at,T=fx(B.ua1R.at);
   return {...P,armL:{p:[S[0]+.03,.066,S[2]+.245],dir:[-.05,-.02,1],palm:[-.15,-1,0],pole:[.1,-1,-.7],curl:.2},armR:{p:add(fx(h),[.10,.225,.02]),dir:[.75,-.35,.45],palm:[.1,-1,-.2],pole:[-.6,1,-.5],curl:.3}};},props:B=>PROPS.mat({},{z:0}).map(o=>({...o,s:[.98,.004,.36]})),view:[.35,.16],target:[-.05,.35,0],size:2.4},
 reversecrunch:{on:["abdos"],sec:["obliques"],phases:ph(1.2,1.7,"Enroulez le bassin vers la poitrine.","Fesses décollées, sans élan.","Déroulez lentement.","Bas du dos plaqué au sol."),pose:d=>{const c=lerp(0,38,d),h=[0,.12+.088*d,.22-.06*d],P={hip:h,pitch:-90-c,spine:c*.95,head:6},t=rad(lerp(98,142,d)),k=add(h,mul([0,Math.sin(t),Math.cos(t)],.42)),s=t-rad(96),A=add(k,mul([0,Math.sin(s),Math.cos(s)],.437));return {...P,leg:{p:[.09,A[1],A[2]],pitch:lerp(8,-36,d)+20,toe:0,pole:[.05,1,-1]},arm:{p:[.31,.064,.10],dir:[.05,0,1],palm:[0,-1,0],pole:[.7,.3,0],curl:-.3}};},props:B=>PROPS.mat(B),view:[1.15,.2],target:[0,.32,0],size:1.8},
 russian:{on:["obliques"],sec:["abdos"],phases:[[1,0,1,"Tournez le buste d'un côté."],[.2,1,1,"Les épaules suivent les mains."],[1,1,0,"Tournez de l'autre côté."],[.2,0,0,"Dos droit, ventre serré."]],pose:d=>{const k=d*2-1,P={hip:[0,.115,-.1],pitch:-38,twist:40*k,head:12,leg:{p:[.11,.085,.50],pitch:-14,toe:0,pole:[.1,1,.1]}},B=solve({...P,arm:hang()}),R=B.chest.R,c=add(B.chest.at,mv(R,[0,-.02,.42])),q=s=>{const p=add(c,mv(R,[s*.035,0,0])),v={p,dir:norm(mv(R,[-s*.45,.25,.85])),palm:norm(mv(R,[-s,-.1,-.45])),pole:norm(mv(R,[s*.8,-1,0])),curl:.95};return s>0?v:{...v,p:fx(p),dir:fx(v.dir),palm:fx(v.palm),pole:fx(v.pole)};};return {...P,armL:q(1),armR:q(-1)};},props:B=>PROPS.mat(B),view:[.6,.18],target:[0,.4,.1],size:1.7},
 deadbug:{on:["abdos"],sec:["obliques","quadriceps"],phases:[[1.4,0,1,"Tendez un bras et la jambe opposée."],[.35,1,1,"Bas du dos plaqué au sol."],[1.2,1,0,"Revenez au départ."],[.2,0,0,"Respirez."],[1.4,0,-1,"Même geste de l'autre côté."],[.35,-1,-1,"Bas du dos plaqué au sol."],[1.2,-1,0,"Revenez au départ."],[.2,0,0,"Respirez."]],
  pose:d=>{const h=[0,.115,.2],P={hip:h,pitch:-90,head:6},S=shoulder(P),leg=k=>{const t=rad(lerp(90,9,k)),K=add(h,mul([0,Math.sin(t),Math.cos(t)],.42)),s=rad(lerp(2,7,k)),A=add(K,mul([0,Math.sin(s),Math.cos(s)],.436));return {p:[.10,A[1],A[2]],pitch:lerp(-82,-70,k),toe:0,pole:[.05,1,-.4]};},arm=k=>{const a=rad(lerp(90,172,k)),v=[0,Math.sin(a),Math.cos(a)];return {p:add(S,mul(v,.512)),dir:v,palm:IN,pole:[.6,-.2,.5],curl:.1};},l=clamp(d),r=clamp(-d);return {...P,legL:leg(l),armR:arm(l),legR:leg(r),armL:arm(r)};},props:B=>PROPS.mat(B),view:[1.05,.28],target:[0,.35,.05],size:2.2},
 cablecrunch:{on:["abdos"],sec:["obliques"],phases:ph(1.2,1.7,"Enroulez le buste vers le bas.","Le mouvement vient du ventre, pas des bras.","Remontez en contrôlant.","À genoux, mains près de la tête."),pose:d=>{const P={hip:[0,.475,-.03-.04*d],pitch:lerp(8,20,d),spine:lerp(4,52,d),head:lerp(0,8,d),leg:{p:[.10,.075,-.44],pitch:158,pole:[0,-.4,1]}},B=solve({...P,arm:hang()}),H=B.head,q=v=>add(H.at,mv(H.R,v));return {...P,arm:{p:q([.115,.075,.175]),dir:norm(mv(H.R,[-.12,.92,-.05])),palm:mv(H.R,[-1,0,0]),pole:mv(H.R,[.55,-1,.55])}};},props:B=>{const m=midG(B),a=[0,2.0,1.05],c=add(m,mul(norm(sub(a,m)),.15));return [...PROPS.rope(B,c),...PROPS.cable(a,c),{t:"box",a:[0,.0,-.2],s:[.3,.004,.42],c:[.17,.2,.26]}];},view:[1.1,.1],target:[0,.85,.05],size:2.3},
 cablepallof:{on:["obliques","abdos"],sec:["delt_a","pec"],phases:ph(1.2,1.4,"Tendez les bras devant vous.","Résistez à la rotation, bassin immobile.","Ramenez les mains à la poitrine.","Pieds écartés, genoux souples.",{h:.7}),pose:d=>({...ST({hip:[0,.905,-.02],leg:{p:[.18,.072,0],yaw:10,pole:[.3,0,1]}}),armL:{p:[.035,lerp(1.20,1.25,d)-.056,lerp(.19,.52,d)-.01],dir:norm([-.55,.1,lerp(.5,.75,d)]),palm:norm([-.8,-.1,-.6]),pole:[1,-.8,-.2]},armR:{p:[.035,lerp(1.20,1.25,d)+.056,lerp(.19,.52,d)],dir:norm([-.55,.05,lerp(.5,.75,d)]),palm:norm([-.8,-.1,-.6]),pole:[1,-.8,-.2]}}),props:B=>{const m=midG(B);return [tube(add(m,[0,-.105,.0]),add(m,[0,.105,.0]),.0135,STEEL),...PROPS.cable([-1.25,1.25,.35],add(m,[-.09,0,.03]),{side:1}),tube(add(m,[-.09,0,.03]),add(m,[0,.09,0]),.006,STEEL),tube(add(m,[-.09,0,.03]),add(m,[0,-.09,0]),.006,STEEL)];},view:[.55,.12],target:[-.15,1.0,.1],size:2.4},
 cablechop:{on:["obliques"],sec:["abdos","delt_a"],phases:ph(1.2,1.7,"Tirez en diagonale vers la hanche.","Le buste tourne, le bassin reste stable.","Remontez en contrôlant.","Mains hautes, bras presque tendus."),pose:d=>{const P={hip:[0,.895,-.02],twist:lerp(-34,20,d),pitch:lerp(2,12,d),head:-4,leg:{p:[.2,.072,0],yaw:12,pole:[.35,0,1]}},B=solve({...P,arm:hang()}),c=add(mix([-.36,1.60,.27],[.29,.90,.40],d),[0,0,.10*Math.sin(d*3.14)]),S1=B.ua1L.at,S2=B.ua1R.at,m=(s,S)=>{const p=add(c,[s*.045,s*.05*(1-2*d),0]),v=norm(sub(p,S)),q={p:sub(p,mul(v,.06)),dir:v,palm:norm(sub([-s,0,-.4],mul(v,dot([-s,0,-.4],v)))),pole:[s,-.6,.0]};return s>0?q:{...q,p:fx(q.p),dir:fx(q.dir),palm:fx(q.palm),pole:fx(q.pole)};};return {...P,armL:m(1,S1),armR:m(-1,S2)};},props:B=>{const m=midG(B),a=[-1.2,2.0,.62],e=add(m,mul(norm(sub(a,m)),.075));return [...PROPS.cable(a,add(e,[0,0,.03]),{side:1}),tube(B.gripL.at,B.gripR.at,.0135,STEEL),tube(B.gripR.at,add(e,[0,0,.03]),.006,STEEL)];},view:[.3,.1],target:[-.15,1.0,.1],size:2.45},
 jacks:{linear:true,on:["mollets","delt_l"],sec:["quadriceps","fessiers","adducteurs"],phases:[[.42,0,1,"Sautez en écartant bras et jambes."],[.06,1,1,"Retombez souplement."],[.42,1,0,"Revenez en refermant."],[.06,0,0,"Genoux souples, buste gainé."]],pose:d=>{const j=Math.sin(Math.PI*d),P={hip:[0,lerp(.915,.872,d)+.07*j,-.008]},a=rad(lerp(10,176,d)),p=[lerp(.09,.36,d),.072+.06*j,0],ap=12*j;return {...P,leg:{p,yaw:lerp(6,16,d),pitch:ap*1.6,pole:[.3*d,0,1]},arm:{p:add(shoulder(P),mul(norm([Math.sin(a),-Math.cos(a),.12]),.505)),dir:norm([Math.sin(a),-Math.cos(a),.1]),palm:norm([-Math.cos(a),-Math.sin(a),.2]),pole:[.3,.1,-1],curl:.1}};},view:[.3,.06],target:[0,1.05,0],size:2.6},
 shadowbox:{linear:true,on:["delt_a","triceps"],sec:["obliques","abdos","pec","mollets"],phases:[[.28,0,1,"Direct : le poing part tout droit."],[.32,1,0,"Revenez vite en garde."],[.12,0,0,"Menton rentré, coudes près du corps."],[.28,0,-1,"Direct de l'autre bras."],[.32,-1,0,"Revenez vite en garde."],[.12,0,0,"Restez souple sur les appuis."]],pose:d=>{const P={hip:[0,.875,-.01],yaw:-14,twist:-26*d,pitch:7,head:-4,legL:{p:[.13,.072,.2],yaw:-6,pole:[.1,0,1]},legR:{p:[.16,.106,-.2],yaw:32,pitch:14,pole:[.3,0,1]}},B=solve({...P,arm:hang()}),arm=(S,k,s)=>{const g=[S[0]*.55,S[1]+.09,S[2]+.27],t=[.03,S[1]+.05,S[2]+.505],p=mix(g,t,k);return {p,dir:norm(mix([-.25,.55,.8],norm(sub(t,S)),k)),palm:norm(mix([-1,-.1,-.2],[-.1,-1,0],k)),pole:mix([.5,-1,.0],[.9,-.7,-.1],k),curl:1.45,reach:14*k};};return {...P,armL:arm(B.ua1L.at,clamp(d),1),armR:arm(fx(B.ua1R.at),clamp(-d),-1)};},view:[.7,.06],target:[0,.92,.1],size:2.1}
});
// Correspondance avec la bibliothèque de l'appli : mêmes identifiants.
Object.assign(EX,{});for(const k of ["pompes","curl","souleve","couche","rowing","militaire","fente","traction","laterales"])delete EX[k];

// ---------- Lien avec l'appli ----------
let V=null,ready=false;const cam={name:"q",yaw:.9,pitch:.12,zoom:1},SIDE={side:[Math.PI/2,.05],front:[0,.05],top:[Math.PI/2,1.35]};
const has=id=>ready&&Object.prototype.hasOwnProperty.call(EX,id);
const total=id=>EX[id].phases.reduce((s,p)=>s+p[0],0);
function at(id,sec){const E=EX[id];let t=((sec%total(id))+total(id))%total(id);for(const [n,a,b,cue] of E.phases){if(t<n)return {d:lerp(a,b,E.linear?.5-.5*Math.cos(Math.PI*t/n):smooth(t/n)),cue};t-=n;}return {d:E.phases[0][1],cue:E.phases[0][3]};}
// Fin de l'étape suivante, pour le bouton « Étape suivante ».
function next(id,sec){let s=0;for(const p of EX[id].phases){s+=p[0];if(sec<s-.02)return s-.001;}return EX[id].phases[0][0]-.001;}
function paint(id,sec,w,h,half,yaw,pitch,zoom){const c=V.cv,E=EX[id],{d}=at(id,sec),B=solve(E.pose(d));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}V.muscles(id,E.on,E.sec,half);V.draw(B,E.props?E.props(B,d):[],camera(yaw,pitch,E.target,E.size*zoom,w/h),clamp(Math.abs(d)));}
function draw(box,sec){const id=box.dataset.id;if(!has(id))return;if(V.cv.parentNode!==box)box.replaceChildren(V.cv);const k=Math.min(devicePixelRatio||1,2),w=Math.round(box.clientWidth*k),h=Math.round(box.clientHeight*k);if(!w||!h)return;
  const v=cam.name==="q"?EX[id].view:cam.name?SIDE[cam.name]:[cam.yaw,cam.pitch];cam.last=v;paint(id,sec,w,h,false,v[0],v[1],cam.zoom);}
function snap(cv,sec){const id=cv.dataset.id,k=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*k),h=Math.round(cv.clientHeight*k);if(!has(id)||!w||!h)return;const v=EX[id].view;paint(id,sec,w,h,true,v[0],v[1],1);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}cv.getContext("2d").drawImage(V.cv,0,0);}
function setView(n){cam.name=n;cam.zoom=1;}
// Un doigt : tourner. Deux doigts : zoomer.
const pts=new Map();let pinch=0;const moved=()=>document.dispatchEvent(new Event("cam"));
document.addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest(".b3d")){pts.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;}});
document.addEventListener("pointermove",e=>{const o=pts.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];
  if(pts.size===1){if(cam.name){[cam.yaw,cam.pitch]=cam.last||[.9,.12];cam.name="";}cam.yaw-=(n[0]-o[0])*.01;cam.pitch=clamp(cam.pitch+(n[1]-o[1])*.008,-.1,1.35);}
  pts.set(e.pointerId,n);if(pts.size===2){const [a,b]=[...pts.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)cam.zoom=clamp(cam.zoom*pinch/q,.35,1.4);pinch=q;}moved();});
["pointerup","pointercancel"].forEach(n=>document.addEventListener(n,e=>{pts.delete(e.pointerId);pinch=0;}));
let tries=0;
function boot(){const cv=document.createElement("canvas");cv.addEventListener("webglcontextlost",e=>{e.preventDefault();ready=false;if(tries++<5)setTimeout(boot,600);document.dispatchEvent(new Event("body3d"));});
  Viewer(cv).then(v=>{V=v;ready=true;document.dispatchEvent(new Event("body3d"));}).catch(e=>{console.warn("3D indisponible",e);ready=false;});}
boot();
return {has,total,at,next,draw,snap,setView,ids:Object.keys(EX)};
})();
