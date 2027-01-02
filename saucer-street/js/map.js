'use strict';
/* ───────── 지도: 실제 위치 (OpenFreeMap 벡터 타일) ───────── */
const Z=14;
const toTile=(lat,lon)=>{const n=2**Z,r=lat*PI/180;return[(lon+180)/360*n,(1-Math.asinh(Math.tan(r))/PI)/2*n]};
function readTile(buf,want){                     // 작은 벡터 타일 해석기
  const b=new Uint8Array(buf),dv=new DataView(buf),td=new TextDecoder();let p=0;
  const vi=()=>{let r=0,m=1,c;do{c=b[p++];r+=(c&127)*m;m*=128}while(c>127);return r};
  const skip=w=>{if(w===0)vi();else if(w===1)p+=8;else if(w===2){const l=vi();p+=l}else p+=4};
  const str=()=>{const l=vi();return td.decode(b.subarray(p,p+=l))};
  const out={};
  while(p<b.length){
    const t=vi();if(t>>3!==3){skip(t&7);continue}
    const end=vi()+p,L={name:'',ext:4096,keys:[],vals:[],f:[]};
    while(p<end){const t=vi(),k=t>>3;
      if(k===1)L.name=str();else if(k===5)L.ext=vi();else if(k===3)L.keys.push(str());
      else if(k===4){const e=vi()+p;let v=null;while(p<e){const t=vi(),k=t>>3;
        if(k===1)v=str();else if(k===2){v=dv.getFloat32(p,true);p+=4}else if(k===3){v=dv.getFloat64(p,true);p+=8}
        else{v=vi();if(k===6)v=v%2?-(v+1)/2:v/2}}L.vals.push(v)}
      else if(k===2){const e=vi()+p;L.f.push([p,e]);p=e}
      else skip(t&7)}
    if(want.includes(L.name))out[L.name]=L.f.map(([s,e])=>{
      p=s;let type=0,tags=[],geo=[];
      while(p<e){const t=vi(),k=t>>3;if(k===3)type=vi();else if(k===2||k===4){const q=vi()+p,a=k===2?tags:geo;while(p<q)a.push(vi())}else skip(t&7)}
      const pr={};for(let i=0;i<tags.length;i+=2)pr[L.keys[tags[i]]]=L.vals[tags[i+1]];
      const zz=n=>n%2?-(n+1)/2:n/2,rings=[];let x=0,y=0,cur=null;
      for(let i=0;i<geo.length;){const c=geo[i++],id=c&7;for(let n=c>>3;n--;){if(id===7)break;x+=zz(geo[i++]);y+=zz(geo[i++]);if(id===1)rings.push(cur=[]);cur.push([x/L.ext,y/L.ext])}}
      return{type,pr,rings}});
    p=end}
  return out}

const WID={motorway:17,trunk:17,primary:16,secondary:12.5,tertiary:9.5,minor:7,busway:8,service:5};

// 지금 날씨 (약 1km 단위로 뭉뚱그린 좌표만 보냄). 낮밤은 해 높이로 계산
function isNight(lat,lon,d=new Date){const n=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,dec=-.4092*cos(2*PI*(n+10)/365),B=2*PI*(n-81)/364,eot=9.87*sin(2*B)-7.53*cos(B)-1.5*sin(B),h=((d.getUTCHours()*60+d.getUTCMinutes()+eot)/60+lon/15-12)*PI/12,a=lat*PI/180;return sin(a)*sin(dec)+cos(a)*cos(dec)*cos(h)<-.05}
async function loadWx(lat,lon){const w={k:'clear',night:isNight(lat,lon),temp:null,ok:false};try{const u=`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`,j=await(await jget(u,7000)).json(),L=j.properties.timeseries,now=Date.now();
  const e=L.reduce((a,b)=>abs(Date.parse(b.time)-now)<abs(Date.parse(a.time)-now)?b:a).data,c=((e.next_1_hours||e.next_6_hours||{}).summary||{}).symbol_code;if(!c)throw 0;
  w.k=/thunder/.test(c)?'storm':/snow|sleet/.test(c)?'snow':/rain|drizzle/.test(c)?'rain':/fog/.test(c)?'fog':/^cloudy/.test(c)?'cloud':'clear';const t=Number(e.instant.details.air_temperature);if(isFinite(t))w.temp=Math.round(t);w.ok=true}catch(e){}return w}
// 지도 원본 S: 처음 위치를 (0,0)으로 두고, 걸어간 만큼 필요한 타일만 더 받아요
let S=null;
const TL=['poi','transportation','transportation_name','building','park','landcover','landuse','water','place'],DC=160,USE={residential:'Residential',suburb:'Residential',neighbourhood:'Residential',commercial:'Urban',retail:'Commercial',industrial:'Industrial',garages:'Industrial',railway:'Industrial',school:'Public',university:'Public',college:'Public',kindergarten:'Public',hospital:'Public',military:'Industrial',quarter:'Residential'};
const bb=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=min(a,q[0]);c=max(c,q[0]);b=min(b,q[1]);d=max(d,q[1])}return[a,b,c,d]};
/* 지도 주소는 하루에 한 번만 물어봄 */
let TJ=null;const tileUrl=(re)=>TJ&&!re?TJ:TJ=(async()=>{const k='saucerstreet_tile';if(!re)try{const q=JSON.parse(localStorage.getItem(k));if(q&&Date.now()-q.t<864e5&&/^https:\/\/tiles\.openfreemap\.org\//.test(q.u))return q.u}catch(e){}const u=(await(await jget('https://tiles.openfreemap.org/planet')).json()).tiles[0];try{localStorage.setItem(k,JSON.stringify({u,t:Date.now()}))}catch(e){}return u})().catch(e=>{TJ=null;throw e});
const late=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]);
async function openReal(lat,lon){
  const wxp=loadWx(lat,lon),url=await tileUrl(),[tx,ty]=toTile(lat,lon);
  const s={real:true,lat,lon,url,tx,ty,m:40075016.7*cos(lat*PI/180)/2**Z,tiles:new Map,dens:new Map,st:null,title:'',sub:'',geoAt:0};
  /* 도로·건물만 오면 바로 시작. 이름은 잠깐만 기다리고, 날씨는 오는 대로 뒤에서 바꿈 */
  const nm=askName(s,0,0);try{await fetchTiles(s,0,0)}catch(e){s.url=await tileUrl(1);await fetchTiles(s,0,0)}await late(nm,200);
  if(!s.title){const L=[...s.tiles.values()].flatMap(t=>t.places).sort((a,b)=>hypot(...a.q)-hypot(...b.q)),p=L.find(q=>/[동가읍면리]$/.test(q.n)&&hypot(...q.q)<1500)||L[0];s.title=p?p.n:'우리 동네';nm.then(ok=>{if(ok&&S===s&&!G){msK='';menuReady();zoneDraw()}}).catch(()=>{})}
  s.wx={k:'clear',night:isNight(lat,lon),temp:null,ok:false,wait:1};wxp.then(w=>{s.wx=w;s.wxN=1;if(S===s&&W&&!G&&!HB.on){s.wxN=0;applyWx(w)}});await late(wxp,60);return s}
async function fetchTiles(s,ox,oz){if(!s.real)return;const r=(RAD+45)/s.m,cx=s.tx+ox/s.m,cy=s.ty+oz/s.m,J=[];
  for(let x=floor(cx-r);x<=floor(cx+r);x++)for(let y=floor(cy-r);y<=floor(cy+r);y++){const k=x+'_'+y;if(!s.tiles.has(k))J.push(jget(s.url.replace('{z}',Z).replace('{x}',x).replace('{y}',y)).then(r=>r.arrayBuffer()).then(b=>s.tiles.set(k,parseTile(s,k,x,y,readTile(b,TL)))))}
  await Promise.all(J);if(s.tiles.size>12)for(const k of s.tiles.keys()){const[x,y]=k.split('_');if(abs(+x+.5-cx)>2.5||abs(+y+.5-cy)>2.5)s.tiles.delete(k)}}
function parseTile(s,k,x,y,l){const W=q=>[(x+q[0]-s.tx)*s.m,(y+q[1]-s.ty)*s.m],o={roads:[],names:[],bld:[],green:[],places:[],use:[],poi:[],marks:[]};
  (l.transportation||[]).forEach((f,i)=>{let w=WID[f.pr.class];if(!w||f.type!==2||f.pr.brunnel==='tunnel')return;if(f.pr.oneway&&w>10)w*=.6;f.rings.forEach((g,j)=>{const p=g.map(W);o.roads.push({p,b:bb(p),w,one:!!f.pr.oneway,key:hash(k+i+'.'+j)})})});
  for(const f of l.transportation_name||[])if(f.pr.name)for(const g of f.rings){const p=g.map(W);o.names.push({name:String(f.pr['name:ko']||f.pr.name),p,b:bb(p)})}
  for(const f of l.building||[])for(const g of f.rings){const a=area(g);if(a<=0)continue;const p=g.map(W),b=bb(p),A=area(p);if(A<14)continue;const c=[(b[0]+b[2])/2,(b[1]+b[3])/2],d=floor(c[0]/DC)+'_'+floor(c[1]/DC);seed=hash2(p[0][0],p[0][1]);{/* 실제 높이. 무료 지도는 높이를 모르면 5로 적으므로 그때는 '모름'으로 두고 모양으로 어림함 */const rh=+f.pr.render_height||0,kn=rh>0&&abs(rh-5)>.02;o.bld.push({p,b,c,kn,h:clamp(kn?rh:R(6,12),3.4,64)})}s.dens.set(d,(s.dens.get(d)||0)+A)}
  for(const f of l.landuse||[])if(USE[f.pr.class])for(const g of f.rings)if(area(g)>0){const p=g.map(W);o.use.push({p,b:bb(p),k:USE[f.pr.class],c:f.pr.class})}
  for(const n of['park','landcover','landuse'])for(const f of l[n]||[]){if(n==='landuse'&&!['cemetery','pitch','playground'].includes(f.pr.class))continue;if(n==='landcover'&&!['grass','wood','farmland'].includes(f.pr.class))continue;for(const g of f.rings)if(area(g)>0){const p=g.map(W);o.green.push({p,b:bb(p)})}}
  for(const f of l.poi||[]){const m=o.marks.length<700&&readMark(f,W);if(m)o.marks.push(m);const k=poiKind(f.pr);if(k&&f.rings[0]&&o.poi.length<400){const q=W(f.rings[0][0]);o.poi.push([q[0],q[1],k])}}
  for(const f of l.place||[])if(f.pr.name&&f.rings[0])o.places.push({n:String(f.pr['name:ko']||f.pr.name),q:W(f.rings[0][0])});return o}
const toLL=(s,x,z)=>[s.lat-z/111319.5,s.lon+x/(s.m*2**Z)*360];
// 동네 이름 (좌표는 약 100m 단위로 뭉뚱그려서 물어봄)
async function askName(s,x,z){if(!s.real)return false;s.geoAt=Date.now();try{const[la,lo]=toLL(s,x,z),a=(await(await jget(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${la.toFixed(3)}&lon=${lo.toFixed(3)}&zoom=16&accept-language=ko`,8000)).json()).address||{},t0=[a.quarter,a.neighbourhood,a.suburb,a.village,a.town,a.hamlet,a.borough,a.city_district,a.city].find(q=>q&&!/^\d+\s*[통반]$/.test(q));/* '13통' 같은 행정 번호는 동네 이름으로 쓰지 않음 */
    if(!t0)return false;let t=t0;if(/[구시군]$/.test(t0)){const p=[...s.tiles.values()].flatMap(q=>q.places).filter(p=>/[동가읍면리]$/.test(p.n)).map(p=>[hypot(p.q[0]-x,p.q[1]-z),p.n]).sort((a,b)=>a[0]-b[0])[0];if(p&&p[0]<1000)t=p[1]}const ch=s.title!==t;s.title=t;s.sub=[a.city||a.province||a.state,a.borough||a.city_district||a.county||a.suburb].filter((v,i,q)=>v&&v!==t&&q.indexOf(v)===i).join(' ');return ch}catch(e){return false}}
function cutLine(g,s0,ox,oz,cb){let c=[],cs=0,s=s0;const lim=RAD+30,q=g.map(v=>[v[0]-ox,v[1]-oz]),put=(p,a)=>{if(p.length>1)cb(p,a)};  // 원 밖은 잘라내고, 길 처음부터 잰 거리는 기억
  for(let i=0;i<q.length;i++){const l=i?hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]):0;s+=l;const inn=hypot(...q[i])<lim;
    if(i&&!c.length){const a=q[i-1],dx=q[i][0]-a[0],dz=q[i][1]-a[1],t=clamp(-(a[0]*dx+a[1]*dz)/(dx*dx+dz*dz||1),0,1);if(inn||hypot(a[0]+dx*t,a[1]+dz*t)<lim){c=[a];cs=s-l}}
    if(c.length){c.push(q[i]);if(!inn){put(c,cs);c=[]}}else if(inn){c=[q[i]];cs=s}}
  put(c,cs)}
function sliceMap(s,ox,oz){                       // (ox,oz)를 가운데로 하는 조각 꺼내기
  const M={roads:[],bld:[],green:[],names:[],use:[],poi:[],real:s.real,ox,oz,title:s.title,sub:s.sub},L=RAD+40,hit=b=>b[0]<ox+L&&b[2]>ox-L&&b[1]<oz+L&&b[3]>oz-L,mv=p=>p.map(q=>[q[0]-ox,q[1]-oz]);
  const add=(p,s0,w,one,key)=>cutLine(p,s0,ox,oz,(pts,a)=>M.roads.push({pts,s0:a,w,one,key}));
  if(!s.real){townSlice(s,ox,oz,M,add,mv);return M}
  for(const t of s.tiles.values()){for(const q of t.poi){const x=q[0]-ox,z=q[1]-oz;if(hypot(x,z)<RAD+10)M.poi.push({x,z,k:q[2]})}for(const r of t.roads)if(hit(r.b))add(r.p,0,r.w,r.one,r.key);for(const n of t.names)if(hit(n.b))M.names.push({name:n.name,pts:mv(n.p)});for(const g of t.green)if(hit(g.b))M.green.push(mv(g.p));for(const u of t.use)if(hit(u.b))M.use.push({p:mv(u.p),k:u.k,c:u.c});for(const b of t.bld)if(hypot(b.c[0]-ox,b.c[1]-oz)<RAD+25)M.bld.push({poly:mv(b.p),h:b.h,kn:b.kn})}
  return M}

/* ───────── 지도: 예시 동네 (끝없이 이어짐) ───────── */
function sampleTown(name,gn){seed=hash(name);const a=gn?-17*PI/180:R(-.6,.6),b=gn?68*PI/180:a+PI/2+R(-.14,.14);return{real:false,gn,title:name,sub:gn?'서울특별시 강남구 · 큰길만 본뜬 예시':'예시 도로',sd:hash(name),A:[sin(a),-cos(a)],B:[sin(b),-cos(b)],dens:new Map,st:null,geoAt:0}}
function townSlice(s,ox,oz,M,add,mv){const{A,B,gn,sd}=s,P=(u,v)=>[A[0]*u+B[0]*v,A[1]*u+B[1]*v],D=A[0]*B[1]-A[1]*B[0],u0=(ox*B[1]-oz*B[0])/D,v0=(A[0]*oz-A[1]*ox)/D,E=RAD+75,ST=23,wob=gn?0:9;
  const h=(a,b,c)=>{seed=sd^Math.imul(a+911,2654435761)^Math.imul(b+577,40503)^c*7919;rnd();return rnd()},gap=57,line=(i,c)=>i===0?0:i*gap+(h(i,0,c)-.5)*22,wide=i=>i===0?2:i%5===0?1:0;
  const mk=(i,c)=>{const o=c?v0:u0,big=wide(i),w=big===2?(gn?16:12)-(c?0:2):big?9.5:7,p0=line(i,c?2:1),key=hash((c?'a':'b')+i)^sd,pt=t=>{const x=big===2?wob*sin(t/75):0;return c?P(t,p0+x):P(p0+x,t)},nm=i===0?(c?(gn?'강남대로':s.title+' 큰길'):gn?(v0<0?'서초대로':'테헤란로'):s.title+' 가운뎃길'):big?s.title+(c?' 세로길':' 가로길'):'뒷골목';
    let run=[],rs=0;const end=()=>{if(run.length>1){add(run,rs,w,false,key);M.names.push({name:nm,pts:mv(run)})}run=[]};
    if(big){for(let k=floor((o-E)/ST);k*ST<=o+E;k++){if(!run.length)rs=k*ST;run.push(pt(k*ST))}end();return}
    for(let j=floor((o-E)/gap)-1;j*gap<=o+E+gap;j++){const a=line(j,c?1:2),b=line(j+1,c?1:2);if(h(i,j,c?5:6)<.24){if(run.length)end();continue}if(!run.length){rs=a;run.push(pt(a))}run.push(pt(b))}end()};
  for(let i=floor((v0-E)/gap);i*gap<=v0+E;i++)mk(i,1);for(let i=floor((u0-E)/gap);i*gap<=u0+E;i++)mk(i,0);
  for(let i=floor((u0-E)/gap);i*gap<=u0+E;i++)for(let j=floor((v0-E)/gap);j*gap<=v0+E;j++)if((i===0&&j===0)||h(i,j,9)<.12){const a=line(i,1)+15,b=line(i+1,1)-13,c=line(j,2)+15,d=line(j+1,2)-13;if(b-a<9||d-c<9)continue;const p=[P(a,c),P(b,c),P(b,d),P(a,d)];if(area(p)<0)p.reverse();M.green.push(mv(p))}}



setTimeout(()=>{typeof framed!=='undefined'&&!framed&&!navigator.webdriver&&tileUrl().catch(()=>{})},0);
