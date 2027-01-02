"""python3 tools/legal/build.py [web|app] [넣을 폴더]  (필요: pip install opencc)
바탕: 대표님 운영 저장소의 공통 약관 도구. 이 판에 쓰는 부분만 남기고 색과 글을 바꿨어요."""
import sys,os,re,opencc
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from text import T
V=sys.argv[1] if len(sys.argv)>1 else 'web';OUT=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')
OP='락스타개러지';MAIL='<a href="mailto:ssmjywyj@gmail.com">ssmjywyj@gmail.com</a>';EFF='2027-01-15'
LN={'ko':'한국어','en':'English','ja':'日本語','zh-Hans':'简体中文','zh-Hant':'繁體中文'}
cc=opencc.OpenCC('s2twp')
def conv(o):
  if isinstance(o,str):
    s=cc.convert(o)
    for a,b in [('個人資訊','個人資料'),('隱私政策','隱私權政策'),('使用條款','服務條款'),('應用商店','應用程式商店'),('監護人','法定代理人'),('賬號','帳號'),('購買專案','購買項目'),('為物件','為對象'),('型別','類型'),('訪問日誌','存取紀錄'),('記錄','紀錄'),('小區','社區'),('臺灣','台灣'),('臺','台'),('使用許可權','使用權限'),('許可權','權限'),('欄位','欄位')]: s=s.replace(a,b)
    return s
  if isinstance(o,dict): return {k:conv(v) for k,v in o.items()}
  return type(o)(conv(v) for v in o)
T['zh-Hant']=conv(T['zh-Hans'])
CSS='body{margin:0;background:#DDF0F7;color:#24344D;font:16px/1.75 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Hiragino Sans","PingFang TC","Microsoft YaHei",sans-serif}html[lang=ko] main{word-break:keep-all;overflow-wrap:anywhere}main{max-width:680px;margin:auto;padding:22px 20px 70px}h1{font-size:25px;line-height:1.35}h2{font-size:18px;margin:30px 0 4px;color:#B03420}h3{font-size:16px;margin:14px 0 0}p{margin:6px 0}a{color:#1F5F8C}nav{display:flex;flex-wrap:wrap;gap:6px 16px}nav a{padding:8px 0}nav.l{border-bottom:2.5px solid #24344D;padding-bottom:8px;margin-bottom:8px}a[aria-current]{color:#24344D;font-weight:700;text-decoration:none}table{width:100%;border-collapse:collapse;font-size:14.5px;margin:10px 0;background:#fff}td,th{border:1.5px solid #24344D;padding:8px 9px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#FFF0C7}section[hidden]{display:none}'
JS='(()=>{const L=["ko","en","ja","zh-Hans","zh-Hant"],q=new URLSearchParams(location.search).get("lang")||location.hash.slice(1),n=(navigator.language||"").toLowerCase();let c=L.find(l=>l===q)||(q==="zh"?"zh-Hans":"")||(/^zh/.test(n)?(/tw|hk|mo|hant/.test(n)?"zh-Hant":"zh-Hans"):L.find(l=>n.startsWith(l)))||"en";const s=l=>{c=l;document.documentElement.lang=l;for(const e of document.querySelectorAll("section[data-l]"))e.hidden=e.dataset.l!==l;for(const a of document.querySelectorAll("nav.l a"))a.hash==="#"+l?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current");document.title=document.querySelector("section[data-l=\\""+l+"\\"] h1").textContent};s(c);addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(L.includes(h)){s(h);scrollTo(0,0)}})})()'
K=('privacy','terms','support')
tab=lambda h,r:'<table><tr>'+''.join(f'<th>{x}</th>' for x in h)+'</tr>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in x)+'</tr>' for x in r)+'</table>'
p=lambda s:f'<p>{s}</p>' if s else ''
def page(kind):
  out=[];app=V=='app'
  for l in LN:
    d=T[l];n=d['name'];keep=d['appkeep' if app else 'webkeep'];save=d['save'].replace('{KEEP}',keep);stop=d['stop_app' if app else 'stop_web']
    b=['<nav>'+''.join(f'<a href="{f}.html#{l}"'+(' aria-current="page"' if f==kind else '')+f'>{t}</a>' for f,t in zip(K,d['nav']))+'</nav>',f'<h1>{n} {d["nav"][K.index(kind)]}</h1>'+('' if kind=='support' else f'<p>{d["eff"]}: {EFF}</p>')]
    if kind=='privacy':
      R=list(d['rows'])
      if app: R[0]=(R[0][0],R[0][1],d['app_geo']);R[1]=d['app_step'];R+=d['app_rows']+[d['app_watch']]
      S=[p(d['sum']),tab(d['th'],R),tab(d['th2'],d['out']+(d['app_out'] if app else d['web_out']))+p(d['app_outnote' if app else 'outnote'])+(p(d['app_wnote']) if app else ''),p(d['noad']),p(d['noiap']),p(d['keep'])+p(keep),p(d['kid']),p(d['right']),p(d['safe']),''.join(f'<h3>{a}</h3>'+p(c) for a,c in d['reg'])+p(d['other']),p(d['contact']),p(d['chg'])]
      b+=[f'<h2>{h}</h2>{s}' for h,s in zip(d['h'],S)]
    elif kind=='terms': b+=[f'<h2>{i}. {h}</h2>'+p(save if s=='*save' else s) for i,(h,s) in enumerate(d['t'],1)]
    else: b+=[f'<h2>{q}</h2>'+p({'*save':save,'*stop':stop}.get(a,a)) for q,a in d['q']]+[f'<h2>{d["t"][-1][0]}</h2><p>{d["m"]}: {{MAIL}}</p>'+p(d['note'])]
    s=''.join(b).replace('{N}',n).replace('{OP}',OP).replace('{MAIL}',MAIL);assert not re.search(r'\{[A-Z]+\}|\*(save|stop)',s)
    out.append(f'<section data-l="{l}" lang="{l}">{s}</section>')
  return f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><link rel="icon" href="icon.png"><title>{T["ko"]["name"]}</title><style>{CSS}</style></head><body><main><nav class="l">'+''.join(f'<a href="#{l}" lang="{l}">{t}</a>' for l,t in LN.items())+'</nav>'+'\n'.join(out)+f'</main><script>{JS}</script></body></html>\n'
for k in K: open(os.path.join(OUT,k+'.html'),'w',encoding='utf8').write(page(k))
print('ok',V)
