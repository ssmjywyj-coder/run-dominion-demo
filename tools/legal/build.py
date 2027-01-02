# 약관·개인정보·문의 만들기: python3 tools/legal/build.py [web|app] [출력 폴더]   (파이썬 opencc 필요)
# 출처: 비공개 저장소 ops-hub skins 가지 docs/skins/legal/build.py 의 짜임을 이 판에 맞게 줄였어요.
import json, os, re, sys, opencc
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from text import T
OP = '락스타개러지'; MAIL = '<a href="mailto:ssmjywyj@gmail.com">ssmjywyj@gmail.com</a>'; EFF = '2027-01-15'
ED = sys.argv[1] if len(sys.argv) > 1 else 'web'; OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, '..', '..')
LN = {'ko': '한국어', 'en': 'English', 'ja': '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文'}
cc = opencc.OpenCC('s2twp')
FIX = [('個人資訊', '個人資料'), ('隱私政策', '隱私權政策'), ('使用條款', '服務條款'), ('應用商店', '應用程式商店'), ('監護人', '法定代理人'), ('賬號', '帳號'), ('為物件', '為對象'), ('型別', '類型'), ('訪問日誌', '存取紀錄'), ('訪問統計', '造訪統計'), ('記錄', '紀錄'), ('停止紀錄', '停止記錄'), ('沒有紀錄', '沒有記錄'), ('臺灣', '台灣'), ('運營者', '營運者'), ('許可權', '權限'), ('檢視', '查看'), ('查詢我的位置', '尋找我的位置'), ('週歲', '歲'), ('每公里用時', '每公里所需時間'), ('諮詢郵件', '諮詢信件'), ('無痕視窗', '無痕視窗'), ('“', '「'), ('”', '」')]
def conv(o):
    if isinstance(o, str):
        s = cc.convert(o)
        for a, b in FIX: s = s.replace(a, b)
        return re.sub(r'(?<=\d)米', '公尺', s)
    return {k: conv(v) for k, v in o.items()} if isinstance(o, dict) else type(o)(conv(v) for v in o)
T['zh-Hant'] = conv(T['zh-Hans'])
CSS = 'body{margin:0;background:#FBFDF8;color:#1F3B33;font:16px/1.75 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Hiragino Sans","PingFang TC","Microsoft YaHei",sans-serif}html[lang=ko] main{word-break:keep-all}main{max-width:680px;margin:auto;padding:22px 20px 70px}h1{font-size:25px;line-height:1.35;color:#1F5E43;margin:14px 0 6px}h2{font-size:18px;margin:30px 0 4px;color:#2C7A58}h3{font-size:16px;margin:16px 0 0}p{margin:6px 0}a{color:#1F5E43}nav{display:flex;flex-wrap:wrap;gap:4px 16px}nav a{padding:8px 0}nav.l{border-bottom:1px solid #DCE8DC;padding-bottom:8px;margin-bottom:8px}a[aria-current]{color:#1F3B33;font-weight:700;text-decoration:none}table{width:100%;border-collapse:collapse;font-size:14.5px;margin:10px 0;background:#fff}td,th{border:1px solid #DCE8DC;padding:8px 9px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#EAF4E8}td:first-child,th:first-child{min-width:84px}section[hidden]{display:none}'
JS = '(()=>{const L=["ko","en","ja","zh-Hans","zh-Hant"],q=new URLSearchParams(location.search).get("lang")||location.hash.slice(1),n=(navigator.language||"").toLowerCase();let c=L.find(l=>l===q)||(/^zh/.test(n)?(/tw|hk|mo|hant/.test(n)?"zh-Hant":"zh-Hans"):L.find(l=>n.startsWith(l)))||"en";const s=l=>{document.documentElement.lang=l;for(const e of document.querySelectorAll("section[data-l]"))e.hidden=e.dataset.l!==l;for(const a of document.querySelectorAll("nav.l a"))a.hash==="#"+l?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current");document.title=document.querySelector("section[data-l=\\""+l+"\\"] h1").textContent};s(c);addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(L.includes(h)){s(h);scrollTo(0,0)}})})()'
tab = lambda h, r: '<table><tr>' + ''.join(f'<th>{x}</th>' for x in h) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in x) + '</tr>' for x in r) + '</table>'
p = lambda s: f'<p>{s}</p>' if s else ''
KINDS = ('privacy', 'terms', 'support')
def body(l, kind):
    d = T[l]; P = d['p']; e = lambda k: d[f'{k}_{ED}']
    if kind == 'privacy':
        S = [p(d['sum']), tab(P['th'], d['rows'] + [e('step')]), tab(P['th2'], d['out'] + ([d['out_web']] if ED == 'web' else [])) + p(d['note']) + p(e('os')), p(P['noad']), p(P['noiap']), p(e('keep')), p(d['kid']), p(d['right']), p(d['safe']),
             ''.join(f'<h3>{a}</h3>' + p(c) for a, c in P['reg']) + p(d['regloc']) + p(P['other']), p(P['contact']), p(P['chg'])]
        assert len(S) == len(P['h']); b = ''.join(f'<h2>{h}</h2>{s}' for h, s in zip(P['h'], S))
    elif kind == 'terms':
        v = {'*free': d['free'], '*items': d['items'], '*iap': d['iap'], '*ad': d['ad'], '*save': d['save'], '*safe': d['play'], '*dont': d['dont'], '*own': d['own']}
        b = ''.join(f'<h2>{i}. {h}</h2>' + p(v.get(s, s)) for i, (h, s) in enumerate(d['t'], 1))
    else:
        b = ''.join(f'<h2>{q[0]}</h2>' + p(q[2] if ED == 'app' and len(q) > 2 else q[1]) for q in d['q']) + f'<h2>{d["t"][-1][0]}</h2>' + p(d['mail'] + ': {MAIL}') + p(d['mailnote'])
    h = f'<h1>{d["name"]} {d["nav"][KINDS.index(kind)]}</h1>' + (p(f'{d["eff"]}: {EFF}') if kind != 'support' else '')
    h = (h + b).replace('{N}', d['name']).replace('{OP}', OP).replace('{MAIL}', MAIL)
    assert not re.search(r'\{[A-Z]+\}|\*(free|items|iap)', h); return h
def page(kind):
    sec = ''.join(f'<section data-l="{l}" lang="{l}"><nav>' + ''.join(f'<a href="{f}.html#{l}"' + (' aria-current="page"' if f == kind else '') + f'>{t}</a>' for f, t in zip(KINDS, T[l]['nav'])) + f'</nav>{body(l, kind)}</section>\n' for l in LN)
    return f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{T["ko"]["name"]}</title><style>{CSS}</style></head><body><main><nav class="l">' + ''.join(f'<a href="#{l}" lang="{l}">{t}</a>' for l, t in LN.items()) + f'</nav>{sec}</main><script>{JS}</script></body></html>\n'
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k in KINDS: open(os.path.join(OUT, f'{k}.html'), 'w', encoding='utf8').write(page(k))
    if len(sys.argv) > 3: open(sys.argv[3], 'w', encoding='utf8').write('// 자동으로 만든 파일. tools/legal/build.py 가 만들어요.\nexport const LEGAL: Record<string, Record<string, string>> = ' + json.dumps({l: {k: body(l, k) for k in KINDS} for l in LN}, ensure_ascii=False, indent=0) + ';\n')
    print('ok', ED)
