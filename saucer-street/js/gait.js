/* ── 걷기·달리기: 실제 사람의 엉덩이·무릎·발목 각도 곡선으로 다리를 움직임. 이동 거리로 박자를 맞춰 발이 미끄러지지 않음 ── */
const GT=(()=>{/* [한 걸음 주기 0~1, 허벅지 앞(+)뒤(-), 무릎 접힘, 발끝 위(+)아래(-)] 도(°) */
 const run=[[0,33,14,8],[.08,26,28,0],[.17,10,27,0],[.26,-7,15,-16],[.34,-20,12,-46],[.42,-19,44,-66],[.52,-6,88,-72],[.62,20,112,-52],[.72,44,106,-26],[.82,54,74,-6],[.91,47,32,8]],
  walk=[[0,25,5,16],[.1,20,16,0],[.25,6,12,0],[.4,-7,6,-4],[.52,-14,14,-20],[.62,-6,42,-44],[.72,12,62,-30],[.83,26,42,-4],[.93,29,12,14]];
 const mk=K=>[1,2,3].map(c=>{const N=96,L=[];for(let i=0;i<N;i++){const t=i/N;let a=K[K.length-1],b=[K[0][0]+1,...K[0].slice(1)],s=t;for(let j=0;j<K.length;j++){if(K[j][0]<=t)a=K[j];if(K[j][0]>t){b=K[j];break}}const u=(s-a[0])/(b[0]-a[0]);L.push(a[c]+(b[c]-a[c])*u)}
  for(let k=0;k<3;k++){const M=L.slice();for(let i=0;i<N;i++)L[i]=(M[(i+N-2)%N]+2*M[(i+N-1)%N]+3*M[i]+2*M[(i+1)%N]+M[(i+2)%N])/9}return L.map(v=>v*Math.PI/180)});return{run:mk(run),walk:mk(walk)}})();
const gAt=(T0,p)=>{const f=(p-floor(p))*96,i=floor(f)%96;return lerp(T0[i],T0[(i+1)%96],f-floor(f))};
const gQ=(j,yw,px,rz=0)=>{/* Ry·Rx·Rz */const a=yw/2,b=px/2,c=rz/2,sy=sin(a),cy=cos(a),sx=sin(b),cx=cos(b),sz=sin(c),cz=cos(c),i=j*4;const x=cy*sx,y=sy*cx,z=-sy*sx,w=cy*cx;qA[i]=x*cz+y*sz;qA[i+1]=y*cz-x*sz;qA[i+2]=z*cz+w*sz;qA[i+3]=w*cz-z*sz};
/* g 상태 {ph,m,rv,hy,w}. v 속도, m 몸이 향한 쪽에 대한 이동 방향, o {lean,amp,slop} */
function gait7(g,dt,v,m,HX,o={}){const w=g.w=lerp(g.w??0,smooth(1.9,2.7,v),min(1,dt*9));/* 뒤로 갈 때는 다리를 돌리지 않고 거꾸로 디딤 */if(g.rv?abs(m)<1.25:abs(m)>1.95)g.rv=!g.rv;let t=g.rv?angD(PI,m):m;g.m=(g.m||0)+angD(g.m||0,t)*min(1,dt*10);const amp=lerp(.78,1,smooth(2.4,4.8,v))*(o.amp||1),A=lerp(lerp(.62,1,smooth(.3,1.6,v)),amp,w);
 const sl=lerp(1.38,2.56,w)*A;g.ph=((g.ph||0)+(g.rv?-1:1)*v*dt/sl+4)%1;const ph=g.ph,yw=g.m,sw=sin(ph*2*PI),S=o.slop||0;
 /* 골반: 다리 쪽으로 돌고, 디딘 쪽으로 살짝 기울고, 걸음마다 비틀림 */const py=yw*.62+sw*.14*A,ln=(o.lean||0)*w;gQ(1,py,ln*.55,cos(ph*2*PI)*-.05*A);
 /* 골반 높이: 달리기는 디딜 때 가장 낮고 뜰 때 가장 높음(위아래 6cm), 걷기는 반대 */const Hb=HX[1][1],hs=Hb/HD[1][1],du=lerp(.60,.31,w),c2=cos((ph*2-(w>.5?.34:.6))*2*PI);const y=Hb*lerp(.968,.94,w)+(w*-.031*A+(1-w)*.013)*c2*hs;hA[0]=sw*.010;hA[1]=y/hs;hA[2]=0;
 const l1=hypot(HX[15][0]-HX[14][0],HX[15][1]-HX[14][1],HX[15][2]-HX[14][2]),l2=hypot(HX[16][0]-HX[15][0],HX[16][1]-HX[15][1],HX[16][2]-HX[15][2]),fl=abs(HX[17][2]-HX[16][2])||.13,a0=HX[16][1],Hy=y+HX[14][1]-Hb;
 const cur=(p,A2,k2)=>{const h=lerp(gAt(GT.walk[0],p),gAt(GT.run[0],p),w)*A2,n=lerp(gAt(GT.walk[1],p),gAt(GT.run[1],p),w)*k2;return[l1*sin(h)+l2*sin(h-n),l1*cos(h)+l2*cos(h-n)]},ex=du*sl;
 for(let k=0;k<2;k++){const q=(ph+k*.5)%1,L=k?14:18,A2=A*(k?1-S:1+S*.5),kn=lerp(1,A,.6)*(k?1-S*.8:1),fp=lerp(gAt(GT.walk[2],q),gAt(GT.run[2],q),w)*A,lift=p=>a0+fl*.85*sin(max(0,-lerp(gAt(GT.walk[2],p),gAt(GT.run[2],p),w)*A));let z,h0;
  if(q<du){/* 디딘 발: 땅에 붙어 몸이 지나간 만큼만 뒤로 */z=ex*.42-ex*q/du;h0=lift(q)}
  else{/* 뜬 발: 무릎을 접어 앞으로 가져옴. 양 끝은 디딘 자리에 이어짐 */const u=(q-du)/(1-du),v0=smooth(0,1,u),c=cur(q,A2,kn),e=cur(du,A2,kn),f=cur(.999,A2,kn),b1=[-ex*.58-e[0],lift(du)-(Hy-e[1])],b0=[ex*.42-f[0],a0-(Hy-f[1])];z=c[0]+lerp(b1[0],b0[0],v0);h0=max(a0,Hy-c[1]+lerp(b1[1],b0[1],v0))}
  const dy=Hy-h0,d=clamp(hypot(z,dy),.2,(l1+l2)*.9985),t0=atan2(z,dy),h=t0+Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),sh=t0-Math.acos(clamp((l2*l2+d*d-l1*l1)/(2*l2*d),-1,1)),r=(k?-1:1)*.03;
  gQ(L,yw+r,-h);gQ(L+1,yw+r,-sh);gQ(L+2,yw+r*3,-fp);gQ(L+3,yw+r*3,-max(fp,-.22))}
 return{sw,ph,w}}
/* 상체: 골반과 반대로 비틀고 앞으로 숙임 */
function gaitUp(g,sw,lean,k=1){const s=-sw*.17*k*(.4+.6*g.w)+(g.m||0)*.0;twist(s,lean*g.w)}
