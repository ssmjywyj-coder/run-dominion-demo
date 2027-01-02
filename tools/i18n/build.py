"""글 표(strings.tsv 등)에서 js/strings.js 를 만들어요. 번체는 간체에서 바꿔요. pip: opencc"""
import json,os,re,opencc
D=os.path.dirname(os.path.abspath(__file__));cc=opencc.OpenCC('s2twp')
FIX=[('臺','台'),('隱私政策','隱私權政策'),('使用條款','服務條款'),('記錄','紀錄'),('設定中','設定中'),('鴨舌帽','棒球帽'),('小夥伴','夥伴'),('資訊','資訊'),('腊','臘'),('只紀錄','只記錄'),('暫停紀錄','暫停記錄')]
def tw(s):
  s=cc.convert(s)
  for a,b in FIX:s=s.replace(a,b)
  return s
def rows(f): return [l.rstrip('\n').split('|') for l in open(os.path.join(D,f),encoding='utf8') if l.strip()]
L=['ko','en','ja','zh-Hans','zh-Hant'];out={l:{} for l in L}
def put(k,v):
  assert len(v)==4,(k,v)
  holes=[set(re.findall(r'\{(\w+)',x)) for x in v]; assert all(h==holes[0] for h in holes),(k,holes)
  for l,x in zip(L,v+[tw(v[3])]): assert k not in out[l],k; out[l][k]=x
for r in rows('strings.tsv'): put(r[0],r[1:])
for r in rows('npc.tsv'): put('np_'+r[0],r[1:5]);put('ns_'+r[0],r[5:9])
N=rows('news.tsv')
for i,r in enumerate(N): put(f'nw_{i}',r)
js='/* tools/i18n/build.py 가 만들어요. 직접 고치지 마세요. */\nwindow.TEXT='+json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('"en":{','\n"en":{').replace('"ja":{','\n"ja":{').replace('"zh-Hans":{','\n"zh-Hans":{').replace('"zh-Hant":{','\n"zh-Hant":{')+';\n'
open(os.path.join(D,'../../js/strings.js'),'w',encoding='utf8').write(js);print(len(out['ko']),'keys')
