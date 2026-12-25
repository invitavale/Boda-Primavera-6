{
/* =========================================================
   Flores en tinta: entrada animada.
   Las flores se dibujan solas, se pintan de acuarela y el
   papel se abre en una mancha de agua hasta ver la portada.
   Para otra invitación: nombres, fecha, colores y tipo de flor.
   ========================================================= */
const CONFIG={
  nombres:'Fulano & Fulana', fecha:'14 · 11 · 2027',
  papel:'#FAF4E7', linea:'#64371A',
  petalo:['#F08A10','#FFC81E','#FFE04A'],   // base, medio, punta
  centro:['#4A2409','#8A4A17'], hoja:['#7FA35A','#4F7A3B'],
  mancha:'#F2BE4E'
};
const $=i=>document.getElementById(i),esc=$('introVideo'),cv=$('tintaLienzo'),avisa=n=>esc.dispatchEvent(new CustomEvent(n));
const gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});
const NF=8;
const RUI=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*rui(p);p=mat2(.8,.6,-.6,.8)*p*2.07+3.1;a*=.5;}return s;}
`;
const V=`#version 300 es
layout(location=0) in vec2 q;out vec2 u;void main(){u=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0,1);}`;
// ruidos del papel y del agua, se calculan una sola vez
const FN=`#version 300 es
precision highp float;in vec2 u;out vec4 O;uniform float uAsp;`+RUI+`
void main(){vec2 p=u*vec2(uAsp,1.);vec2 w=vec2(fbm(p*3.+4.),fbm(p*3.+17.))-.5;
  float mancha=fbm(p*4.2+w*1.1+30.),fino=fbm(p*17.+w*2.+8.),pig=fbm(p*11.+w*3.+50.),gra=fbm(p*vec2(150.,150.))*.6+fbm(p*46.+3.)*.4;O=vec4(mancha,fino,pig,gra);}`;
const F=`#version 300 es
precision highp float;in vec2 u;out vec4 O;uniform sampler2D uL,uT,uC,uN;uniform vec2 uPx;uniform float uAsp,uD,uP,uS,uS2,uTi,uU,uIn;uniform vec3 uPa,uLi,uMa;uniform vec4 uF[${NF}];uniform vec2 uCe;
`+RUI+`
void main(){vec2 q=u*vec2(uAsp,1.);vec4 n=texture(uN,u);
  // vaivén suave de las ramas, sujetas en su esquina
  vec2 e1=q-vec2(0,1),e2=q-vec2(uAsp,0);float d1=length(e1),d2=length(e2);float m=smoothstep(.10,.42,min(d1,d2))*smoothstep(.62,.40,min(d1,d2));
  vec2 b=vec2(sin(uTi*.9+q.y*4.+d1*3.),cos(uTi*.75+q.x*5.))*.0022*m;vec2 v=u+b/vec2(uAsp,1.);
  // papel
  vec3 pa=uPa*(.965+.075*n.a+.030*(n.r-.5));pa*=1.02-.085*smoothstep(.35,1.05,length((u-vec2(.40,.36))*vec2(.9,1.)));
  // cuánto ha corrido la pintura desde el corazón de cada flor
  float a=0.,ce=9.;if(uP>0.)for(int i=0;i<${NF};i++){vec4 f=uF[i];if(f.z<=0.)continue;float d=length(q-f.xy)/f.z;ce=min(ce,d);float k=uP-f.w;a=max(a,smoothstep(0.,.42,k*3.4-d+(n.g-.5)*1.5+(n.r-.5)*.8));}
  vec2 de=(vec2(n.g,n.b)-.5)*uPx*uU*13.;vec4 c=texture(uC,v+de);vec4 cb=textureLod(uC,v+de,3.2);float sil=texture(uC,v).a;
  vec3 col=pa;
  if(a>0.){vec3 pg=c.rgb/max(c.a,.01);float bor=clamp(c.a-cb.a,0.,1.);float den=clamp(.62+(n.b-.5)*1.25+(n.a-.5)*.35+bor*.7,.18,1.);den*=c.a*a;float fr=a*(1.-a)*4.;
    col*=mix(vec3(1.),pg,clamp(den+fr*.20*c.a,0.,1.));
    // gotitas salpicadas
    vec2 g=q/uU/uPx.y/21.;vec2 id=floor(g);float h=h21(id+3.7);if(h>.80){vec2 o=.25+.5*vec2(h21(id+9.1),h21(id+5.3));float r=.03+.17*pow(h21(id+1.7),3.);float t=smoothstep(r,r*.72,length(fract(g)-o)+(n.g-.5)*.05);float ce2=smoothstep(2.6,1.25,ce)*step(h21(id+2.2),smoothstep(2.6,1.1,ce));col*=mix(vec3(1.),mix(uMa,vec3(1.,.84,.30),h21(id+8.)),t*ce2*a*.75*(1.-sil));}
  }
  // tinta
  float l=texture(uL,v).r,t=texture(uT,v).r;float ap=smoothstep(0.,.012,uD-t);float ti=l*ap*(.80+.34*n.b);float mo=smoothstep(.05,.0,uD-t)*ap;
  col=mix(col,uLi*(1.-.25*mo),clamp(ti*(.93+.3*mo),0.,1.));
  // mancha de agua que abre el papel
  float al=1.;vec3 ex=vec3(0);float ea=0.;
  if(uS>0.){vec2 r=q-uCe;float s=length(r*vec2(1.12,.80));s=min(s,length(r-vec2(-.17,.20))+.10);s=min(s,length(r-vec2(.16,-.19))+.13);s=min(s,length(r-vec2(.12,.29))+.17);
    s+=(n.r-.5)*.25+(n.g-.5)*.050;float i=uS-s,j=uS2-s;
    float p1=1.-smoothstep(0.,.010,i),p2=sil*(1.-smoothstep(0.,.05,j));
    col*=mix(vec3(1.),uMa,(exp(-max(-i,0.)/.010)*.50+exp(-max(-i,0.)/.055)*.20)*step(i,.01)*(1.-sil));
    vec3 flo=col;al=max(p1,p2);
    float w=(exp(-max(i,0.)/.012)*.72+exp(-max(i,0.)/.055)*.30+exp(-max(i,0.)/.18)*.10)*(.7+.6*n.b);w=clamp(w,0.,1.)*(1.-smoothstep(.75,1.15,uS));
    ex=mix(uMa,vec3(1.,.95,.80),smoothstep(0.,.07,i))*w;ea=w*.92;}
  O=vec4(col*uIn*al+ex*(1.-al),al+ea*(1.-al));}`;
const sat=x=>Math.min(1,Math.max(0,x)),mz=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),mez=(a,b,t)=>{a=rgb(a);b=rgb(b);return a.map((v,i)=>v+(b[i]-v)*t)},css=(c,k=1)=>`rgb(${c.map(v=>Math.round(Math.min(1,v*k)*255)).join()})`;
if(!gl){
  esc.classList.add('sin-webgl','listo');window.tinta={};const n=document.createElement('div');n.className='tinta-respaldo';n.textContent=CONFIG.nombres;esc.append(n);
  esc.addEventListener('click',()=>{esc.classList.add('abierto','ido');avisa('tinta:abre');avisa('tinta:portada');setTimeout(()=>avisa('tinta:fin'),1300)},{once:true});
}else{
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)}};
const PN=prog(V,FN),P=prog(V,F);const vQ=gl.createVertexArray();gl.bindVertexArray(vQ);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const tex=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);return t};
const tL=tex(0),tT=tex(1),tC=tex(2),tN=tex(3),fb=gl.createFramebuffer();
let asp,dpr,cal=1,armado='',U=1,flores=[],w=0,h=0;

/* ---------- dibujo de las flores (una vez) ---------- */
function azar(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dibujar(){const D=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3.2e6/(w*h))),lz=()=>{const c=document.createElement('canvas');c.width=Math.round(w*D);c.height=Math.round(h*D);const g=c.getContext('2d');g.setTransform(D,0,0,D,0,0);g.lineCap=g.lineJoin='round';return g};
  const L=lz(),T=lz(),C=lz();L.fillStyle='#000';L.fillRect(0,0,w,h);T.fillStyle='#fff';T.fillRect(0,0,w,h);U=Math.min(w/390,h/830);
  const via=(g,P)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
  const gris=t=>{const v=Math.round(sat(t)*250);return`rgb(${v},${v},${v})`};
  const trazo=(P,a,t0,t1,k=1)=>{L.strokeStyle=css([k,k,k]);L.lineWidth=a*U;via(L,P);L.stroke();const n=Math.max(1,Math.min(14,P.length>>2));T.lineWidth=a*U+1.6;T.lineCap='butt';for(let i=0;i<n;i++){const s=Math.floor(i*(P.length-1)/n),e=Math.min(P.length-1,Math.ceil((i+1)*(P.length-1)/n)+1);T.strokeStyle=gris(mix(t0,t1,i/n));via(T,P.slice(s,e+1));T.stroke()}};
  const tapa=(P,c)=>{L.fillStyle='#000';via(L,P);L.fill();C.fillStyle=c;via(C,P);C.fill()};
  const rot=(x,y,a,ox,oy,in_=1)=>[ox+x*Math.cos(a)-y*Math.sin(a),oy+(x*Math.sin(a)+y*Math.cos(a))*in_];
  function tallo(p0,p1,cu,nh,s,t0,t1,r){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],P=[];for(let i=0;i<60;i++){const t=i/59,k=cu*Math.sin(t*Math.PI);P.push([p0[0]+dx*t-dy*k,p0[1]+dy*t+dx*k])}trazo(P,1.7,t0,t1);
    C.strokeStyle=css(rgb(CONFIG.hoja[1]));C.lineWidth=3*U;via(C,P);C.stroke();
    for(let i=0;i<nh;i++){const k=9+Math.floor(44*i/nh),b=P[k],a=Math.atan2(P[k+2][1]-P[k-2][1],P[k+2][0]-P[k-2][0])+(i%2?1:-1)*.78,l=35*U*(1-.35*i/nh)*(.88+r()*.24),O=[],tt=mix(t0,t1,k/60);
      for(let j=0;j<=16;j++){const q=j/16;O.push(rot(q*l,Math.sin(Math.pow(q,.8)*Math.PI)*l*.25,a,...b))}for(let j=16;j>=0;j--){const q=j/16;O.push(rot(q*l,-Math.sin(Math.pow(q,.8)*Math.PI)*l*.25,a,...b))}
      tapa(O,css(mez(CONFIG.hoja[0],CONFIG.hoja[1],r()*.9)));trazo(O,1.35,tt,tt+.10);trazo([0,.3,.6,.9].map(q=>rot(q*l,0,a,...b)),.75,tt+.08,tt+.12,.75)}}
  function girasol(cx,cy,R,t0,t1,r){const g0=r()*6,inc=.94,du=t1-t0;const gr=C.createRadialGradient(cx,cy,R*.34,cx,cy,R);
    let n=0;for(const[an,k,f,aw]of[[R,17,0,.155],[R*.89,16,.5,.17]])for(let i=0;i<k;i++,n++){const t=g0+(i+f)*2*Math.PI/k+(r()-.5)*.10,l=an*(.95+r()*.10),wi=an*aw*(.92+r()*.16),b0=R*.30,cu=(r()-.5)*.13*R,A=[],B=[];
      for(let j=0;j<=20;j++){const q=j/20,pr=Math.pow(Math.max(0,Math.sin(Math.pow(q*.90+.10,.92)*Math.PI)),.80)*wi,x=b0+q*(l-b0),y=cu*q*q;A.push(rot(x,y+pr,t,cx,cy,inc));B.unshift(rot(x,y-pr,t,cx,cy,inc))}
      const O=A.concat(B),lu=(n<17?.90:1)*(.93+r()*.12),gg=C.createRadialGradient(cx,cy,R*.34,cx,cy,l);gg.addColorStop(0,css(rgb(CONFIG.petalo[0]),lu));gg.addColorStop(.38,css(rgb(CONFIG.petalo[1]),lu));gg.addColorStop(1,css(rgb(CONFIG.petalo[2]),lu));
      tapa(O,gg);C.strokeStyle=css(rgb(CONFIG.petalo[0]));C.globalAlpha=.45;C.lineWidth=1.6*U;via(C,O);C.stroke();C.globalAlpha=1;
      const a=t0+du*(.30+.60*(n/33));trazo(O,1.3,a,a+du*.11);for(const e of[-.38,0,.38]){const m=.5+.28*r(),Q=[];for(let j=0;j<=8;j++){const s=mix(.10,m,j/8);Q.push(rot(b0+s*(l-b0),cu*s*s+e*wi*Math.pow(Math.max(0,Math.sin(Math.pow(s,.92)*Math.PI)),.8),t,cx,cy,inc))}trazo(Q,.62,a+du*.06,a+du*.13,.62)}}
    const O=[];for(let j=0;j<=60;j++){const a=j/60*2*Math.PI,q=R*.37*(1+.03*Math.sin(a*19));O.push([cx+q*Math.cos(a),cy+q*Math.sin(a)*inc])}const gd=C.createRadialGradient(cx,cy,0,cx,cy,R*.37);gd.addColorStop(0,css(rgb(CONFIG.centro[0])));gd.addColorStop(.45,css(rgb(CONFIG.centro[1])));gd.addColorStop(.75,css(rgb(CONFIG.centro[0]),1.1));gd.addColorStop(1,css(rgb(CONFIG.centro[1])));tapa(O,gd);trazo(O,1.4,t0,t0+du*.12);
    const N=Math.round(R/U*1.7);for(let i=N-1;i>=0;i--){const q=R*.345*Math.sqrt((i+.5)/N),a=i*2.39996,e=R*(.0085+.0095*q/(R*.345)),x=cx+q*Math.cos(a),y=cy+q*Math.sin(a)*inc,Q=[];for(let j=0;j<=8;j++)Q.push([x+e*Math.cos(j*.785),y+e*Math.sin(j*.785)]);const t=t0+du*(.04+.34*Math.sqrt(i/N));trazo(Q,.8,t,t+.006,.85)}
    flores.push([cx/h,cy/h,R/h])}
  flores=[];const r=azar(7);
  const b=[[92,h/U-179,95,.10,.50],[30,h/U-296,60,.36,.68],[215,h/U-84,70,.30,.64]],a=[[w/U-85,165,95,.42,.84],[w/U-22,297,60,.66,1],[w/U-205,76,67,.60,.95]];
  for(const[G,p0,t]of[[b,[-6,h+8],.06],[a,[w+6,-8],.36]]){G.forEach((f,i)=>tallo(p0,[f[0]*U,f[1]*U],(i?-.09:.12),7,i,t+i*.05,t+.24+i*.05,r));for(const i of[1,2,0]){const f=G[i];girasol(f[0]*U,f[1]*U,f[2]*U,f[3],f[4],r)}}
  // nombres: se escriben de izquierda a derecha
  const y=h*.505;let z=54*U*(w>700?1.25:1);L.textAlign='center';L.textBaseline='alphabetic';L.font=`400 ${z}px "Great Vibes",cursive`;z*=Math.min(1,w*.88/L.measureText(CONFIG.nombres).width);L.font=`400 ${z}px "Great Vibes",cursive`;const m=L.measureText(CONFIG.nombres).width/2+z*.3,gx=T.createLinearGradient(w/2-m,0,w/2+m,0);gx.addColorStop(0,gris(.0));gx.addColorStop(1,gris(.30));T.fillStyle=gx;T.fillRect(w/2-m,y-z*1.0,2*m,z*1.55);L.fillStyle='#fff';L.fillText(CONFIG.nombres,w/2,y);
  const zf=z*.34;L.font=`500 ${zf}px Cinzel,"Times New Roman",serif`;try{L.letterSpacing=zf*.14+'px'}catch(e){}T.fillStyle=gris(.33);T.fillRect(w/2-m*.6,y+z*.55,m*1.2,zf*1.6);L.fillText(CONFIG.fecha,w/2,y+z*.80+zf*.3);
  [[0,tL,L],[1,tT,T],[2,tC,C]].forEach(([u,t,g])=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,u===2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);if(u===2){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}});gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
function medir(){w=esc.clientWidth;h=esc.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2.4e6/(w*h)))*cal;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);asp=w/h;const n=w+'x'+h;if(n===armado)return;armado=n;dibujar();
  const W=Math.round(w*Math.min(2,devicePixelRatio||1)),H=Math.round(h*Math.min(2,devicePixelRatio||1));gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tN);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tN,0);gl.viewport(0,0,W,H);gl.useProgram(PN.p);gl.uniform1f(PN.u('uAsp'),asp);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

/* ---------- línea de tiempo ---------- */
let T=0,t0=-1,Dp=0,portada=false;const FINZ=5.0,DUR=5.2;
function avanza(dt){T+=dt;const n=t0<0?-1:T-t0;if(T>.35)Dp=Math.min(1.06,Dp+dt/DUR*(n<0?1:1+9*mz(0,.4,n)));if(T>1.9)esc.classList.add('listo');if(n>1.95&&!portada){portada=true;avisa('tinta:portada')}}
function pintar(){const n=t0<0?-1:T-t0;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P.p);const f=(k,v)=>gl.uniform1f(P.u(k),v);['uL','uT','uC','uN'].forEach((k,i)=>gl.uniform1i(P.u(k),i));
  f('uAsp',asp);f('uD',Dp);f('uTi',T);f('uU',U);f('uIn',1);gl.uniform2f(P.u('uPx'),1/w,1/h);gl.uniform3fv(P.u('uPa'),rgb(CONFIG.papel));gl.uniform3fv(P.u('uLi'),rgb(CONFIG.linea));gl.uniform3fv(P.u('uMa'),rgb(CONFIG.mancha));gl.uniform2f(P.u('uCe'),asp*.5,.38);
  f('uP',n<0?0:n*.80);const fin=.36+Math.hypot(asp*.5*1.12,.62*.80),k=sat((n-1.75)/2.3),s=k<=0?0:.02+(fin+.02)*(.55*k+.45*k*k*k),k2=sat((n-2.75)/2.0);f('uS',s);f('uS2',.02+(fin+.10)*k2*(.35+.65*k2)-(k2?0:9));
  const A=new Float32Array(NF*4);flores.slice(0,NF).forEach((q,i)=>A.set([q[0],q[1],q[2],.05*[1,2,0,3,4,1][i%6]],i*4));gl.uniform4fv(P.u('uF[0]'),A);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
let ant=0,len=0,cu=0;const prueba=location.hash==='#prueba';
function cuadro(k){if(prueba)return;const dt=Math.min(.05,(k-ant)/1000||.016);ant=k;avanza(dt);pintar();len+=dt;if(++cu===30){if(len/cu>.024&&cal>.55){cal*=.8;medir();pintar()}len=cu=0}
  if(t0>=0&&T-t0>FINZ){avisa('tinta:fin');return}requestAnimationFrame(cuadro)}
function abrir(){if(T<.5||t0>=0)return;t0=T;esc.classList.add('abierto');avisa('tinta:abre')}
function reinicio(){T=0;t0=-1;Dp=0;portada=false;esc.classList.remove('abierto','ido','listo')}
Promise.race([Promise.all([document.fonts.load('400 80px "Great Vibes"',CONFIG.nombres),document.fonts.load('500 40px Cinzel',CONFIG.fecha)]),new Promise(r=>setTimeout(r,3000))]).catch(()=>{}).then(()=>{medir();esc.addEventListener('click',abrir);addEventListener('resize',medir);
  cv.addEventListener('webglcontextlost',()=>{if(!cv.isConnected)return;avisa('tinta:portada');avisa('tinta:fin')});
  esc.classList.add('con-tela');window.tinta={avanza,pintar,abrir,reinicio,arranca:()=>requestAnimationFrame(cuadro)};requestAnimationFrame(cuadro)});
}
}
