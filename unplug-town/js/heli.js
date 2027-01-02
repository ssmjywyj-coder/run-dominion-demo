'use strict';
/* 수송 드론: 길에 놓인 것을 타면 1인칭으로 난사. 연료가 떨어지면 저절로 내려앉음.
   겉모습·1인칭·HUD는 v4 디자인 묶음 */
const HF=20;let HM=null,HR=null,fdr=null,HS=null;

/* v4 수송 드론: 상자·원통으로 만든 모델(a/heli.bin, a/bot.webp) */
// Feather the rotor only along the camera ray through the survivor.
function rotorSightMaterial(base){
  const m=base.clone(),focus=new T.Vector3();
  m.transparent=true;
  m.depthWrite=false;
  m.customProgramCacheKey=()=>'rotor-sight-1';
  m.onBeforeCompile=shader=>{
    shader.uniforms.uSurvivor={get value(){
      return P&&G&&!HV?focus.set(P.x,P.y+.92,P.z):focus.set(0,-1000,0);
    }};
    shader.fragmentShader='uniform vec3 uSurvivor;\n'+shader.fragmentShader.replace('#include <output_fragment>',`
      vec3 target=(viewMatrix*vec4(uSurvivor,1.)).xyz;
      if(target.z<-.1 && vViewPosition.z>.01 && vViewPosition.z < -target.z){
        vec2 offset=-vViewPosition.xy*(-target.z/vViewPosition.z)-target.xy;
        float gap=length(vec2(offset.x,max(0.,abs(offset.y)-.58)));
        diffuseColor.a*=mix(.025,1.,smoothstep(.42,1.38,gap));
      }
      #include <output_fragment>
    `);
  };
  return m;
}
const HSC=.86;function heliModel(){if(HM)return HM;const t=new T.Texture(A.bot);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;const M=new T.MeshStandardMaterial({map:t,roughness:.5,metalness:.08,side:T.DoubleSide,emissive:new T.Color(1,1,1),emissiveMap:t,emissiveIntensity:.14}),G0=new T.Group,B=A.heli.buf;A.heli.meta.forEach((m,i)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(B,m.p,m.n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(B,m.N,m.n*3),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(B,m.u,m.n*2),2));g.setIndex(new T.BufferAttribute(new Uint32Array(B,m.f,m.t*3),1));const o=new T.Mesh(g,M);o.castShadow=o.receiveShadow=true;G0.add(o);if(i)HR=o});HR.material=rotorSightMaterial(M);HR.rotation.y=.35;G0.scale.setScalar(HSC);G0.visible=false;scene.add(G0);return HM=G0}
/* 1인칭 앞모습은 그림 층(#fp): 문틀 → 총과 손 → 총구 불꽃·달아오른 코일 */
const fpW=()=>min(VW,VH*.62),fpEl=k=>$(k);let fpT=0;
/* 프로펠러 소리: 짧은 저음을 빠르게 반복 */
function rotor(on,f=1){if(!AC)return;if(on&&!HS){const b=mkBuf(1.2,(d,n)=>{const l=LP(260),q=LP(1500);for(let i=0;i<n;i++){const t=i/SRt*12.5,k=Math.exp(-(t%1)*5);d[i]=l(rn()*2-1)*k*3+q(rn()*2-1)*.05*k+sin(i/SRt*2*PI*52)*k*.32}});for(const c=b.getChannelData(0),i=b.length-1;;){c[i]=c[0];break}const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.value=.0001;s.connect(g).connect(OUT);s.start();HS={s,g}}if(HS){HS.g.gain.setTargetAtTime(on?.55*f:.0001,AC.currentTime,.25);HS.s.playbackRate.setTargetAtTime(on?.75+.25*f:.5,AC.currentTime,.3);if(!on){HS.s.stop(AC.currentTime+1.2);HS=null}}}
/* 놓을 자리: 길 위, 반지름 3.4m가 비어 있는 곳 */
function placeHeli(){G.hl=null;const M=heliModel();M.visible=false;for(let i=0;i<60&&!G.hl;i++){const[x,z]=roadPt(20,i<35?40:60);let ok=true;for(let a=0;a<12&&ok;a++)for(const r of[1.6,2.9])if(mk(x+cos(a/12*6.28)*r,z+sin(a/12*6.28)*r)&(BLD|PROP))ok=false;if(ok&&flowAt(x,z)>0){/* 꼬리까지 들어가는 방향 */for(let k=0;k<16&&!G.hl;k++){const a=k*.3927+x,s=sin(a),c=cos(a);let fr=true;for(let u=-4.8;u<=2.6&&fr;u+=.6)for(const v of[-.6,0,.6])if(mk(x+s*u+c*v,z+c*u-s*v)&(BLD|PROP)){fr=false;break}if(fr)G.hl={x,z,y:gy(x,z),a,fuel:HF,used:0}}}}if(G.hl)poseHeli()}
const poseHeli=()=>{const h=G.hl,M=HM;M.visible=!!h&&!HV;if(h){M.position.set(h.x,h.y+.02,h.z);M.rotation.set(0,h.a,h.used&&h.fuel<=0?.03:0)}};
const heliNear=()=>{const h=G.hl;return h&&(!h.used||G.bag.heli_fuel>0)&&!HV&&hypot(h.x-P.x,h.z-P.z)<3.2?{heli:h,refuel:!!h.used,x:h.x,z:h.z,y:1.2,k:'수송 드론',r:2}:null};
/* 드론 배터리를 넣으면 다시 탈 수 있음 */
function heliFuel(){const h=G.hl;if(!h||!(G.bag.heli_fuel>0))return;G.bag.heli_fuel--;h.fuel=HF;h.used=0;h.out=0;poseHeli();snd('cock',.8);say('연료를 넣었어요','다시 탈 수 있어요',1800);hudAll()}
function heliOn(){const h=G.hl;if(!h||h.used||HV)return;HV={t:0,fuel:h.fuel,y:h.y+2.2,p:.6,pt:.74,heat:0,over:0,cd:0,spin:0,k0:G.kills,land:0,top:15};h.used=1;P.act=null;P.heal=0;P.rl=0;P.sx=P.x;P.x=h.x;P.z=h.z;$('fp').hidden=false;maskView();poseHeli();gunG.visible=false;lockR.visible=hiM.visible=false;{/* 건물 벽이 아니라 적이 많은 트인 쪽을 보고 시작 */let bv=-1e9,by=yaw;for(let i=0;i<20;i++){const y=yaw+i/20*6.28;let v=-abs(angD(yaw,y))*.6;for(const e of ac){const d=hypot(e.x-P.x,e.z-P.z);if(d<28&&d>4&&abs(angD(y,atan2(e.x-P.x,e.z-P.z)))<.42)v+=1}for(let r=3;r<27;r+=2)if(mk(P.x+sin(y)*r,P.z+cos(y)*r)&BLD)v-=1.6;if(v>bv){bv=v;by=y}}wantYaw=yaw+angD(yaw,by)}U.cut.value=0;U.inn.value.w=0;G.rin=null;cam.near=.05;cam.fov=62;cam.updateProjectionMatrix();mB.uniforms.px.value.multiplyScalar(0);mO.uniforms.px.value.multiplyScalar(0);$('hud').classList.add('hv');rotor(true,.6);say('사격을 누른 채 끌면 겨눠요','',2200);vib(60);hudHeli();hudAll()}
/* 내리기: 가까운 길에 내려앉으며 주변 무리를 날려 보냄 */
function heliOff(){if(!HV||HV.land)return;HV.land=.01;fdr=null;say(HV.fuel<=0?'연료가 떨어졌어요':'내려가는 중이에요')}
function heliEnd(){const n=G.kills-HV.k0;let b=[P.x,P.z],bd=1e9;for(let r=0;r<14&&bd>1e8;r+=.8)for(let a=0;a<16;a++){const x=P.x+cos(a/16*6.28)*r,z=P.z+sin(a/16*6.28)*r;if(!(mk(x,z)&(BLD|PROP))&&clear0(x,z,.4)&&bfsOk(x,z)){const d=hypot(x-P.x,z-P.z);if(d<bd){bd=d;b=[x,z]}}}
  P.x=b[0];P.z=b[1];const h=G.hl;h.x=P.x+cos(yaw)*3.3;h.z=P.z-sin(yaw)*3.3;h.y=gy(h.x,h.z);h.a=yaw+.4;h.used=1;h.fuel=max(0,HV.fuel);h.out=h.fuel<=0?1:0;h.sp=9;if(h.fuel>4)h.used=0;HV=null;heliReset();bfs();push(P,.34);boom(P.x,P.z,5.5,70,{safe:1});P.inv=2.2;tg.set(P.x,1,P.z);camD=16;P.an.play('Idle');say('수송 드론에서 내렸어요',`${n}대 정지`,2400);hudAll()}
const bfsOk=()=>true;
function heliReset(){HV=null;$('fp').hidden=true;U.cut.value=1;cam.near=4;cam.fov=34;cam.updateProjectionMatrix();const w=VW*DPR,h=VH*DPR;mB.uniforms.px.value.set(.0075*h/w,0);mO.uniforms.px.value.set(0,.0075);$('hud').classList.remove('hv');rotor(false);if(HM)poseHeli();if(gunG)gunG.visible=true;$('hf').hidden=true;maskView()}
const hRay=new T.Vector3;
function heliStep(dt){const h=HV;h.t+=dt;P.inv=1;P.sp=0;P.vx=P.vz=0;P.aimT=0;P.st=min(100,P.st+dt*12);P.inf=max(0,P.inf-dt);
  let ix=inp.x+(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0),iy=inp.y+(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0);const q=max(1,hypot(ix,iy)),f=[sin(yaw),cos(yaw)],v=h.land?0:7.5;h.vx=lerp(h.vx||0,(-f[1]*ix+f[0]*iy)/q*v,min(1,dt*2));h.vz=lerp(h.vz||0,(f[0]*ix+f[1]*iy)/q*v,min(1,dt*2));P.x+=h.vx*dt;P.z+=h.vz*dt;const lim=RAD-22,R1=hypot(P.x,P.z);if(R1>lim){P.x*=lim/R1;P.z*=lim/R1}/* 높은 건물은 넘지 않고 사이로 비켜 감 */if(h.y>5)for(const b of W.bl){if(b.h<=13||hypot(b.c[0]-P.x,b.c[1]-P.z)>b.L*.6+6)continue;let bd=1e9,bx,bz;for(let n=0,m=b.p.length-1;n<b.p.length;m=n++){const[d,t]=segD(b.p[m],b.p[n],P.x,P.z);if(d<bd){bd=d;bx=lerp(b.p[m][0],b.p[n][0],t);bz=lerp(b.p[m][1],b.p[n][1],t)}}const I=inP(b.p,P.x,P.z);if(!I&&bd>=3.6)continue;const s=(I?-1:1)/(bd||1),X=(P.x-bx)*s,Z=(P.z-bz)*s,k=min(1,dt*7);P.x=lerp(P.x,bx+X*3.7,k);P.z=lerp(P.z,bz+Z*3.7,k)}
  if(fdr&&!h.land){wantYaw-=fdr[0]*dt*1.9;h.pt=clamp(h.pt+fdr[1]*dt*1.2,.38,1.35)}
  if(h.t%.3<dt){let t=13;for(const b of W.bl)if(b.h<=13&&hypot(b.p[0][0]-P.x,b.p[0][1]-P.z)<15)t=max(t,b.h+5);h.top=min(18,t)}
  if(h.land){h.land+=dt;h.y=max(2.4,h.y-dt*9);rotor(true,.5);if(h.y<=2.45&&h.land>.9)return heliEnd()}else{h.y=lerp(h.y,h.top+sin(h.t*1.3)*.3,min(1,dt*1.3));rotor(true,1);h.fuel-=dt;if(h.fuel<=0){h.fuel=0;return heliOff()}if(h.fuel<6&&!h.low){h.low=1;say('연료가 얼마 안 남았어요');vib(80)}}
  const fire=(fireD||key.KeyJ||sv.op.auto)&&!h.land&&h.over<=0;h.spin=lerp(h.spin,fire?34:0,min(1,dt*(fire?5:2)));h.over-=dt;h.cd-=dt;h.heat=max(0,h.heat-dt*(fire?.06:.42));if(fire&&h.spin>14&&h.cd<=0){h.cd=.058;h.heat+=.0112;/* 90%면 잠김 */if(h.heat>=.9){h.over=1.7;toast('코일이 뜨거워요');snd('empty',.8)}heliShot()}
  fpT-=dt;$('fpm').style.opacity=fpT>0?1:0;$('fph').style.opacity=h.over>0?1:clamp((h.heat-.32)*1.5,0,.85);if((h.ht=(h.ht||0)-dt)<=0){h.ht=.1;cam.getWorldDirection(hRay);const k=hRay.y<-.05?-cam.position.y/hRay.y:0,x=cam.position.x+hRay.x*k,z=cam.position.z+hRay.z*k;h.on=k?ac.some(e=>hypot(e.x-x,e.z-z)<2):false;hudHeli()}}
function heliShot(){const h=HV;cam.getWorldDirection(hRay);if(hRay.y>-.05)return;const k=-cam.position.y/hRay.y;let x=cam.position.x+hRay.x*k,z=cam.position.z+hRay.z*k,b=null,bd=2.6;for(const e of ac){const d=hypot(e.x-x,e.z-z);if(d<bd){bd=d;b=e}}if(b){x=b.x;z=b.z}x+=rr(-.55,.55);z+=rr(-.55,.55);const o=new T.Vector3(0,-1+2*(.583*fpW()+4)/VH,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(1.7).add(cam.position);tracer([o.x,o.y,o.z],[x,.4,z],'H');for(const e of[...ac]){const d=hypot(e.x-x,e.z-z);if(d<1.25)hurtZ(e,(e.kind==='boss'?20:e.big?42:95)*(1-d*.35),(e.x-x)/(d||1)*.4,(e.z-z)/(d||1)*.4,{kb:1.2,ex:1,pw:5.5,up:2.2})}strafe8(x,z);fpT=.035;$('fpm').style.transform=`translate(-50%,0) rotate(${rr(-16,16)}deg) scale(${rr(.85,1.2)})`;snd('R',.5,undefined,undefined,1.25);if(Math.random()<.4)snd('shell',.12);h.kick=1;shake=max(shake,.05);if(h.t%.2<.06)vib(9);G.noise=min(14,G.noise+.1)}
function heliCam(dt){const h=HV;yaw+=angD(yaw,wantYaw)*min(1,dt*9);h.p=lerp(h.p,h.land?.9:h.pt,min(1,dt*7));const s=sv.op.shake?1:0,a=sin(h.t*9)*.0035*s,b=sin(h.t*7.3)*.012*s,k=h.kick=max(0,(h.kick||0)-dt*14);cam.position.set(P.x+sin(h.t*2.1)*.06*s,h.y+b,P.z);const p=h.p+a+(k?rr(-.003,.003)*s:0);cam.lookAt(cam.position.x+sin(yaw)*cos(p),cam.position.y-sin(p),cam.position.z+cos(yaw)*cos(p));cam.rotateZ(clamp(-angD(yaw,wantYaw)*.12+((h.vx||0)*-cos(yaw)+(h.vz||0)*sin(yaw))*-.006,-.12,.12));cam.updateMatrixWorld();$('fpg').style.transform=`translate(calc(-50% + ${(sin(h.t*2.1)*1.5*s).toFixed(1)}px),${(k*4+cos(h.t*1.7)*1.5*s+1.5).toFixed(1)}px)`;U.ps.value.set(P.x,0,P.z);U.cd.value.set(sin(yaw),cos(yaw));tg.set(P.x,1,P.z);sun.target.position.set(Math.round(P.x)+sin(yaw)*9,0,Math.round(P.z)+cos(yaw)*9);sun.position.set(sun.target.position.x-33,38,sun.target.position.z+15);torch.intensity=0;shake=max(0,shake-dt*2)}
/* HUD: 03_UI/HUD_Layout.json 배치와 SVG 그대로, 숫자와 막대만 실시간 */
const hudHeli=()=>{const h=HV,e=$('hf');e.hidden=!h;if(!h)return;const f=h.fuel/HF,ov=h.over>0,q=ov?1:min(1,h.heat/.9);e.innerHTML=`<div class="hv7"><div>${vi('fuel',19)}<span>연료</span>${bar7(f,f<=.3?'rd7':'sg7')}<em class="${f<=.3?'w7':''}">${Math.ceil(f*100)}%</em><b class="t7">${Math.ceil(h.fuel)}초</b></div><div>${vi('heat',19)}<span>코일</span>${bar7(q,ov||q>.8?'rd7':'sg7')}<em class="${ov?'w7':''}">${ov?'과열':Math.round(q*100)+'%'}</em><b>정지 ${G.kills-h.k0}</b></div></div>`;e.setAttribute('aria-label',`연료 ${Math.ceil(h.fuel)}초`);const c=$('cx0');if(c.dataset.s!==''+h.on){c.dataset.s=h.on;const q=h.on?'#f73d62':'#e6eefb';c.innerHTML=`<svg viewBox="0 0 128 128"><g fill="none" stroke="${q}" stroke-width="3" stroke-linecap="round"><circle cx="64" cy="64" r="30" stroke-opacity=".86"/><path d="M64 8v25m0 62v25M8 64h25m62 0h25"/><circle cx="64" cy="64" r="3" fill="${q}" stroke="none"/>${h.on?'<path d="M39 39l8 8m42-8-8 8M39 89l8-8m42 8-8-8"/>':''}</g></svg>`}};
/* 차폐 고글 유리: 게임 화면 위, HUD 아래. 가스가 짙으면 가장자리에 김이 서림 */
const maskView=()=>{const e=$('mkv'),on=!!(G&&P&&G.gas&&maskOn()&&!HV&&!P.fall&&G.mode!=='over');if(e.hidden===on)e.hidden=!on;if(on)$('mkf').style.opacity=G.gas.t>G.gas.w?(.62+.38*sin(G.t*1.5)).toFixed(2):0};
/* 다 쓴 수송 드론: 날개가 서서히 멈추고, 연료가 바닥나면 연기 */
function heliIdle(dt){const h=G.hl;if(!h||HV)return;if(h.sp>0){h.sp=max(0,h.sp-dt*2.2);HR.rotation.y+=h.sp*dt*2}if(h.out&&hypot(h.x-P.x,h.z-P.z)<30&&(h.se=(h.se||0)-dt)<=0){h.se=.22;const s=sin(h.a),c=cos(h.a),u=-1.55;FXB.add('SmokeCloud_Dark',h.x+s*u+rr(-.2,.2),2.5,h.z+c*u+rr(-.2,.2),1.1,{d:2,a:.5,g:1.6,vy:1.1,vx:.25})}}
