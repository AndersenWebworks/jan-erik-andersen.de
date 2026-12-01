import*as c from"three";export const PI=Math.PI,Q=PI/2,EPS=.0015;const we=o=>{const h=new c.Color(o);return[h.r,h.g,h.b]};export const COL={PAPER:we("#f8fafd"),HOLE:we("#dde3ea"),OLD:we("#d9dfe7"),SHADE:we("#c9d1dc"),DARK:we("#8f99a6"),RED:we("#d40235"),INK:we("#566170"),STONE:we("#e3e8ee"),STONE2:we("#cfd6df"),WHITE:we("#ffffff")};const{PAPER:Ge,INK:xe,HOLE:Qe}=COL;export const clamp=(o,h,f)=>Math.min(f,Math.max(h,o)),sm=o=>o<=0?0:o>=1?1:o*o*(3-2*o),sm5=o=>o<=0?0:o>=1?1:o*o*o*(o*(o*6-15)+10);export function mech(o,h=.05){if(o<=0)return 0;if(o>=1)return 1;const f=.82,m=h*.75;if(o<f){const P=o/f;return(1+m)*sm5(P)}const R=(o-f)/(1-f);return 1+m*Math.cos(R*PI*2.5)*(1-R)*(1-R)}export function bounce(o,h=.03){if(o<=0)return 0;if(o>=1)return 1;const f=.7;if(o<f){const R=o/f;return R*R*(2.2-1.2*R)}const m=(o-f)/(1-f);return 1-h*Math.abs(Math.sin(m*PI*2))*(1-m)*(1-m)}export const linRun=o=>o<=0?0:o>=1?1:o*o*(3-2*o)*.35+o*.65;const Je=new c.Vector3(-.45,.8,.5).normalize();export const FAR=new c.Vector2(70,140),NEAR=new c.Vector2(.35,1.2);const Ze=()=>new c.Vector4(-1e5,1e5,-1e5,1e5),ze="if (vL.x < uClip.x || vL.x > uClip.y || vL.z < uClip.z || vL.z > uClip.w) discard;",et=`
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
  }`,tt=`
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
    ${ze}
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
  }`,nt=`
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
  }`,ot=`
  uniform vec2 uFar; uniform vec2 uNear; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying float vDepth; varying vec3 vL;
  void main() {
    ${ze}
    float a = vC.a * smoothstep(uNear.x, uNear.y + .3, vDepth) * (1.0 - smoothstep(uFar.x, uFar.y, vDepth)) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.005) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`,rt=`
  uniform vec3 uOrg; uniform mat3 uRot;
  attribute vec4 aCol; attribute vec4 aP;
  varying vec4 vC; varying vec4 vP; varying vec3 vL;
  void main() { vC = aCol; vP = aP; vec4 wp = modelMatrix * vec4(position, 1.0); vL = uRot * (wp.xyz - uOrg); gl_Position = projectionMatrix * viewMatrix * wp; }`,at=`
  uniform float uB; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying vec4 vP; varying vec3 vL;
  void main() {
    ${ze}
    float g = clamp((uB - vP.x) / vP.y, 0.0, 1.0);
    g = g * (2.0 - g);
    if (g <= 0.0 || vP.z > g + 0.0001) discard;
    if (vP.w < 0.0 && fract(vP.z * -vP.w / 0.085) > 0.56) discard;
    float a = vC.a * (1.0 + 0.6 * (1.0 - step(0.999, g))) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`;export const RAND=new c.Vector4(1e9,2e9,-2,-1);const Se=()=>({uOrg:{value:new c.Vector3},uRot:{value:new c.Matrix3},uClip:{value:Ze()},uLin:{value:new c.Vector2(1,1)},uRand:{value:RAND}});export function paperMaterial(o){const h=new c.ShaderMaterial({uniforms:{uL:{value:Je},uFar:{value:FAR},uNear:{value:NEAR},uCol:{value:o?new c.Color(o):new c.Color},uGB:{value:0},uGP:{value:new c.Vector4},uGT:{value:new c.Vector4},uInk:{value:new c.Vector3(...xe)},...Se()},vertexShader:et,fragmentShader:tt,side:c.DoubleSide,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2});return o&&(h.defines={UCOL:1}),h}export function frameOn(o,h,f,m=0){return!o||!o.uniforms||!o.uniforms.uOrg?!1:(o.uniforms.uOrg.value.copy(h),o.uniforms.uRot.value.setFromMatrix4(new c.Matrix4().makeRotationY(-m)),f&&o.uniforms.uClip.value.set(f[0],f[1],f[2],f[3]),!0)}export function gridOn(o,h,f){return o.defines={...o.defines||{},GRID:1,...h?{GRIDA:1}:{}},o.uniforms.uGP.value.set(f.step,f.every,f.a,f.aM),o.uniforms.uGT.value.set(f.t0,f.wave,f.d,f.out),o.needsUpdate=!0,o}const st=`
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
  }`,it=`
  uniform float uB; uniform float uVor; uniform vec4 uClip; uniform vec2 uLin; uniform vec4 uRand;
  varying vec4 vC; varying vec4 vP; varying float vF; varying vec3 vL;
  void main() {
    ${ze}
    float g = clamp((uB - vP.x) / vP.y, 0.0, 1.0);
    g = g * (2.0 - g);
    if (g <= 0.0 || vP.z > g + 0.0001) discard;
    float a = vC.a * vF * uVor * (1.0 + 0.6 * (1.0 - step(0.999, g))) * (1.0 - smoothstep(uRand.x, uRand.y, gl_FragCoord.x)) * smoothstep(uRand.z, uRand.w, gl_FragCoord.x);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vC.rgb * uLin.y, min(a * uLin.x, 1.0));
    #include <colorspace_fragment>
  }`;export function geruestMaterial(){return new c.ShaderMaterial({uniforms:{uB:{value:0},uVor:{value:1},...Se()},vertexShader:st,fragmentShader:it,transparent:!0,depthWrite:!1})}export function edgeMaterial(){return new c.ShaderMaterial({uniforms:{uFar:{value:FAR},uNear:{value:NEAR},...Se()},vertexShader:nt,fragmentShader:ot,transparent:!0,depthWrite:!1})}export function rissMaterial(){return new c.ShaderMaterial({uniforms:{uB:{value:0},...Se()},vertexShader:rt,fragmentShader:at,transparent:!0,depthWrite:!1})}export function Model(){const o=[],h=[],f=[],m=[],R=[],P=[],O=[],W=[],j=[],K=[],F=[],Z=[],E=[],ie=[];let ue=!1,ce=!1;const Y=[],H=new Map;let Ae=null;const he=(i,l,k,M,w,L,y,A={})=>{const z={i:o.length,par:i,P:l,A:k,ang:M,t0:w,d:Math.max(L,.001),lvl:y,M:new Float64Array(12),mv:0,mvo:0,clock:A.clock||"b",over:A.over!==void 0?A.over:.06,own:A.own||null,tag:A.tag!==void 0?A.tag:Ae,nocut:!!A.nocut,nofold:!!A.nofold,bounce:A.bounce||0,dn:A.dn||null,lin:!!A.lin,ease:A.ease||null,fn:A.fn||null,fresh:!!(A.fresh||A.mvOwn),ang0:A.ang0,vor:A.vor||0};return z.vor&&(ce=!0),z.M.set([1,0,0,0,0,1,0,0,0,0,1,0]),o.push(z),z},D=he(null,null,null,0,0,1,0,{tag:null});function Be(i){const l=new Set(i.quiet||[]),k=i.a||.3,M=i.dy||.003;for(const w of Z){const L=w.nd;if(L.clock==="t"||!i.tags.includes(L.tag)||i.filter&&!i.filter(L))continue;let y=w.pts.filter((C,oe,T)=>{const S=T[(oe+1)%T.length];return Math.hypot(S[0]-C[0],S[1]-C[1])>1e-5});if(y=y.filter((C,oe,T)=>{const S=T[(oe+T.length-1)%T.length],ve=T[(oe+1)%T.length],le=C[0]-S[0],te=C[1]-S[1],J=ve[0]-C[0],fe=ve[1]-C[1];return Math.abs(le*fe-te*J)/(Math.hypot(le,te)*Math.hypot(J,fe))>.001}),y.length<3)continue;const A=y.reduce((C,oe)=>C+oe[0],0)/y.length,z=y.reduce((C,oe)=>C+oe[1],0)/y.length,g=L.t0+L.d*.35,V=[],ee=[],ne=[];y.forEach((C,oe)=>{const T=y[(oe+1)%y.length],S=Math.hypot(T[0]-C[0],T[1]-C[1]);if(S<.25)return;const ve=(T[0]-C[0])/S,le=(T[1]-C[1])/S;let te=-le,J=ve;(A-C[0])*te+(z-C[1])*J<0&&(te=-te,J=-J);const fe=Math.max(...y.map(Me=>(Me[0]-C[0])*te+(Me[1]-C[1])*J));if(fe<.12)return;const _=Math.min(.045,fe*.22),ge=Math.min(.4,.3*S),ae=(Me,De)=>[C[0]+ve*Me+te*De,C[1]+le*Me+J*De];S<2*ge+.1?V.push([ae(.4*_,_),ae(S-.4*_,_)]):(V.push([ae(.4*_,_),ae(ge,_)]),V.push([ae(S-ge,_),ae(S-.4*_,_)])),ee.push([ae(.6*_,_+.012),ae(ge*.78,_+.02)]),ee.push([ae(S-ge*.78,_+.02),ae(S-.6*_,_+.012)]),!l.has(L)&&fe>.6&&S>1&&ne.push([ae(ge*.9,_+.006),ae(S-ge*.9,_+.006)])});for(const C of[1,-1])V.length&&F.push({nd:L,segs:V,t0:g,d:.035,a:k,fade:null,dy:C*M,dash:!1,col:xe}),ee.length&&F.push({nd:L,segs:ee,t0:g+.006,d:.035,a:k*.6,fade:null,dy:C*M*1.1,dash:!1,col:xe}),ne.length&&F.push({nd:L,segs:ne,t0:g+.012,d:.035,a:k*.4,fade:null,dy:C*M*1.2,dash:!1,col:xe})}}const ye={root:D,nodes:o,ohneBogen:!1,vorschau:1,part(i,l,k,M={}){return Ae=i,H.has(i)||H.set(i,{t0:l,d:k,lift:M.lift||0}),i},edgeOwn(i=!0){ue=!!i},hinge(i,l,k,M,w,L,y,A={}){const z=A.lv!==void 0?A.lv:i.lvl+1,g=k[0]-l[0],V=k[1]-l[1],ee=Math.hypot(g,V),ne=g/ee,C=V/ee,oe=M[0]-l[0],T=M[1]-l[1],S=oe*ne+T*C,ve=oe-ne*S,le=T-C*S,te=Math.hypot(ve,le),J=he(i,[l[0],z*EPS,l[1]],[-le/te,0,ve/te],w,L,y,z,A);return W.push({a:[l[0],l[1]],b:[k[0],k[1]],nd:J}),J},lift(i,l,k,M,w={}){const L=w.lv!==void 0?w.lv:i.lvl+1,y=he(i,[0,0,0],[1,0,0],0,k,M,L,w);return y.lift=l,y},spin(i,l,k,M,w,L={}){const y=L.lv!==void 0?L.lv:i.lvl+1,A=L.axis||[0,1,0],z=Math.hypot(...A);return he(i,[l[0],L.y!==void 0?L.y:y*EPS,l[1]],A.map(g=>g/z),k,M,w,y,{over:0,...L})},slide(i,l,k,M,w={}){const L=w.lv!==void 0?w.lv:i.lvl,y=he(i,[0,0,0],[1,0,0],0,k,M,L,w);return y.slide=l.slice(),y},poly(i,l,k=Ge,M=.5,w=0,L=xe,y={}){const A=i.lvl*EPS+w,z=l.length;if(y.ghost){for(let g=0;g<z;g++)(Array.isArray(M)?M[g]:M)&&j.push({p:[l[g][0],l[g][1]],q:[l[(g+1)%z][0],l[(g+1)%z][1]],nd:i});K.push({nd:i,pts:l.map(g=>[g[0],g[1]])});return}for(let g=1;g<z-1;g++)for(const V of[l[0],l[g],l[g+1]])h.push(V[0],A,V[1]),f.push(...k),m.push(i.i);for(let g=0;g<z;g++){const V=Array.isArray(M)?M[g]:M;if(!V)continue;const ee=l[g],ne=l[(g+1)%z];R.push(ee[0],A,ee[1],ne[0],A,ne[1]),P.push(...L,V,...L,V),O.push(i.i,i.i),i!==D&&!w&&!y.nocut&&j.push({p:[ee[0],ee[1]],q:[ne[0],ne[1]],nd:i})}i!==D&&!w&&!y.nocut&&K.push({nd:i,pts:l.map(g=>[g[0],g[1]])}),i!==D&&!w&&Z.push({nd:i,pts:l.map(g=>[g[0],g[1]])})},line(i,l,k,M=.35,w=xe,L=8e-4){const y=i.lvl*EPS+L;R.push(l[0],y,l[1],k[0],y,k[1]),P.push(...w,M,...w,M),O.push(i.i,i.i)},geruest(i){E.push(i)},spur(i){ie.push(i)},sketch(i,l,k,M,w={}){F.push({nd:i,segs:l,t0:k,d:M,a:w.a||.55,fade:w.fade||null,dy:w.dy!==void 0?w.dy:9e-4,dash:!!w.dash,col:w.col||xe})},attach(i,l,k,M,w=1,L=.002){const y=Math.hypot(M[0],M[1]),A=M[0]/y,z=M[1]/y,g=new c.Vector3(-z*w,0,A*w),V=new c.Vector3(A,0,z),ee=new c.Vector3(0,w,0),ne=new c.Matrix4().makeBasis(g,V,ee).setPosition(k[0],i.lvl*EPS+w*L,k[1]);return l.matrixAutoUpdate=!1,Y.push({nd:i,obj:l,R:ne}),{X:g,Y:V}},finish(){for(const e of o){if(!e.par||e.own)continue;let n=e.par;for(;n.par&&!n.lift;)n=n.par;e.own=n}for(const e of ie)Be(e);const i=(e,n)=>Math.abs(e[0]-n[0])<1e-4&&Math.abs(e[1]-n[1])<1e-4,l=(e,n)=>{const t=n.b[0]-n.a[0],u=n.b[1]-n.a[1],b=t*t+u*u,x=((e[0]-n.a[0])*t+(e[1]-n.a[1])*u)/b,B=n.a[0]+t*x-e[0],s=n.a[1]+u*x-e[1];return x>-1e-4&&x<1+1e-4&&B*B+s*s<1e-8},k=W.filter(e=>!e.nd.nofold),M=(e,n)=>{const t=1e-4*(1+Math.abs(n[0]-e[0]))+1e-9,u=1e-4*(1+Math.abs(n[1]-e[1]))+1e-9;return{x0:Math.min(e[0],n[0])-t,x1:Math.max(e[0],n[0])+t,z0:Math.min(e[1],n[1])-u,z1:Math.max(e[1],n[1])+u}},w=(e,n)=>e[0]>=n.x0&&e[0]<=n.x1&&e[1]>=n.z0&&e[1]<=n.z1,L=k.map(e=>({h:e,k:M(e.a,e.b)})),y=[],z=j.filter(e=>!e.nd.nocut&&!L.some(n=>w(e.p,n.k)&&w(e.q,n.k)&&l(e.p,n.h)&&l(e.q,n.h))).map(e=>({c:e,s:{a:e.p,b:e.q},k:M(e.p,e.q)}));for(const{c:e,s:n}of z)y.some(t=>i(t.p,e.p)&&i(t.q,e.q)||i(t.p,e.q)&&i(t.q,e.p))||z.some(({c:t,s:u,k:b})=>t!==e&&w(e.p,b)&&w(e.q,b)&&l(e.p,u)&&l(e.q,u)&&!(l(t.p,n)&&l(t.q,n)))||y.push(e);const g=[];for(const[e,n]of H){const t=y.filter(d=>d.nd.tag===e),u=k.filter(d=>d.nd.tag===e).map(d=>({p:d.a,q:d.b,nd:d.nd,fold:1})),b=t.concat(u);if(!b.length)continue;let x=0,B=0;for(const d of b)x+=d.p[0]+d.q[0],B+=d.p[1]+d.q[1];x/=2*b.length,B/=2*b.length;const s=d=>Math.atan2(-((d.p[1]+d.q[1])/2-B),(d.p[0]+d.q[0])/2-x),p=t.sort((d,re)=>s(re)-s(d)).concat(u.sort((d,re)=>s(re)-s(d))),q=p.length,U=Math.min(.5,.1+1.5/q);p.forEach((d,re)=>{const de=n.t0+n.d*(q>1?re/(q-1):0)*(1-U);g.push({p:d.p,q:d.q,own:d.nd.own,ch:d.nd,y:Math.max(d.nd.lvl,d.nd.own.lvl+1)*EPS+.6*EPS+(n.lift||0),kind:d.fold?"f":"c",st:de,du:n.d*U,a:d.fold?.5:.6})})}for(const e of F){const n=e.segs.length,t=Math.min(.5,.1+1.5/n);e.segs.forEach(([u,b],x)=>g.push({p:u,q:b,own:e.nd,ch:null,y:e.nd.lvl*EPS+e.dy,kind:"s",sk:e,st:e.t0+e.d*(n>1?x/(n-1):0)*(1-t),du:e.d*t,a:e.a,dash:e.dash,col:e.col}))}const V=g.length,ee=new Float32Array(V*6),ne=new Float32Array(V*6),C=new Float32Array(V*8),oe=new Float32Array(V*8),T=new Int32Array(V*2);g.forEach((e,n)=>{ee.set([e.p[0],e.y,e.p[1],e.q[0],e.y,e.q[1]],n*6);const t=Math.hypot(e.q[0]-e.p[0],e.q[1]-e.p[1])*(e.kind==="f"||e.dash?-1:1);oe.set([e.st,e.du,0,t,e.st,e.du,1,t],n*8);const u=e.col||xe;C.set([...u,e.a,...u,e.a],n*8),T[n*2]=T[n*2+1]=e.own.i});const S=new Map;for(const e of K){if(e.nd.nocut||ye.ohneBogen)continue;const n=e.nd.own.lvl*EPS+.35*EPS,t=e.pts,u=t.length;for(let b=1;b<u-1;b++)for(const x of[t[0],t[b],t[b+1]])h.push(x[0],n,x[1]),f.push(...Qe),m.push(e.nd.own.i),S.set(m.length-1,e.nd)}const ve=new Float32Array(h),le=new Float32Array(R),te=Int32Array.from(m),J=Int32Array.from(O),fe=new Float32Array(ve.length),_=new Float32Array(le.length),ge=Float32Array.from(P),ae=Float32Array.from(P),Me=m.length,De=Float32Array.from(f),_e=Float32Array.from(f),be=new c.BufferGeometry,Fe=new c.BufferGeometry,Pe=new c.BufferGeometry;be.setAttribute("position",new c.BufferAttribute(fe,3).setUsage(c.DynamicDrawUsage)),be.setAttribute("aCol",new c.BufferAttribute(_e,3).setUsage(c.DynamicDrawUsage));const Te=new Float32Array(Me).fill(1);be.setAttribute("aRest",new c.BufferAttribute(ve,3)),be.setAttribute("aG",new c.BufferAttribute(Te,1).setUsage(c.DynamicDrawUsage)),Fe.setAttribute("position",new c.BufferAttribute(_,3).setUsage(c.DynamicDrawUsage)),Fe.setAttribute("aCol",new c.BufferAttribute(ae,4).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("position",new c.BufferAttribute(ne,3).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("aCol",new c.BufferAttribute(C,4).setUsage(c.DynamicDrawUsage)),Pe.setAttribute("aP",new c.BufferAttribute(oe,4));const Ve=(e,n,t)=>{for(let u=0,b=0;b<n.length;b++,u+=3){const x=o[n[b]].M,B=e[u],s=e[u+1],p=e[u+2];t[u]=x[0]*B+x[1]*s+x[2]*p+x[3],t[u+1]=x[4]*B+x[5]*s+x[6]*p+x[7],t[u+2]=x[8]*B+x[9]*s+x[10]*p+x[11]}},Ue=new c.Matrix4,Ne=(e,n)=>{const t=e.M;return n.set(t[0],t[1],t[2],t[3],t[4],t[5],t[6],t[7],t[8],t[9],t[10],t[11],0,0,0,1)},Oe=e=>ue?e.mvo:e.mv;function qe(e,n){for(const t of o){const u=t.M;if(!t.par)continue;const b=t.clock==="t"?n:e,x=(b-t.t0)/t.d;let B=t.fn?t.fn(b):t.ease?t.ease(clamp(x,0,1)):t.lin?linRun(x):t.bounce?bounce(x,t.bounce):mech(x,t.over),s=clamp(x*7,0,1);if(t.dn){const a=clamp((b-t.dn.t0)/t.dn.d,0,1);B*=1-a*a*(3-2*a),s*=1-clamp((a-.8)/.2,0,1)}if(t.re&&(B+=mech((b-t.re.t0)/t.re.d,t.over)),t.mv=Math.max(t.fresh?0:t.par.mv,s),t.mvo=Math.max(t.par===t.own||!t.par.par?0:t.par.mvo,s),t.lift){const a=t.par.M,G=t.lift*B;for(let v=0;v<3;v++)u[v*4]=a[v*4],u[v*4+1]=a[v*4+1],u[v*4+2]=a[v*4+2],u[v*4+3]=a[v*4+1]*G+a[v*4+3];continue}if(t.slide){const a=t.par.M,[G,v,I]=t.slide;for(let $=0;$<3;$++){const X=a[$*4],pe=a[$*4+1],me=a[$*4+2];u[$*4]=X,u[$*4+1]=pe,u[$*4+2]=me,u[$*4+3]=(X*G+pe*v+me*I)*B+a[$*4+3]}continue}const p=t.ang0!==void 0?t.ang0+(t.ang-t.ang0)*B:t.ang*B,q=Math.cos(p),U=Math.sin(p),d=1-q,[re,de,se]=t.A,[Ce,Re,ke]=t.P,N=[d*re*re+q,d*re*de-U*se,d*re*se+U*de,d*re*de+U*se,d*de*de+q,d*de*se-U*re,d*re*se-U*de,d*de*se+U*re,d*se*se+q],Le=[Ce-(N[0]*Ce+N[1]*Re+N[2]*ke),Re-(N[3]*Ce+N[4]*Re+N[5]*ke),ke-(N[6]*Ce+N[7]*Re+N[8]*ke)],r=t.par.M;for(let a=0;a<3;a++){const G=r[a*4],v=r[a*4+1],I=r[a*4+2];u[a*4]=G*N[0]+v*N[3]+I*N[6],u[a*4+1]=G*N[1]+v*N[4]+I*N[7],u[a*4+2]=G*N[2]+v*N[5]+I*N[8],u[a*4+3]=G*Le[0]+v*Le[1]+I*Le[2]+r[a*4+3]}}if(ce)for(const t of o){if(!t.par){t.weg=!1;continue}if(t.weg=t.par.weg||t.vor>0&&(t.clock==="t"?n:e)<t.t0-t.vor,t.weg)for(const u of[0,1,2,4,5,6,8,9,10])t.M[u]=0}}const Ke=E.length?Xe():null;let Ie=NaN,We=NaN,je=NaN;function He(e,n){const t=ye.vorschau;if(e===Ie&&n===We&&t===je)return!1;Ie=e,We=n,je=t,qe(e,n),Ve(ve,te,fe),Ve(le,J,_),Ve(ee,T,ne);for(let s=0;s<Me;s++){const p=S.get(s),q=o[te[s]];if(q===D&&!p)continue;const U=p?p.mv:q.mv;for(let d=0;d<3;d++)_e[s*3+d]=Ge[d]+(De[s*3+d]-Ge[d])*U;p||(Te[s]=1-U)}be.attributes.aCol.needsUpdate=!0,be.attributes.aG.needsUpdate=!0;for(let s=0;s<J.length;s++){const p=o[J[s]];ae[s*4+3]=ge[s*4+3]*(p===D?1:Oe(p))}const u=s=>{if(s._dn===void 0){let p=s;for(;p&&!p.dn;)p=p.par;s._dn=p?p.dn:null}return s._dn},b=s=>{const p=u(s);return Math.max(Oe(s),p&&e>=p.t0?1:0)},x=s=>{const p=u(s);if(!p)return 1;const q=clamp((e-p.t0)/p.d,0,1);return 1-q*q*(3-2*q)},B=s=>t>=1||!ye.ohneBogen?1:Math.max(t,Math.min(1,s/.3));g.forEach((s,p)=>{let q=s.a;if(s.kind==="c"){const U=b(s.ch);q*=ye.ohneBogen?(1-U)*B(U):1-.45*Oe(s.ch)}else if(s.kind==="f"){const U=b(s.ch);q*=ye.ohneBogen?(1-U)*B(U):1-Oe(s.ch)}else s.sk.fade&&(q*=s.sk.fade(e)),ye.ohneBogen&&(q*=x(s.sk.nd)*B(b(s.sk.nd)));C[p*8+3]=C[p*8+7]=q}),be.attributes.position.needsUpdate=!0,Fe.attributes.position.needsUpdate=!0,Fe.attributes.aCol.needsUpdate=!0,Pe.attributes.position.needsUpdate=!0,Pe.attributes.aCol.needsUpdate=!0;for(const s of Y)Ne(s.nd,Ue),s.obj.matrix.multiplyMatrices(Ue,s.R),s.obj.matrixWorld.copy(s.obj.matrix),s.obj.matrixWorldNeedsUpdate=!0;return!0}function $e(e){const n=new c.Box3,t=new c.Vector3;for(let u=0;u<te.length;u++){const b=o[te[u]];(e===void 0?b!==D:b.tag===e)&&n.expandByPoint(t.set(fe[u*3],fe[u*3+1],fe[u*3+2]))}return n}return{geoT:be,geoL:Fe,geoR:Pe,geoG:Ke,update:He,boxOf:$e,att:Y,nodeMat:Ne,parts:H,dbg:{holes:K,segs:g,nodes:o,polys:Z,posT:fe,nT:te}};function Xe(){const e={pos:[],col:[],aP:[],aO:[],edges:[]};for(const t of E)Ye(t,e);const n=new c.BufferGeometry;return n.setAttribute("position",new c.Float32BufferAttribute(e.pos,3)),n.setAttribute("aCol",new c.Float32BufferAttribute(e.col,4)),n.setAttribute("aP",new c.Float32BufferAttribute(e.aP,4)),n.setAttribute("aO",new c.Float32BufferAttribute(e.aO,3)),n.userData={edges:e.edges,strokes:e.pos.length/6},n}function Ye(e,n){qe(e.bAt!==void 0?e.bAt:1,1e9);const t=new Float32Array(le.length);Ve(le,J,t),qe(0,0);const u=r=>r.par?Math.max(r.clock==="t"?0:r.t0+r.d,u(r.par)):0,b=[];for(let r=0;r<J.length;r+=2){const a=o[J[r]];if(a===D||a.clock==="t"||!e.tags.includes(a.tag)||!(ge[r*4+3]>0)||e.filter&&!e.filter(a))continue;const G=new c.Vector3(t[r*3],t[r*3+1],t[r*3+2]),v=new c.Vector3(t[r*3+3],t[r*3+4],t[r*3+5]);G.distanceTo(v)<.03||b.push({A:G,B:v,f:u(a)})}const x=[];for(const r of b){const a=r.B.clone().sub(r.A).normalize(),G=Math.abs(a.x),v=Math.abs(a.y),I=Math.abs(a.z);(G>=v&&G>=I?a.x:v>=I?a.y:a.z)<0&&a.negate();let X=x.find(Ee=>Ee.d.dot(a)>.9995&&r.A.clone().sub(Ee.o).cross(Ee.d).length()<.004);X||(X={d:a,o:r.A.clone(),iv:[]},x.push(X));const pe=r.A.clone().sub(X.o).dot(X.d),me=r.B.clone().sub(X.o).dot(X.d);X.iv.push([Math.min(pe,me),Math.max(pe,me),r.f])}const B=[];for(const r of x){r.iv.sort((v,I)=>v[0]-I[0]);let a=null;const G=v=>{v[1]-v[0]>.05&&B.push({A:r.o.clone().addScaledVector(r.d,v[0]),B:r.o.clone().addScaledVector(r.d,v[1]),d:r.d,L:v[1]-v[0],f:v[2]})};for(const v of r.iv)a&&v[0]<=a[1]+.02?(a[1]=Math.max(a[1],v[1]),a[2]=Math.max(a[2],v[2])):(a&&G(a),a=v.slice());a&&G(a)}const s=r=>(r.A.x+r.B.x)/2+.15*(r.A.y+r.B.y)/2;B.sort((r,a)=>s(r)-s(a));const p=(r,a)=>{const G=Math.sin(r*12.9898+a*78.233)*43758.5453;return G-Math.floor(G)},{pos:q,col:U,aP:d,aO:re}=n,de=B.length,se=e.du||.03,Ce=e.col||xe,Re=e.a||.5,ke=new c.Vector3(0,1,0),N=new c.Vector3(1,0,0),Le=(r,a,G,v,I,$,X,pe,me)=>{q.push(r.x,r.y,r.z,a.x,a.y,a.z),re.push(-G.x*v,-G.y*v,-G.z*v,G.x*I,G.y*I,G.z*I),d.push($,X,0,me,$,X,1,me),U.push(...Ce,pe,...Ce,pe)};B.forEach((r,a)=>{const G=e.t0+(e.t1-e.t0-se*1.9)*(de>1?a/(de-1):0),v=new c.Vector3().crossVectors(r.d,Math.abs(r.d.y)<.9?ke:N).normalize(),I=new c.Vector3().crossVectors(r.d,v),$=Math.min(.26,.09+.07*r.L);Le(r.A,r.B,r.d,$*(.7+.6*p(a,1)),$*(.7+.6*p(a,2)),G,se,Re,r.f);const X=.036+.01*p(a,3);if(Le(r.A.clone().addScaledVector(v,X*.8).addScaledVector(I,X*.4),r.B.clone().addScaledVector(v,X*1.15).addScaledVector(I,X*.55),r.d,$*(.35+.3*p(a,4)),$*(.35+.3*p(a,5)),G+se*.45,se*.9,Re*.55,r.f),r.L>1.2){const pe=r.A.clone().addScaledVector(r.d,r.L*(.06+.06*p(a,6))).addScaledVector(v,-.028).addScaledVector(I,-.018),me=r.B.clone().addScaledVector(r.d,-r.L*(.08+.1*p(a,7))).addScaledVector(v,-.03).addScaledVector(I,-.02);Le(pe,me,r.d,0,0,G+se*.9,se,Re*.32,r.f)}}),n.edges.push(...B)}}};return ye}export function kit(o){const h={};return h.panel=(f,m,R,P,O,W,j=Q,K)=>{const F=R[0]-m[0],Z=R[1]-m[1],E=Math.hypot(F,Z),ie=F/E,ue=Z/E,ce=o.hinge(f,m,R,[m[0]+P[0],m[1]+P[1]],j,O,W,K);return ce.L=E,ce.dir=[ie,ue],ce.n=P,ce.uv=(Y,H)=>[m[0]+ie*Y+P[0]*H,m[1]+ue*Y+P[1]*H],ce},h.P=(f,m,R=Ge,P=.5,O=0)=>o.poly(f,m.map(W=>f.uv(W[0],W[1])),R,P,O),h.rect=(f,m,R,P,O,W,j,K)=>h.P(f,[[m,R],[P,R],[P,O],[m,O]],W,j,K),h.box=(f,m,R,P,O,W,j,K,F={})=>{const Z=F.col||Ge,E=P-O,ie=R-m,ue=K*.55,ce=K*.12,Y=F.hf||W,H=F.hb||W,Ae=F.walls||"fblr",he={own:F.own,over:F.over,fresh:!!(F.fresh||F.mvOwn)},D={W:ie,D:E,hf:Y,hb:H};if(Ae.includes("f")&&(D.fr=h.panel(f,[m,P],[R,P],[0,1],j,ue,Q,he),h.rect(D.fr,0,0,ie,Y,F.fcol||Z)),Ae.includes("b")&&(D.bk=h.panel(f,[m,O],[R,O],[0,-1],j,ue,Q,he),h.rect(D.bk,0,0,ie,H,Z)),Ae.includes("l")&&(D.lf=h.panel(f,[m,P],[m,O],[-1,0],j+ce,ue,Q,he),h.P(D.lf,[[0,0],[E,0],[E,H],[0,Y]],Z)),Ae.includes("r")&&(D.rt=h.panel(f,[R,P],[R,O],[1,0],j+ce,ue,Q,he),h.P(D.rt,[[0,0],[E,0],[E,H],[0,Y]],Z)),!F.open&&D.bk){const Be=Math.hypot(E,H-Y),ye=Q+Math.atan2(H-Y,E);D.top=h.panel(D.bk,D.bk.uv(0,H),D.bk.uv(ie,H),[0,-1],j+K*.5,K*.5,ye,he),h.rect(D.top,0,0,ie,Be,F.roof||Z),D.topL=Be}return D},h.slab=(f,m,R,P,O,W,j,K,F={})=>{const Z=F.walls||"flr",E=F.col||Ge,ie=P-O,ue=R-m,ce=W<.15,Y={own:F.own,over:F.over,nocut:ce,nofold:ce};Z.includes("f")&&h.rect(h.panel(f,[m,P],[R,P],[0,1],j,K,Q,Y),0,0,ue,W,E),Z.includes("b")&&h.rect(h.panel(f,[m,O],[R,O],[0,-1],j,K,Q,Y),0,0,ue,W,E),Z.includes("l")&&h.rect(h.panel(f,[m,P],[m,O],[-1,0],j,K,Q,Y),0,0,ie,W,E),Z.includes("r")&&h.rect(h.panel(f,[R,P],[R,O],[1,0],j,K,Q,Y),0,0,ie,W,E);const H=o.lift(f,W,j,K,{own:F.own,over:F.over!==void 0?F.over:.04});return o.poly(H,[[m,P],[R,P],[R,O],[m,O]],F.top||E,.5),H},h}
