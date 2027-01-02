# 화면 글 만들기: python3 tools/i18n/build.py  (node, opencc 필요) → js/core/strings.js
import json, os, re, subprocess
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..', '..')
import opencc
cc = opencc.OpenCC('s2twp')
FIX = [('個人資訊', '個人資料'), ('隱私政策', '隱私權政策'), ('使用條款', '服務條款'), ('臺', '台'), ('週歲', '歲'), ('許可權', '權限'), ('檢視', '查看'), ('運營者', '營運者'), ('查詢我的位置', '尋找我的位置'), ('查詢自己的位置', '尋找自己的位置'), ('點選', '點按'), ('波斯菊', '大波斯菊'), ('白三葉', '白花三葉草'), ('最近8周', '最近8週'), ('散步記錄', '散步紀錄'), ('幫助與刪除記錄', '說明與刪除紀錄'), ('條款與幫助', '條款與說明'), ('所有記錄', '所有紀錄'), ('此記錄', '此紀錄'), ('沒有記錄', '沒有紀錄'), ('每公里用時', '每公里所需時間'), ('兌換', '兌換'), ('無痕模式', '無痕模式'), ('使用者', '使用者')]
def hant(s):
    s = cc.convert(s)
    for a, b in FIX: s = s.replace(a, b)
    s = re.sub(r'(?<=\d)米', '公尺', s).replace('米和終點', '公尺和終點')
    if s == '記錄': s = '紀錄'
    if s == '好的': s = '確定'
    return s.replace('“', '「').replace('”', '」')
rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ROWS}} from '{os.path.join(here, 'rows.js')}';console.log(JSON.stringify(ROWS))"]))
for k, v in rows.items():
    assert len(v) == 4 and all(v), k
    h = [sorted(re.findall(r'\{\w+\}', x)) for x in v]; assert all(x == h[0] for x in h), (k, h)
out = {l: {k: v[i] for k, v in rows.items()} for i, l in enumerate(['ko', 'en', 'ja', 'zh-Hans'])}
out['zh-Hant'] = {k: hant(v) for k, v in out['zh-Hans'].items()}
with open(os.path.join(root, 'js/core/strings.js'), 'w', encoding='utf8') as f:
    f.write('// 자동으로 만든 파일. tools/i18n/rows.js 를 고친 뒤 tools/i18n/build.py 를 돌려요.\nexport const STR = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
print(len(rows), '개 글 x 5개 언어')
