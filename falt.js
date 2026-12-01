import*as c from"three";export const PI=Math.PI,Q=PI/2,EPS=.0015;const me=o=>{const g=new c.Color(o);return[g.r,g.g,g.b]};export const COL={PAPER:me("#f8fafd"),HOLE:me("#dde3ea"),OLD:me("#d9dfe7"),SHADE:me("#c9d1dc"),DARK:me("#8f99a6"),RED:me("#d40235"),INK:me("#566170"),STONE:me("#e3e8ee"),STONE2:me("#cfd6df"),WHITE:me("#ffffff")};const{PAPER:Ge,INK:Me,HOLE:$e}=COL;export const clamp=(o,g,f)=>Math.min(f,Math.max(g,o)),sm=o=>o<=0?0:o>=1?1:o*o*(3-2*o),sm5=o=>o<=0?0:o>=1?1:o*o*o*(o*(o*6-15)+10);export function mech(o,g=.05){if(o<=0)return 0;if(o>=1)return 1;const f=.82,m=g*.75;if(o<f){const P=o/f;return(1+m)*sm5(P)}const A=(o-f)/(1-f);return 1+m*Math.cos(A*PI*2.5)*(1-A)*(1-A)}export function bounce(o,g=.03){if(o<=0)return 0;if(o>=1)return 1;const f=.7;if(o<f){const A=o/f;return A*A*(2.2-1.2*A)}const m=(o-f)/(1-f);return 1-g*Math.abs(Math.sin(m*PI*2))*(1-m)*(1-m)}export const linRun=o=>o<=0?0:o>=1?1:o*o*(3-2*o)*.35+o*.65;const Xe=new c.Vector3(-.45,.8,.5).normalize();export const FAR=new c.Vector2(70,140),NEAR=new c.Vector2(.35,1.2);const Ye=()=>new c.Vector4(-1e5,1e5,-1e5,1e5),Ve="if (vL.x < uClip.x || vL.x > uClip.y || vL.z < uClip.z || vL.z > uClip.w) discard;",Qe=`
  uniform vec3 uOrg; uniform mat3 uRot;
  #ifdef UCOL
  uniform vec3 uCol;
  #else
  attribute vec3 aCol;
  #endif
  varying vec3 vCol; varying vec3 vW; varying vec3 vL; varying float vDepth;
  #ifdef GRID
  varying vec3 vR; varying float vG;
  #ifdef GRIDA
  attribute vec3 aRest; attribute float aG;
  #endif
  #endif
  void main() {
    #ifdef UCOL
    vCol = uCol;
    #else
    vCol = aCol;
    #endif
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz; vL = uRot * (wp.xyz - uOrg);
    #ifdef GRID
    #ifdef GRIDA
    vR = aRest; vG = aG;
    #else
    vR = vL; vG = 1.0;
    #endif
    #endif
    vec4 mv = viewMatrix * wp;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`,Je=`
  uniform vec3 uL; uniform vec2 uFar; uniform vec2 uNear; uniform vec4 uClip; uniform vec4 uRand;
  varying vec3 vCol; varying vec3 vW; varying vec3 vL; varying float vDepth;
  #ifdef GRID
  // Schneidematten-Raster, auf den Bogen gedruckt (Lage in der Ruhelage, wandert also mit dem Teil), nach b ein- und ausgeblendet.
  // uGP: Teilung, jede n-te kräftiger, Deckkraft fein, Deckkraft kräftig. uGT: Beginn, Welle je Einheit x, Einblenddauer, Beginn Ausblenden
  uniform float uGB; uniform vec4 uGP; uniform vec4 uGT; uniform vec3 uInk;
  varying vec3 vR; varying float vG;
  float gridLine(vec2 q) {
    vec2 fw = max(fwidth(q), vec2(1e-4));
    vec2 d = abs(fract(q - 0.5) - 0.5) / fw;
    // dichter als rund 4 px: ausblenden statt Moiré
    return (1.0 - min(min(d.x, d.y), 1.0)) * (1.0 - smoothstep(.22, .5, max(fw.x, fw.y)));
  }
  #endif
  void main() {
    ${Ve}
    float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    if (smoothstep(uNear.x, uNear.y, vDepth) < ign) discard;
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, cameraPosition - vW) < 0.0) n = -n;
    float dif = dot(n, uL);
    float sh = 0.86 + 0.14 * max(dif, 0.0) - 0.11 * max(-dif, 0.0);
    float ao = mix(1.0, mix(0.9, 1.0, smoothstep(0.0, 0.8, vW.y)), 1.0 - abs(n.y));
    vec3 c = vCol * sh * ao;
    #ifdef GRID
    float gin = clamp((uGB - uGT.x - (vR.x + 12.0) * uGT.y) / uGT.z, 0.0, 1.0);
    float gk = gin * gin * (3.0 - 2.0 * gin) * (1.0 - smoothstep(uGT.w, uGT.w + .06, uGB)) * vG;
    if (gk > 0.001) {
      vec2 q = vR.xz / uGP.x;
      float ga = max(gridLine(q) * uGP.z, gridLine(q / uGP.y) * uGP.w) * gk;
      c = mix(c, uInk * sh, ga);
    }
    #endif
    float k = (1.0 - smoothstep(uFar.x, uFar.y, vDepth)) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    gl_FragColor = vec4(mix(vec3(1.0), c, k), 1.0);
    #include <colorspace_fragment>
  }`,Ze=`
  uniform vec3 uOrg; uniform mat3 uRot;
  attribute vec4 aCol;
  varying vec4 vC; varying float vDepth; varying vec3 vL;
  void main() {
    vC = aCol;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vL = uRot * (wp.xyz - uOrg);
    vec4 mv = viewMatrix * wp;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`,et=`
  uniform vec2 uFar; uniform vec2 uNear; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying float vDepth; varying vec3 vL;
  void main() {
    ${Ve}
    float a = vC.a * smoothstep(uNear.x, uNear.y + .3, vDepth) * (1.0 - smoothstep(uFar.x, uFar.y, vDepth)) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.005) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`,tt=`
  uniform vec3 uOrg; uniform mat3 uRot;
  attribute vec4 aCol; attribute vec4 aP;
  varying vec4 vC; varying vec4 vP; varying vec3 vL;
  void main() { vC = aCol; vP = aP; vec4 wp = modelMatrix * vec4(position, 1.0); vL = uRot * (wp.xyz - uOrg); gl_Position = projectionMatrix * viewMatrix * wp; }`,nt=`
  uniform float uB; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying vec4 vP; varying vec3 vL;
  void main() {
    ${Ve}
    float g = clamp((uB - vP.x) / vP.y, 0.0, 1.0);
    g = g * (2.0 - g);
    if (g <= 0.0 || vP.z > g + 0.0001) discard;
    if (vP.w < 0.0 && fract(vP.z * -vP.w / 0.085) > 0.56) discard;
    float a = vC.a * (1.0 + 0.6 * (1.0 - step(0.999, g))) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`;export const RAND=new c.Vector4(1e9,2e9,-2,-1);const Oe=()=>({uOrg:{value:new c.Vector3},uRot:{value:new c.Matrix3},uClip:{value:Ye()},uLin:{value:new c.Vector2(1,1)},uRand:{value:RAND}});export function paperMaterial(o){const g=new c.ShaderMaterial({uniforms:{uL:{value:Xe},uFar:{value:FAR},uNear:{value:NEAR},uCol:{value:o?new c.Color(o):new c.Color},uGB:{value:0},uGP:{value:new c.Vector4},uGT:{value:new c.Vector4},uInk:{value:new c.Vector3(...Me)},...Oe()},vertexShader:Qe,fragmentShader:Je,side:c.DoubleSide,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2});return o&&(g.defines={UCOL:1}),g}export function frameOn(o,g,f,m=0){return!o||!o.uniforms||!o.uniforms.uOrg?!1:(o.uniforms.uOrg.value.copy(g),o.uniforms.uRot.value.setFromMatrix4(new c.Matrix4().makeRotationY(-m)),f&&o.uniforms.uClip.value.set(f[0],f[1],f[2],f[3]),!0)}export function gridOn(o,g,f){return o.defines={...o.defines||{},GRID:1,...g?{GRIDA:1}:{}},o.uniforms.uGP.value.set(f.step,f.every,f.a,f.aM),o.uniforms.uGT.value.set(f.t0,f.wave,f.d,f.out),o.needsUpdate=!0,o}const ot=`
  uniform float uB; uniform vec3 uOrg; uniform mat3 uRot;
  attribute vec4 aCol; attribute vec4 aP; attribute vec3 aO;
  varying vec4 vC; varying vec4 vP; varying float vF; varying vec3 vL;
  void main() {
    vC = aCol; vP = aP;
    // der Überstand zieht sich zurück, während das Teil einrastet; danach blendet die Linie aus
    float r = 1.0 - smoothstep(aP.w - .04, aP.w - .005, uB);
    vF = 1.0 - smoothstep(aP.w - .01, aP.w + .02, uB);
    vec4 wp = modelMatrix * vec4(position + aO * r, 1.0);
    vL = uRot * (wp.xyz - uOrg);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`,rt=`
  uniform float uB; uniform float uVor; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying vec4 vP; varying float vF; varying vec3 vL;
  void main() {
    ${Ve}
    float g = clamp((uB - vP.x) / vP.y, 0.0, 1.0);
    g = g * (2.0 - g);
    if (g <= 0.0 || vP.z > g + 0.0001) discard;
    float a = vC.a * vF * uVor * (1.0 + 0.6 * (1.0 - step(0.999, g))) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`;export function geruestMaterial(){return new c.ShaderMaterial({uniforms:{uB:{value:0},uVor:{value:1},...Oe()},vertexShader:ot,fragmentShader:rt,transparent:!0,depthWrite:!1})}export function edgeMaterial(){return new c.ShaderMaterial({uniforms:{uFar:{value:FAR},uNear:{value:NEAR},...Oe()},vertexShader:Ze,fragmentShader:et,transparent:!0,depthWrite:!1})}export function rissMaterial(){return new c.ShaderMaterial({uniforms:{uB:{value:0},...Oe()},vertexShader:tt,fragmentShader:nt,transparent:!0,depthWrite:!1})}export function Model(){const o=[],g=[],f=[],m=[],A=[],P=[],O=[],W=[],j=[],H=[],F=[],J=[],_=[],ie=[];let de=!1,ce=!1;const Y=[],K=new Map;let Ae=null;const ge=(i,u,k,b,y,R,w,x={})=>{const S={i:o.length,par:i,P:u,A:k,ang:b,t0:y,d:Math.max(R,.001),lvl:w,M:new Float64Array(12),mv:0,mvo:0,clock:x.clock||"b",over:x.over!==void 0?x.over:.06,own:x.own||null,tag:x.tag!==void 0?x.tag:Ae,nocut:!!x.nocut,nofold:!!x.nofold,bounce:x.bounce||0,dn:x.dn||null,lin:!!x.lin,ease:x.ease||null,fn:x.fn||null,fresh:!!(x.fresh||x.mvOwn),ang0:x.ang0,vor:x.vor||0};return S.vor&&(ce=!0),S.M.set([1,0,0,0,0,1,0,0,0,0,1,0]),o.push(S),S},V=ge(null,null,null,0,0,1,0,{tag:null});function Fe(i){const u=new Set(i.quiet||[]),k=i.a||.3,b=i.dy||.003;for(const y of J){const R=y.nd;if(R.clock==="t"||!i.tags.includes(R.tag)||i.filter&&!i.filter(R))continue;let w=y.pts.filter((C,te,q)=>{const B=q[(te+1)%q.length];return Math.hypot(B[0]-C[0],B[1]-C[1])>1e-5});if(w=w.filter((C,te,q)=>{const B=q[(te+q.length-1)%q.length],oe=q[(te+1)%q.length],re=C[0]-B[0],ue=C[1]-B[1],le=oe[0]-C[0],ye=oe[1]-C[1];return Math.abs(re*ye-ue*le)/(Math.hypot(re,ue)*Math.hypot(le,ye))>.001}),w.length<3)continue;const x=w.reduce((C,te)=>C+te[0],0)/w.length,S=w.reduce((C,te)=>C+te[1],0)/w.length,h=R.t0+R.d*.35,z=[],Z=[],ee=[];w.forEach((C,te)=>{const q=w[(te+1)%w.length],B=Math.hypot(q[0]-C[0],q[1]-C[1]);if(B<.25)return;const oe=(q[0]-C[0])/B,re=(q[1]-C[1])/B;let ue=-re,le=oe;(x-C[0])*ue+(S-C[1])*le<0&&(ue=-ue,le=-le);const ye=Math.max(...w.map(fe=>(fe[0]-C[0])*ue+(fe[1]-C[1])*le));if(ye<.12)return;const T=Math.min(.045,ye*.22),xe=Math.min(.4,.3*B),ae=(fe,be)=>[C[0]+oe*fe+ue*be,C[1]+re*fe+le*be];B<2*xe+.1?z.push([ae(.4*T,T),ae(B-.4*T,T)]):(z.push([ae(.4*T,T),ae(xe,T)]),z.push([ae(B-xe,T),ae(B-.4*T,T)])),Z.push([ae(.6*T,T+.012),ae(xe*.78,T+.02)]),Z.push([ae(B-xe*.78,T+.02),ae(B-.6*T,T+.012)]),!u.has(R)&&ye>.6&&B>1&&ee.push([ae(xe*.9,T+.006),ae(B-xe*.9,T+.006)])});for(const C of[1,-1])z.length&&F.push({nd:R,segs:z,t0:h,d:.035,a:k,fade:null,dy:C*b,dash:!1,col:Me}),Z.length&&F.push({nd:R,segs:Z,t0:h+.006,d:.035,a:k*.6,fade:null,dy:C*b*1.1,dash:!1,col:Me}),ee.length&&F.push({nd:R,segs:ee,t0:h+.012,d:.035,a:k*.4,fade:null,dy:C*b*1.2,dash:!1,col:Me})}}const we={root:V,nodes:o,ohneBogen:!1,vorschau:1,part(i,u,k,b={}){return Ae=i,K.has(i)||K.set(i,{t0:u,d:k,lift:b.lift||0}),i},edgeOwn(i=!0){de=!!i},hinge(i,u,k,b,y,R,w,x={}){const S=x.lv!==void 0?x.lv:i.lvl+1,h=k[0]-u[0],z=k[1]-u[1],Z=Math.hypot(h,z),ee=h/Z,C=z/Z,te=b[0]-u[0],q=b[1]-u[1],B=te*ee+q*C,oe=te-ee*B,re=q-C*B,ue=Math.hypot(oe,re),le=ge(i,[u[0],S*EPS,u[1]],[-re/ue,0,oe/ue],y,R,w,S,x);return W.push({a:[u[0],u[1]],b:[k[0],k[1]],nd:le}),le},lift(i,u,k,b,y={}){const R=y.lv!==void 0?y.lv:i.lvl+1,w=ge(i,[0,0,0],[1,0,0],0,k,b,R,y);return w.lift=u,w},spin(i,u,k,b,y,R={}){const w=R.lv!==void 0?R.lv:i.lvl+1,x=R.axis||[0,1,0],S=Math.hypot(...x);return ge(i,[u[0],R.y!==void 0?R.y:w*EPS,u[1]],x.map(h=>h/S),k,b,y,w,{over:0,...R})},slide(i,u,k,b,y={}){const R=y.lv!==void 0?y.lv:i.lvl,w=ge(i,[0,0,0],[1,0,0],0,k,b,R,y);return w.slide=u.slice(),w},poly(i,u,k=Ge,b=.5,y=0,R=Me,w={}){const x=i.lvl*EPS+y,S=u.length;if(w.ghost){for(let h=0;h<S;h++)(Array.isArray(b)?b[h]:b)&&j.push({p:[u[h][0],u[h][1]],q:[u[(h+1)%S][0],u[(h+1)%S][1]],nd:i});H.push({nd:i,pts:u.map(h=>[h[0],h[1]])});return}for(let h=1;h<S-1;h++)for(const z of[u[0],u[h],u[h+1]])g.push(z[0],x,z[1]),f.push(...k),m.push(i.i);for(let h=0;h<S;h++){const z=Array.isArray(b)?b[h]:b;if(!z)continue;const Z=u[h],ee=u[(h+1)%S];A.push(Z[0],x,Z[1],ee[0],x,ee[1]),P.push(...R,z,...R,z),O.push(i.i,i.i),i!==V&&!y&&!w.nocut&&j.push({p:[Z[0],Z[1]],q:[ee[0],ee[1]],nd:i})}i!==V&&!y&&!w.nocut&&H.push({nd:i,pts:u.map(h=>[h[0],h[1]])}),i!==V&&!y&&J.push({nd:i,pts:u.map(h=>[h[0],h[1]])})},line(i,u,k,b=.35,y=Me,R=8e-4){const w=i.lvl*EPS+R;A.push(u[0],w,u[1],k[0],w,k[1]),P.push(...y,b,...y,b),O.push(i.i,i.i)},geruest(i){_.push(i)},spur(i){ie.push(i)},sketch(i,u,k,b,y={}){F.push({nd:i,segs:u,t0:k,d:b,a:y.a||.55,fade:y.fade||null,dy:y.dy!==void 0?y.dy:9e-4,dash:!!y.dash,col:y.col||Me})},attach(i,u,k,b,y=1,R=.002){const w=Math.hypot(b[0],b[1]),x=b[0]/w,S=b[1]/w,h=new c.Vector3(-S*y,0,x*y),z=new c.Vector3(x,0,S),Z=new c.Vector3(0,y,0),ee=new c.Matrix4().makeBasis(h,z,Z).setPosition(k[0],i.lvl*EPS+y*R,k[1]);return u.matrixAutoUpdate=!1,Y.push({nd:i,obj:u,R:ee}),{X:h,Y:z}},finish(){for(const e of o){if(!e.par||e.own)continue;let n=e.par;for(;n.par&&!n.lift;)n=n.par;e.own=n}for(const e of ie)Fe(e);const i=(e,n)=>Math.abs(e[0]-n[0])<1e-4&&Math.abs(e[1]-n[1])<1e-4,u=(e,n)=>{const t=n.b[0]-n.a[0],l=n.b[1]-n.a[1],L=t*t+l*l,M=((e[0]-n.a[0])*t+(e[1]-n.a[1])*l)/L,D=n.a[0]+t*M-e[0],s=n.a[1]+l*M-e[1];return M>-1e-4&&M<1+1e-4&&D*D+s*s<1e-8},k=W.filter(e=>!e.nd.nofold),b=[],y=j.filter(e=>!e.nd.nocut&&!k.some(n=>u(e.p,n)&&u(e.q,n))),R=e=>({a:e.p,b:e.q});for(const e of y)b.some(n=>i(n.p,e.p)&&i(n.q,e.q)||i(n.p,e.q)&&i(n.q,e.p))||y.some(n=>n!==e&&u(e.p,R(n))&&u(e.q,R(n))&&!(u(n.p,R(e))&&u(n.q,R(e))))||b.push(e);const w=[];for(const[e,n]of K){const t=b.filter(d=>d.nd.tag===e),l=k.filter(d=>d.nd.tag===e).map(d=>({p:d.a,q:d.b,nd:d.nd,fold:1})),L=t.concat(l);if(!L.length)continue;let M=0,D=0;for(const d of L)M+=d.p[0]+d.q[0],D+=d.p[1]+d.q[1];M/=2*L.length,D/=2*L.length;const s=d=>Math.atan2(-((d.p[1]+d.q[1])/2-D),(d.p[0]+d.q[0])/2-M),p=t.sort((d,ne)=>s(ne)-s(d)).concat(l.sort((d,ne)=>s(ne)-s(d))),E=p.length,U=Math.min(.5,.1+1.5/E);p.forEach((d,ne)=>{const ve=n.t0+n.d*(E>1?ne/(E-1):0)*(1-U);w.push({p:d.p,q:d.q,own:d.nd.own,ch:d.nd,y:Math.max(d.nd.lvl,d.nd.own.lvl+1)*EPS+.6*EPS+(n.lift||0),kind:d.fold?"f":"c",st:ve,du:n.d*U,a:d.fold?.5:.6})})}for(const e of F){const n=e.segs.length,t=Math.min(.5,.1+1.5/n);e.segs.forEach(([l,L],M)=>w.push({p:l,q:L,own:e.nd,ch:null,y:e.nd.lvl*EPS+e.dy,kind:"s",sk:e,st:e.t0+e.d*(n>1?M/(n-1):0)*(1-t),du:e.d*t,a:e.a,dash:e.dash,col:e.col}))}const x=w.length,S=new Float32Array(x*6),h=new Float32Array(x*6),z=new Float32Array(x*8),Z=new Float32Array(x*8),ee=new Int32Array(x*2);w.forEach((e,n)=>{S.set([e.p[0],e.y,e.p[1],e.q[0],e.y,e.q[1]],n*6);const t=Math.hypot(e.q[0]-e.p[0],e.q[1]-e.p[1])*(e.kind==="f"||e.dash?-1:1);Z.set([e.st,e.du,0,t,e.st,e.du,1,t],n*8);const l=e.col||Me;z.set([...l,e.a,...l,e.a],n*8),ee[n*2]=ee[n*2+1]=e.own.i});const C=new Map;for(const e of H){if(e.nd.nocut||we.ohneBogen)continue;const n=e.nd.own.lvl*EPS+.35*EPS,t=e.pts,l=t.length;for(let L=1;L<l-1;L++)for(const M of[t[0],t[L],t[L+1]])g.push(M[0],n,M[1]),f.push(...$e),m.push(e.nd.own.i),C.set(m.length-1,e.nd)}const te=new Float32Array(g),q=new Float32Array(A),B=Int32Array.from(m),oe=Int32Array.from(O),re=new Float32Array(te.length),ue=new Float32Array(q.length),le=Float32Array.from(P),ye=Float32Array.from(P),T=m.length,xe=Float32Array.from(f),ae=Float32Array.from(f),fe=new c.BufferGeometry,be=new c.BufferGeometry,Pe=new c.BufferGeometry;fe.setAttribute("position",new c.BufferAttribute(re,3).setUsage(c.DynamicDrawUsage)),fe.setAttribute("aCol",new c.BufferAttribute(ae,3).setUsage(c.DynamicDrawUsage));const Ee=new Float32Array(T).fill(1);fe.setAttribute("aRest",new c.BufferAttribute(te,3)),fe.setAttribute("aG",new c.BufferAttribute(Ee,1).setUsage(c.DynamicDrawUsage)),be.setAttribute("position",new c.BufferAttribute(ue,3).setUsage(c.DynamicDrawUsage)),be.setAttribute("aCol",new c.BufferAttribute(ye,4).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("position",new c.BufferAttribute(h,3).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("aCol",new c.BufferAttribute(z,4).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("aP",new c.BufferAttribute(Z,4));const Be=(e,n,t)=>{for(let l=0,L=0;L<n.length;L++,l+=3){const M=o[n[L]].M,D=e[l],s=e[l+1],p=e[l+2];t[l]=M[0]*D+M[1]*s+M[2]*p+M[3],t[l+1]=M[4]*D+M[5]*s+M[6]*p+M[7],t[l+2]=M[8]*D+M[9]*s+M[10]*p+M[11]}},_e=new c.Matrix4,qe=(e,n)=>{const t=e.M;return n.set(t[0],t[1],t[2],t[3],t[4],t[5],t[6],t[7],t[8],t[9],t[10],t[11],0,0,0,1)},De=e=>de?e.mvo:e.mv;function Se(e,n){for(const t of o){const l=t.M;if(!t.par)continue;const L=t.clock==="t"?n:e,M=(L-t.t0)/t.d;let D=t.fn?t.fn(L):t.ease?t.ease(clamp(M,0,1)):t.lin?linRun(M):t.bounce?bounce(M,t.bounce):mech(M,t.over),s=clamp(M*7,0,1);if(t.dn){const a=clamp((L-t.dn.t0)/t.dn.d,0,1);D*=1-a*a*(3-2*a),s*=1-clamp((a-.8)/.2,0,1)}if(t.re&&(D+=mech((L-t.re.t0)/t.re.d,t.over)),t.mv=Math.max(t.fresh?0:t.par.mv,s),t.mvo=Math.max(t.par===t.own||!t.par.par?0:t.par.mvo,s),t.lift){const a=t.par.M,G=t.lift*D;for(let v=0;v<3;v++)l[v*4]=a[v*4],l[v*4+1]=a[v*4+1],l[v*4+2]=a[v*4+2],l[v*4+3]=a[v*4+1]*G+a[v*4+3];continue}if(t.slide){const a=t.par.M,[G,v,I]=t.slide;for(let $=0;$<3;$++){const X=a[$*4],he=a[$*4+1],pe=a[$*4+2];l[$*4]=X,l[$*4+1]=he,l[$*4+2]=pe,l[$*4+3]=(X*G+he*v+pe*I)*D+a[$*4+3]}continue}const p=t.ang0!==void 0?t.ang0+(t.ang-t.ang0)*D:t.ang*D,E=Math.cos(p),U=Math.sin(p),d=1-E,[ne,ve,se]=t.A,[Ce,Re,ke]=t.P,N=[d*ne*ne+E,d*ne*ve-U*se,d*ne*se+U*ve,d*ne*ve+U*se,d*ve*ve+E,d*ve*se-U*ne,d*ne*se-U*ve,d*ve*se+U*ne,d*se*se+E],Le=[Ce-(N[0]*Ce+N[1]*Re+N[2]*ke),Re-(N[3]*Ce+N[4]*Re+N[5]*ke),ke-(N[6]*Ce+N[7]*Re+N[8]*ke)],r=t.par.M;for(let a=0;a<3;a++){const G=r[a*4],v=r[a*4+1],I=r[a*4+2];l[a*4]=G*N[0]+v*N[3]+I*N[6],l[a*4+1]=G*N[1]+v*N[4]+I*N[7],l[a*4+2]=G*N[2]+v*N[5]+I*N[8],l[a*4+3]=G*Le[0]+v*Le[1]+I*Le[2]+r[a*4+3]}}if(ce)for(const t of o){if(!t.par){t.weg=!1;continue}if(t.weg=t.par.weg||t.vor>0&&(t.clock==="t"?n:e)<t.t0-t.vor,t.weg)for(const l of[0,1,2,4,5,6,8,9,10])t.M[l]=0}}const Ie=_.length?He():null;let Te=NaN,Ue=NaN,Ne=NaN;function We(e,n){const t=we.vorschau;if(e===Te&&n===Ue&&t===Ne)return!1;Te=e,Ue=n,Ne=t,Se(e,n),Be(te,B,re),Be(q,oe,ue),Be(S,ee,h);for(let s=0;s<T;s++){const p=C.get(s),E=o[B[s]];if(E===V&&!p)continue;const U=p?p.mv:E.mv;for(let d=0;d<3;d++)ae[s*3+d]=Ge[d]+(xe[s*3+d]-Ge[d])*U;p||(Ee[s]=1-U)}fe.attributes.aCol.needsUpdate=!0,fe.attributes.aG.needsUpdate=!0;for(let s=0;s<oe.length;s++){const p=o[oe[s]];ye[s*4+3]=le[s*4+3]*(p===V?1:De(p))}const l=s=>{if(s._dn===void 0){let p=s;for(;p&&!p.dn;)p=p.par;s._dn=p?p.dn:null}return s._dn},L=s=>{const p=l(s);return Math.max(De(s),p&&e>=p.t0?1:0)},M=s=>{const p=l(s);if(!p)return 1;const E=clamp((e-p.t0)/p.d,0,1);return 1-E*E*(3-2*E)},D=s=>t>=1||!we.ohneBogen?1:Math.max(t,Math.min(1,s/.3));w.forEach((s,p)=>{let E=s.a;if(s.kind==="c"){const U=L(s.ch);E*=we.ohneBogen?(1-U)*D(U):1-.45*De(s.ch)}else if(s.kind==="f"){const U=L(s.ch);E*=we.ohneBogen?(1-U)*D(U):1-De(s.ch)}else s.sk.fade&&(E*=s.sk.fade(e)),we.ohneBogen&&(E*=M(s.sk.nd)*D(L(s.sk.nd)));z[p*8+3]=z[p*8+7]=E}),fe.attributes.position.needsUpdate=!0,be.attributes.position.needsUpdate=!0,be.attributes.aCol.needsUpdate=!0,Pe.attributes.position.needsUpdate=!0,Pe.attributes.aCol.needsUpdate=!0;for(const s of Y)qe(s.nd,_e),s.obj.matrix.multiplyMatrices(_e,s.R),s.obj.matrixWorld.copy(s.obj.matrix),s.obj.matrixWorldNeedsUpdate=!0;return!0}function je(e){const n=new c.Box3,t=new c.Vector3;for(let l=0;l<B.length;l++){const L=o[B[l]];(e===void 0?L!==V:L.tag===e)&&n.expandByPoint(t.set(re[l*3],re[l*3+1],re[l*3+2]))}return n}return{geoT:fe,geoL:be,geoR:Pe,geoG:Ie,update:We,boxOf:je,att:Y,nodeMat:qe,parts:K,dbg:{holes:H,segs:w,nodes:o,polys:J,posT:re,nT:B}};function He(){const e={pos:[],col:[],aP:[],aO:[],edges:[]};for(const t of _)Ke(t,e);const n=new c.BufferGeometry;return n.setAttribute("position",new c.Float32BufferAttribute(e.pos,3)),n.setAttribute("aCol",new c.Float32BufferAttribute(e.col,4)),n.setAttribute("aP",new c.Float32BufferAttribute(e.aP,4)),n.setAttribute("aO",new c.Float32BufferAttribute(e.aO,3)),n.userData={edges:e.edges,strokes:e.pos.length/6},n}function Ke(e,n){Se(e.bAt!==void 0?e.bAt:1,1e9);const t=new Float32Array(q.length);Be(q,oe,t),Se(0,0);const l=r=>r.par?Math.max(r.clock==="t"?0:r.t0+r.d,l(r.par)):0,L=[];for(let r=0;r<oe.length;r+=2){const a=o[oe[r]];if(a===V||a.clock==="t"||!e.tags.includes(a.tag)||!(le[r*4+3]>0)||e.filter&&!e.filter(a))continue;const G=new c.Vector3(t[r*3],t[r*3+1],t[r*3+2]),v=new c.Vector3(t[r*3+3],t[r*3+4],t[r*3+5]);G.distanceTo(v)<.03||L.push({A:G,B:v,f:l(a)})}const M=[];for(const r of L){const a=r.B.clone().sub(r.A).normalize(),G=Math.abs(a.x),v=Math.abs(a.y),I=Math.abs(a.z);(G>=v&&G>=I?a.x:v>=I?a.y:a.z)<0&&a.negate();let X=M.find(ze=>ze.d.dot(a)>.9995&&r.A.clone().sub(ze.o).cross(ze.d).length()<.004);X||(X={d:a,o:r.A.clone(),iv:[]},M.push(X));const he=r.A.clone().sub(X.o).dot(X.d),pe=r.B.clone().sub(X.o).dot(X.d);X.iv.push([Math.min(he,pe),Math.max(he,pe),r.f])}const D=[];for(const r of M){r.iv.sort((v,I)=>v[0]-I[0]);let a=null;const G=v=>{v[1]-v[0]>.05&&D.push({A:r.o.clone().addScaledVector(r.d,v[0]),B:r.o.clone().addScaledVector(r.d,v[1]),d:r.d,L:v[1]-v[0],f:v[2]})};for(const v of r.iv)a&&v[0]<=a[1]+.02?(a[1]=Math.max(a[1],v[1]),a[2]=Math.max(a[2],v[2])):(a&&G(a),a=v.slice());a&&G(a)}const s=r=>(r.A.x+r.B.x)/2+.15*(r.A.y+r.B.y)/2;D.sort((r,a)=>s(r)-s(a));const p=(r,a)=>{const G=Math.sin(r*12.9898+a*78.233)*43758.5453;return G-Math.floor(G)},{pos:E,col:U,aP:d,aO:ne}=n,ve=D.length,se=e.du||.03,Ce=e.col||Me,Re=e.a||.5,ke=new c.Vector3(0,1,0),N=new c.Vector3(1,0,0),Le=(r,a,G,v,I,$,X,he,pe)=>{E.push(r.x,r.y,r.z,a.x,a.y,a.z),ne.push(-G.x*v,-G.y*v,-G.z*v,G.x*I,G.y*I,G.z*I),d.push($,X,0,pe,$,X,1,pe),U.push(...Ce,he,...Ce,he)};D.forEach((r,a)=>{const G=e.t0+(e.t1-e.t0-se*1.9)*(ve>1?a/(ve-1):0),v=new c.Vector3().crossVectors(r.d,Math.abs(r.d.y)<.9?ke:N).normalize(),I=new c.Vector3().crossVectors(r.d,v),$=Math.min(.26,.09+.07*r.L);Le(r.A,r.B,r.d,$*(.7+.6*p(a,1)),$*(.7+.6*p(a,2)),G,se,Re,r.f);const X=.036+.01*p(a,3);if(Le(r.A.clone().addScaledVector(v,X*.8).addScaledVector(I,X*.4),r.B.clone().addScaledVector(v,X*1.15).addScaledVector(I,X*.55),r.d,$*(.35+.3*p(a,4)),$*(.35+.3*p(a,5)),G+se*.45,se*.9,Re*.55,r.f),r.L>1.2){const he=r.A.clone().addScaledVector(r.d,r.L*(.06+.06*p(a,6))).addScaledVector(v,-.028).addScaledVector(I,-.018),pe=r.B.clone().addScaledVector(r.d,-r.L*(.08+.1*p(a,7))).addScaledVector(v,-.03).addScaledVector(I,-.02);Le(he,pe,r.d,0,0,G+se*.9,se,Re*.32,r.f)}}),n.edges.push(...D)}}};return we}export function kit(o){const g={};return g.panel=(f,m,A,P,O,W,j=Q,H)=>{const F=A[0]-m[0],J=A[1]-m[1],_=Math.hypot(F,J),ie=F/_,de=J/_,ce=o.hinge(f,m,A,[m[0]+P[0],m[1]+P[1]],j,O,W,H);return ce.L=_,ce.dir=[ie,de],ce.n=P,ce.uv=(Y,K)=>[m[0]+ie*Y+P[0]*K,m[1]+de*Y+P[1]*K],ce},g.P=(f,m,A=Ge,P=.5,O=0)=>o.poly(f,m.map(W=>f.uv(W[0],W[1])),A,P,O),g.rect=(f,m,A,P,O,W,j,H)=>g.P(f,[[m,A],[P,A],[P,O],[m,O]],W,j,H),g.box=(f,m,A,P,O,W,j,H,F={})=>{const J=F.col||Ge,_=P-O,ie=A-m,de=H*.55,ce=H*.12,Y=F.hf||W,K=F.hb||W,Ae=F.walls||"fblr",ge={own:F.own,over:F.over,fresh:!!(F.fresh||F.mvOwn)},V={W:ie,D:_,hf:Y,hb:K};if(Ae.includes("f")&&(V.fr=g.panel(f,[m,P],[A,P],[0,1],j,de,Q,ge),g.rect(V.fr,0,0,ie,Y,F.fcol||J)),Ae.includes("b")&&(V.bk=g.panel(f,[m,O],[A,O],[0,-1],j,de,Q,ge),g.rect(V.bk,0,0,ie,K,J)),Ae.includes("l")&&(V.lf=g.panel(f,[m,P],[m,O],[-1,0],j+ce,de,Q,ge),g.P(V.lf,[[0,0],[_,0],[_,K],[0,Y]],J)),Ae.includes("r")&&(V.rt=g.panel(f,[A,P],[A,O],[1,0],j+ce,de,Q,ge),g.P(V.rt,[[0,0],[_,0],[_,K],[0,Y]],J)),!F.open&&V.bk){const Fe=Math.hypot(_,K-Y),we=Q+Math.atan2(K-Y,_);V.top=g.panel(V.bk,V.bk.uv(0,K),V.bk.uv(ie,K),[0,-1],j+H*.5,H*.5,we,ge),g.rect(V.top,0,0,ie,Fe,F.roof||J),V.topL=Fe}return V},g.slab=(f,m,A,P,O,W,j,H,F={})=>{const J=F.walls||"flr",_=F.col||Ge,ie=P-O,de=A-m,ce=W<.15,Y={own:F.own,over:F.over,nocut:ce,nofold:ce};J.includes("f")&&g.rect(g.panel(f,[m,P],[A,P],[0,1],j,H,Q,Y),0,0,de,W,_),J.includes("b")&&g.rect(g.panel(f,[m,O],[A,O],[0,-1],j,H,Q,Y),0,0,de,W,_),J.includes("l")&&g.rect(g.panel(f,[m,P],[m,O],[-1,0],j,H,Q,Y),0,0,ie,W,_),J.includes("r")&&g.rect(g.panel(f,[A,P],[A,O],[1,0],j,H,Q,Y),0,0,ie,W,_);const K=o.lift(f,W,j,H,{own:F.own,over:F.over!==void 0?F.over:.04});return o.poly(K,[[m,P],[A,P],[A,O],[m,O]],F.top||_,.5),K},g}
