'use strict';
/* 기본 도구 · 자료 읽기 · 그래픽 엔진 */
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,{sin,cos,hypot,min,max,floor,abs,atan2,sqrt}=Math;
let seed=1;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)],clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rr=(a,b)=>a+(b-a)*Math.random(),rp=a=>a[floor(Math.random()*a.length)];           // 재현이 필요 없는 난수
const hash2=(x,z)=>Math.imul(Math.round(x),73856093)^Math.imul(Math.round(z),19349663);
const hash=s=>{let h=7;for(const c of s)h=Math.imul(h,31)+c.codePointAt(0)|0;return h};
const turn=(a,b,k)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*min(1,k)},angD=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const area=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return a/2};
const RAD=120,N=320,H=N/2,ROAD=1,WALK=2,BLD=4,PROP=8,PARK=16;                             // 한 번에 짓는 반지름(m)
const jget=(u,ms=12000)=>fetch(u,{signal:AbortSignal.timeout?AbortSignal.timeout(ms):undefined}).then(r=>{if(!r.ok)throw Error(r.status);return r});

/* ── 자료 묶음 ── */
const A={};                                                                                // 불러온 자료
/* 묶음 파일(.bin): [머리말 길이][머리말][gzip]. 글자로 바꾸지 않아서 작고 빨리 풀림 */
let ldN=0,ldT=1;const VQ='?v=27010205',/* 그림·모델 묶음 번호: 내용이 바뀔 때만 달라짐 */AQ='?v=as27010205',grab=async u=>{ldT++;const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const b=await r.arrayBuffer();ldN++;self.onLd&&onLd();return b};
async function loadPack(n){const b=await grab('a/'+n+'.bin'+AQ),l=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)));j.buf=await new Response(new Blob([new Uint8Array(b,4+l)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();A[n]=j;return j}
async function loadEnemy(){await Promise.all([loadPack('enemy'),loadPack('heli'),loadPack('props'),loadImg('vfx5.webp'),loadImg('vfx8.webp'),loadImg('shutter.webp')])}
async function loadHero(){await loadPack('hero');A.heroP=A.hero}
async function loadVeh(){const j=JSON.parse(new TextDecoder().decode(await grab('a/veh.json'+AQ)));for(const k in j){const m=j[k];m.n=m.P.length/3;A['v_'+k]=m}}
const loadImg=n=>new Promise((y,e)=>{ldT++;const i=new Image;i.onload=()=>{ldN++;self.onLd&&onLd();y(A[n.split('.')[0]]=i)};i.onerror=()=>e(Error(n));i.src='a/'+n+AQ});

/* ── 렌더러 ── */
const GLOK=(()=>{try{const c=document.createElement('canvas').getContext('webgl2');if(!c)return false;const e=c.getExtension('WEBGL_lose_context');e&&e.loseContext();return true}catch(e){return false}})();
/* WebGL2가 없으면: 안내 + 다시 시도 + 메뉴 미리보기(3D 없이 화면만). 그리기 함수만 빈 것으로 바꿔 게임 자료는 그대로 씀 */
if(!GLOK){self.__noGL=true}
const noRen=()=>new Proxy({shadowMap:{},capabilities:{getMaxAnisotropy:()=>1,isWebGL2:false},info:{render:{}},domElement:$('gl')},{get:(o,k)=>k in o?o[k]:k==='getClearColor'?c=>c:k==='getClearAlpha'?()=>0:()=>{},set:(o,k,v)=>(o[k]=v,true)});
const ren=GLOK?new T.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance'}):noRen();
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=true;
T.ShaderChunk.normal_fragment_begin=T.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;','');
const scene=new T.Scene(),HAZE=new T.Color('#6d6fa8').convertSRGBToLinear();scene.background=HAZE;scene.fog=new T.Fog(HAZE.clone(),30,95);
const cam=new T.PerspectiveCamera(34,1,4,190);
const sun=new T.DirectionalLight('#ffd9c8',2.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-29,right:29,top:34,bottom:-25,near:5,far:110});sun.shadow.bias=-.0011;sun.shadow.normalBias=.03;
const hemi=new T.HemisphereLight('#9fb0ff','#5a4a78',.62),torch=new T.PointLight('#bff4ff',0,12,1.6),flash=new T.PointLight('#5ff5dc',0,9,1.5);scene.add(sun,sun.target,hemi,torch,flash);
const lin=c=>new T.Color(c).convertSRGBToLinear();
const LAYS=[2.6,1.6,.5,3,3,1.6,2.4,2.4,1.4,2.7,3,1.6];                                     // 재질별 무늬 한 칸 크기(m)
const U={det:{value:null},nor:{value:null},off:{value:new T.Vector2},ps:{value:new T.Vector3},cd:{value:new T.Vector2(0,1)},cut:{value:1},inn:{value:new T.Vector4(0,0,0,0)},snow:{value:0},wet:{value:0},bones:{value:null},time:{value:0},low:{value:0}};
function arrTex(img,srgb){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(S*S*4*12);for(let i=0;i<12;i++){x.drawImage(img,(i%4)*S,floor(i/4)*S,S,S,0,0,S,S);d.set(x.getImageData(0,0,S,S).data,i*S*S*4)}
  const t=new T.DataArrayTexture(d,S,S,12);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const LSC='float ls(int i){'+LAYS.map((v,i)=>`if(i==${i})return ${(1/v).toFixed(4)};`).join('')+'return .5;}';
/* 세계 공용 재질: 꼭짓점 색(rgb)+재질 번호(a). 세 방향에서 무늬를 입혀 UV가 필요 없음 */
// Project opaque foreground fragments back to street level along the viewing ray.
// Keep the curb and lower wall as collision cues. The street mesh is never clipped.
const LH_SIGHT = `
bool blocksLane(vec3 p, float b, float side, float base){
  if (uCut < .5 || p.y <= .27) return false;
  float closeSide=side/3.55;
  if (uIn.w<.5 && b>mix(.035,.89,smoothstep(.22,1.,closeSide)) && b<3.8 &&
      p.y>.27+smoothstep(.62,1.,closeSide)*12. && side<3.55) return true;
  if (p.y <= base) return false;
  float oldLimit = max(base,(b-1.)*1.05)+max(0.,side-3.2)*1.5;
  if (b>.9 && p.y>oldLimit) return true;
  if (b<.035 || side>6. || cameraPosition.y<=p.y) return false;
  vec2 lane=p.xz-uPS.xz+(p.xz-cameraPosition.xz)*(p.y-.15)/max(.1,cameraPosition.y-p.y);
  vec2 along=vec2(dot(lane,vec2(uCD.y,-uCD.x)),dot(lane,uCD)-.6)/vec2(4.85,6.35);
  float edge=smoothstep(.66,1.,dot(along,along));
  float sill=base;
  return p.y>sill+edge*16. && edge<1.;
}
`;
// Attached geometry is tested at the supporting facade, not its front edge.
function facadeShader(shader){
  shader.uniforms.uFlying={get value(){return typeof HV!=='undefined'&&HV?1:0}};
  shader.uniforms.uAspect={get value(){return cam.aspect}};
  shader.vertexShader='uniform float uFlying,uAspect;varying float vFade;attribute vec3 wallMount; varying vec3 vMount;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vMount=wallMount/128.; vFade=0.; if(uFlying>.5 && vMount.y<0.){vec4 a=projectionMatrix*viewMatrix*vec4(vMount.x,0.,vMount.z,1.);vec4 b=projectionMatrix*viewMatrix*vec4(vMount.x,-vMount.y,vMount.z,1.);if(a.w>0.&&b.w>0.){vec2 scale=vec2(uAspect,1.);vec2 p=a.xy/a.w*scale;vec2 d=b.xy/b.w*scale-p;float dist=length(p+d*clamp(-dot(p,d)/max(.000001,dot(d,d)),0.,1.));vFade=1.-smoothstep(.073,.19,dist);}}');
  shader.fragmentShader='varying float vFade;varying vec3 vMount;\n'+shader.fragmentShader
    .replace('vec2 d=vWp.xz-uPS.xz;', 'if(vFade>0. && fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))<vFade)discard;vec3 testP=vMount.y>0.0?vMount:vWp; vec2 d=testP.xz-uPS.xz; if(uCut>.5 && abs(vMount.y-2.64)<.005 && dot(d,d)<2.89)discard;')
    .replace('blocksLane(vWp,b,sd,','blocksLane(testP,b,sd,')
    .replace('vWp.y>2.66&&distance(vWp.xz,uIn.xy)','testP.y>2.66&&distance(testP.xz,uIn.xy)');
}
function worldMat(o={}){const m=new T.MeshLambertMaterial({side:o.side||T.FrontSide,transparent:!!o.tr,depthWrite:o.dw!==false,polygonOffset:!!o.po,polygonOffsetFactor:o.po||0,polygonOffsetUnits:o.po||0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uD:U.det,uN:U.nor,uOff:U.off,uPS:U.ps,uCD:U.cd,uCut:U.cut,uSnow:U.snow,uWet:U.wet,uIn:U.inn});
    s.vertexShader='attribute vec4 col;varying vec3 vStreetClip;varying vec4 vC;varying vec3 vT,vON,vWp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vC=col;vT=position;vON=normal;vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vWp=(modelMatrix*wq).xyz;vStreetClip=vec3(gl_Position.xy,gl_Position.w);`);
    s.fragmentShader=`precision highp sampler2DArray;uniform sampler2DArray uD,uN;uniform vec2 uOff,uCD;uniform vec3 uPS;uniform float uCut,uSnow,uWet;uniform vec4 uIn;varying vec4 vC;varying vec3 vT,vON,vWp;vec3 gN;float gSpec;float gGlow=0.;varying vec3 vStreetClip;${LSC}\n${LH_SIGHT}\n`+s.fragmentShader
     .replace('void main() {',`void main() {
      ${o.nocut?'':`{vec2 d=vWp.xz-uPS.xz;float b=-dot(d,uCD);float sd=abs(dot(d,vec2(uCD.y,-uCD.x)));float la=vC.a*255.;if(abs(la-202.)<.4){
        vec2 ndc=vStreetClip.xy/max(.001,vStreetClip.z);
        vec2 zone=(ndc+vec2(0.,uCut>.5?.10:0.))/vec2(1.25,.78);
        if(dot(zone,zone)<1.)discard;
      }
      if(blocksLane(vWp,b,sd,uIn.w>.5&&la>99.5&&la<112.5?1.72:.30))discard;if(uIn.w>.5&&vWp.y>2.66&&distance(vWp.xz,uIn.xy)<uIn.z)discard;}`}`)
     .replace('#include <map_fragment>',`
      int L=int(vC.a*255.+.5);if(L==202)L=102;bool ns=L>=100&&L<112;if(ns)L-=100;vec3 base=vC.rgb*vC.rgb;vec3 an=abs(vON);vec2 uv;int ax=an.y>max(an.x,an.z)?1:(an.x>an.z?0:2);vec3 tp=vT;${o.world?'tp.xz+=uOff;':''}
      uv=ax==1?tp.xz:(ax==0?vec2(tp.z,tp.y):tp.xy);gSpec=0.;vec3 tn=vec3(0.,0.,1.);
      if(L<12){float k=ls(L);vec3 q=vec3(uv*k,float(L));vec3 t=texture(uD,q).rgb;t*=t;base*=t*${o.ground?'1.9':'2.2'};tn=texture(uN,q).rgb*2.-1.;${o.ground?'tn.xy*=.6;':''}
        ${o.ground?`vec3 t2=texture(uD,vec3(uv*.19+.31,3.)).rgb;t2*=t2;base*=mix(vec3(1.),vec3(t2.g*2.38),.6);float mac=texture(uD,vec3(uv*.021,10.)).r;base*=.66+mac*mac*.86;`:''}
        if(L==5||L==8)gSpec=.25;}
      else if(L==210){gGlow=1.;tn=vec3(0.,0.,1.);}
      else{float st=texture(uD,vec3(uv*.35,3.)).g;base*=.72+st*.5;gSpec=.4;tn=texture(uN,vec3(uv*.4,3.)).rgb*2.-1.;tn.xy*=.25;}
      ${o.wall?`float gr=smoothstep(1.2,.0,vWp.y);base*=1.-gr*.22;float dr=texture(uD,vec3(uv.x*.6,uv.y*.07,10.)).r;base*=.80+dr*.30;`:''}
      gN=ax==1?vec3(tn.x,tn.z*sign(vON.y),tn.y):(ax==0?vec3(tn.z*sign(vON.x),tn.y,tn.x):vec3(tn.x,tn.y,tn.z*sign(vON.z)));
      gN=normalize(mix(vON,normalize(gN+vON*.0),.0)+ (ax==1?vec3(tn.x,0.,tn.y):(ax==0?vec3(0.,tn.y,tn.x):vec3(tn.x,tn.y,0.)))*.9);
      if(uSnow>0.&&!ns&&vON.y>.25){float sn=texture(uD,vec3((vWp.xz+uOff)*.09,10.)).r*.72+texture(uD,vec3((vWp.xz+uOff)*.31,3.)).r*.28;float w=smoothstep(.50,.66,sn+uSnow*.55-.33)*min(1.,uSnow*2.6)*smoothstep(.25,.6,vON.y);if(uSnow<.5)w*=L==0?.0:L==9?.75:1.;base=mix(base,vec3(.20,.235,.41),w*.9);}
      base*=1.-uWet*.38;gSpec=max(gSpec,uWet*(vON.y>.5?.9:.3));
      diffuseColor.rgb*=base;`)
     .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      ${o.inst?'':'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);'}`)
     .replace('#include <opaque_fragment>','#include <opaque_fragment>').replace('#include <output_fragment>',`
      if(gGlow>.5)outgoingLight=vC.rgb*vC.rgb*1.5;vec3 vv=normalize(vViewPosition);vec3 hd=normalize(vv+directionalLights[0].direction);float sp=pow(max(dot(normal,hd),0.),42.)*gSpec;outgoingLight+=directionalLights[0].color*sp*.11+vec3(.10,.12,.14)*gSpec*pow(1.-max(dot(normal,vv),0.),3.);
      #include <output_fragment>`);if(o.facade)facadeShader(s)};
  m.customProgramCacheKey=()=>'w'+JSON.stringify(o);return m}
let RT1,RT2,DPR=min(devicePixelRatio||1,1.6),VW=0,VH=0;
/* 후처리: 약한 위아래 흐림(적은 가리지 않게) + 색 보정 */
const qS=new T.Scene,qC=new T.OrthographicCamera(-1,1,1,-1,0,1),qM=new T.Mesh(new T.PlaneGeometry(2,2));qS.add(qM);
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',QB='float d=abs(v.y-.5);float k=smoothstep(.24,.54,d);vec3 c=vec3(0.);float s=0.;for(int i=-5;i<=5;i++){float x=float(i)/5.;float w=1.-.7*x*x;c+=min(texture2D(t,v+px*x*k).rgb,vec3(3.))*w;s+=w;}c/=s;';
const mB=new T.ShaderMaterial({uniforms:{t:{value:null},px:{value:new T.Vector2}},vertexShader:QV,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){${QB}gl_FragColor=vec4(c,1.);}`});
const mO=new T.ShaderMaterial({uniforms:{t:{value:null},px:{value:new T.Vector2},time:{value:0},gasEdge:{value:0},hurt:{value:0},sat:{value:1}},vertexShader:QV,depthTest:false,fragmentShader:`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float time,hurt,sat,gasEdge;vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){${QB}c=ac(c*.86);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14*sat);c=mix(c,c*c*(3.-2.*c),.40);c*=mix(vec3(.94,.96,1.10),vec3(1.03,.985,1.0),l);vec2 q=v-.5;float vg=dot(q,q);c*=1.-vg*.5;
float rim=smoothstep(.33,.51,max(abs(q.x),abs(q.y)));
c=mix(c,vec3(.62,.34,.90),rim*.34*gasEdge);
c=mix(c,clamp((c-.42)*1.09+.43,0.,1.),gasEdge*(1.-rim));c=mix(c,vec3(.55,.06,.34),clamp(vg*2.4,0.,1.)*hurt*.5);c+=(fract(sin(dot(v*917.+time,vec2(12.98,78.2)))*43758.5)-.5)*.03;gl_FragColor=vec4(c,1.);}`});
/* 그리는 방식: 0 기본(고급 색상) · 1 일반 색상 · 2 화면에 바로 그림. 기기가 못 하거나 검게 나오면 한 단계씩 내려감 */
const GLS=self.GLS={m:0,n:0,bk:0,ok:0,lost:0};if(GLOK){try{const g=ren.getContext();if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))GLS.m=1}catch(e){GLS.m=1}
 $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();GLS.lost=1;setTimeout(()=>GLS.lost&&glBad('화면이 잠시 끊겼어요','휴대폰이 바빠서 3D 화면이 꺼졌어요. 다시 열면 이어서 할 수 있어요.'),1200)});$('gl').addEventListener('webglcontextrestored',()=>{GLS.lost=0;GLS.ok=GLS.n=GLS.bk=0;if(GLS.md){GLS.md=0;closeM();if(G&&G.mode==='glbad')G.mode='play'}resize()})}
function glBad(h,p){if(GLS.md)return;GLS.md=1;if(typeof G!=='undefined'&&G&&G.mode==='play')G.mode='glbad';modal(`<h2>${h}</h2><p>${p}</p>`,[['다시 시도',()=>location.reload(),'or']])}
function glMode(m){GLS.m=m;GLS.n=GLS.bk=0;if(m===2){ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.5;ren.outputEncoding=T.sRGBEncoding}resize()}
/* 정말 그림이 나왔는지 몇 번만 확인: 화면 여러 곳이 모두 새까맣거나 한 가지 색뿐이면 실패로 봄 */
const glPx=new Uint8Array(256);function glCheck(){if(GLS.ok||GLS.lost)return;const n=++GLS.n;if(n%6!==4)return;const g=ren.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight;let m=0,lo=255;for(const u of[.15,.35,.5,.65,.85])for(const v of[.2,.4,.55,.7]){g.readPixels(w*u|0,h*v|0,8,8,g.RGBA,g.UNSIGNED_BYTE,glPx);for(let i=0;i<256;i+=4){const v=max(glPx[i],glPx[i+1],glPx[i+2]);m=max(m,v);lo=min(lo,v)}}
 if(m>12&&m-lo>26){if(++GLS.ok>=1)return}else if(++GLS.bk>=2){if(GLS.m<2)glMode(GLS.m+1);else{GLS.ok=1;glBad('3D 화면을 그리지 못했어요',self.NAT?'앱을 완전히 닫았다가 다시 열어 주세요.':'이 브라우저에서 화면이 검게 나와요. 다시 시도하거나, 크롬이나 사파리에서 링크를 직접 열어 주세요.')}}}
function resize(){VW=innerWidth;VH=innerHeight;ren.setPixelRatio(DPR);ren.setSize(VW,VH,false);const w=floor(VW*DPR),h=floor(VH*DPR);RT1&&RT1.dispose();RT2&&RT2.dispose();RT1=new T.WebGLRenderTarget(w,h,{type:GLS.m?T.UnsignedByteType:T.HalfFloatType,samples:GLS.m?0:DPR>1.2?2:4});RT2=new T.WebGLRenderTarget(w,h,{type:GLS.m?T.UnsignedByteType:T.HalfFloatType,depthBuffer:false});cam.aspect=VW/VH;cam.updateProjectionMatrix();mB.uniforms.px.value.set(.0075*h/w,0);mO.uniforms.px.value.set(0,.0075)}
let shF=0;function draw(t){mO.uniforms.time.value=t%10;/* 무리가 많을 때 그림자는 두 번에 한 번만 다시 그림 */const mny=typeof ac!=='undefined'&&G&&ac.length>45;ren.shadowMap.autoUpdate=!mny||(shF^=1)===1;if(GLS.m===2){ren.setRenderTarget(null);ren.render(scene,cam);ren.shadowMap.autoUpdate=true;glCheck();return}ren.setRenderTarget(RT1);ren.render(scene,cam);const a=true;ren.shadowMap.autoUpdate=false;mB.uniforms.t.value=RT1.texture;qM.material=mB;ren.setRenderTarget(RT2);ren.render(qS,qC);mO.uniforms.t.value=RT2.texture;qM.material=mO;ren.setRenderTarget(null);ren.render(qS,qC);ren.shadowMap.autoUpdate=a;glCheck()}

/* ── 꼭짓점 모으기 ── */
class Geo{constructor(n=2048){this.n=0;this.cap=n;this.P=new Float32Array(n*3);this.N=new Int8Array(n*4);this.C=new Uint8Array(n*4);this.I=[]}
  need(k){if(this.n+k<=this.cap)return;while(this.cap<this.n+k)this.cap*=2;const g=(C,o,s)=>{const a=new C(this.cap*s);a.set(o);return a};this.P=g(Float32Array,this.P,3);this.N=g(Int8Array,this.N,4);this.C=g(Uint8Array,this.C,4)}
  v(x,y,z,a,b,c,r,g,bl,l){const i=this.n++,p=i*3,q=i*4;this.P[p]=x;this.P[p+1]=y;this.P[p+2]=z;this.N[q]=a*127;this.N[q+1]=b*127;this.N[q+2]=c*127;this.C[q]=r;this.C[q+1]=g;this.C[q+2]=bl;this.C[q+3]=l;return i}
  quad(a,b,c,d,n,k,l){this.need(4);const i=this.n;for(const q of[a,b,c,d])this.v(q[0],q[1],q[2],n[0],n[1],n[2],k[0],k[1],k[2],l);this.I.push(i,i+1,i+2,i,i+2,i+3)}
  // 상자: 가운데 c, 반크기 h, 방향 f(앞,xz)
  box(cx,cy,cz,hx,hy,hz,yaw,k,l,bot){const s=sin(yaw),c=cos(yaw),X=[c,-s],Z=[s,c],P=(i,j,q)=>[cx+X[0]*i*hx+Z[0]*q*hz,cy+j*hy,cz+X[1]*i*hx+Z[1]*q*hz];
    this.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),[0,1,0],k,l);this.quad(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),[Z[0],0,Z[1]],k,l);this.quad(P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1),[-Z[0],0,-Z[1]],k,l);this.quad(P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1),[X[0],0,X[1]],k,l);this.quad(P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1),[-X[0],0,-X[1]],k,l);if(bot)this.quad(P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1),[0,-1,0],k,l)}
  // 패키지 모델 붙이기
  add(m,x,y,z,yaw,sx,sy,sz,tint){this.need(m.n);const s=sin(yaw),c=cos(yaw),b=this.n,P=m.P,Q=m.N,K=m.C;let p=b*3,q=b*4;for(let i=0,a=0,e=0;i<m.n;i++,a+=3,e+=4,p+=3,q+=4){const X=P[a]*sx,Z=P[a+2]*sz;this.P[p]=x+c*X+s*Z;this.P[p+1]=y+P[a+1]*sy;this.P[p+2]=z-s*X+c*Z;const u=Q[e],w=Q[e+2];this.N[q]=c*u+s*w;this.N[q+1]=Q[e+1];this.N[q+2]=-s*u+c*w;if(tint){this.C[q]=min(255,K[e]*tint[0]);this.C[q+1]=min(255,K[e+1]*tint[1]);this.C[q+2]=min(255,K[e+2]*tint[2])}else{this.C[q]=K[e];this.C[q+1]=K[e+1];this.C[q+2]=K[e+2]}this.C[q+3]=K[e+3]}
    this.n+=m.n;const I=m.I;for(let i=0;i<I.length;i++)this.I.push(b+I[i])}
  geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(this.P.slice(0,this.n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.N.slice(0,this.n*4),4,true));g.setAttribute('col',new T.BufferAttribute(this.C.slice(0,this.n*4),4,true));g.setIndex(new T.BufferAttribute(this.n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();return g}}
const kc=(c,m=1)=>{const q=new T.Color(c);return[q.r,q.g,q.b].map(v=>clamp(sqrt((v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*m)*255,0,255)|0)}; // 색 → 저장값(√선형)
/* 총: 흰 몸통에 빛나는 에너지 관을 단 새 모양. 길이는 원래 자료에 맞춤 */
function gunModel(n,bb){const g=new Geo(512),c=n[4]==='P'?'P':/SMG/.test(n)?'M':/Shot/.test(n)?'S':'R',z0=bb[0][2],z1=bb[1][2],L=z1-z0,Z=u=>z0+L*u,M=kc('#eef1f8'),D=kc('#39426b'),A1=kc(/Scrap|Rust/.test(n)?'#c79f84':/Field|Guard/.test(n)?'#3aa6a0':/Scout|Marks/.test(n)?'#8d7be0':/Heavy/.test(n)?'#ff7f66':'#5b86c4'),G1=kc({P:'#5ff5dc',M:'#ffc857',S:'#ff8ac2',R:'#8fd8ff'}[c]),b=(u0,u1,y0,y1,w,k,l=200)=>g.box(0,(y0+y1)/2,(Z(u0)+Z(u1))/2,w,(y1-y0)/2,L*(u1-u0)/2,0,k,l,1),
  /* 여덟 모 관 */tube=(u0,u1,y,r,k,l=200)=>{for(let i=0;i<8;i++){const a=i/8*2*PI,e=(i+1)/8*2*PI,A=[cos(a)*r,y+sin(a)*r],B=[cos(e)*r,y+sin(e)*r],q=a+PI/8;g.quad([B[0],B[1],Z(u0)],[A[0],A[1],Z(u0)],[A[0],A[1],Z(u1)],[B[0],B[1],Z(u1)],[cos(q),sin(q),0],k,l);g.quad([0,y,Z(u1)],[A[0],A[1],Z(u1)],[B[0],B[1],Z(u1)],[0,y,Z(u1)],[0,0,1],k,l)}};
  if(c==='P'){b(.0,.72,.088,.142,.019,M);b(.06,.36,-.035,.09,.015,D);b(.40,.60,.052,.088,.006,A1);tube(.66,.96,.116,.017,A1);tube(.96,1,.116,.020,G1,210);b(.14,.58,.142,.150,.007,G1,210);if(/Heavy/.test(n)){b(.5,.9,.06,.09,.014,D)}if(/Scout/.test(n))b(.2,.5,.152,.172,.010,D)}
  else{const y=.112;b(.26,.66,.058,.148,.024,M);b(.0,.22,.05,.128,.018,M);b(.0,.035,.02,.138,.021,A1);b(.2,.30,.088,.118,.012,D);b(.33,.41,-.03,.06,.014,D);b(.40,.50,.045,.058,.006,D);
   if(c==='S'){tube(.62,.97,.126,.020,A1);tube(.62,.97,.084,.020,A1);tube(.97,1,.126,.023,G1,210);tube(.97,1,.084,.023,G1,210);b(.68,.84,.060,.148,.030,D)}
   else if(c==='M'){tube(.64,.95,.110,.022,A1);tube(.95,1,.110,.026,G1,210);b(.52,.62,-.075,.058,.014,A1);b(.535,.605,-.06,.03,.0155,G1,210)}
   else{tube(.64,.97,.112,.016,D);for(const u of[.70,.79,.88])tube(u,u+.035,.112,.027,G1,210);tube(.97,1,.112,.022,A1);b(.52,.62,-.065,.058,.013,A1)}
   b(.30,.62,.150,.158,.008,G1,210);if(/Scout|Marks|Heavy|Guard/.test(n)){b(.36,.56,.172,.205,.014,D);b(.555,.568,.174,.203,.012,G1,210);b(.43,.48,.155,.175,.008,D)}if(/Heavy/.test(n))b(.5,.62,-.02,.058,.034,A1)}
  const m={n:g.n,P:g.P.slice(0,g.n*3),N:g.N.slice(0,g.n*4),C:g.C.slice(0,g.n*4),I:new Uint16Array(g.I),bb,name:n};m.size=[.04,.24,L];return m}
/* 패키지 모델 꺼내기 */
const MC={};function model(n){if(MC[n])return MC[n];const w=A.world,m=w.meta[n];if(!m)return null;if(/^WPN_(P|SM|Sh|R)/.test(n))return MC[n]=gunModel(n,m.bb);const p=new Int16Array(w.buf,m.p,m.n*3),q=new Int8Array(w.buf,m.N,m.n*4),f=new Uint16Array(w.buf,m.f,m.t*3),o={n:m.n,P:new Float32Array(m.n*3),N:new Int8Array(m.n*4),C:new Uint8Array(m.n*4),I:f,bb:m.bb,name:n},s=m.s/32000;
  for(let i=0;i<m.n;i++){for(let k=0;k<3;k++){o.P[i*3+k]=p[i*3+k]*s;o.N[i*4+k]=q[i*4+k]}const a=w.pal[q[i*4+3]],l=/Leaf|Grass|Olive/.test(a[0]);for(let k=0;k<3;k++)o.C[i*4+k]=min(255,sqrt(a[1][k]*(l?.8:.95))*255);o.C[i*4+3]=a[2]<0?200:a[2]}
  o.size=[m.bb[1][0]-m.bb[0][0],m.bb[1][1]-m.bb[0][1],m.bb[1][2]-m.bb[0][2]];return MC[n]=o}
const listOf=re=>Object.keys(A.world.meta).filter(k=>re.test(k));
function modelGeo(n){const g=new Geo(64);g.add(model(n),0,0,0,0,1,1,1);return g.geo()}
