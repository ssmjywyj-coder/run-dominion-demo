# 스토어 글 만들기: python3 tools/store.py (opencc 필요) → store/*.md. 글자 수도 확인한다.
import os, sys, opencc
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); cc = opencc.OpenCC('s2twp')
S = {
'ko': dict(name='꽃걸음 - 걸은 길에 피는 정원', sub='걷기와 슬로우 러닝 산책 정원', short='걸은 길에 꽃이 피고, 같은 길을 다시 찾을수록 활짝 자라는 산책 정원이에요.',
 long='''걸은 길에 꽃이 피어요.

산책을 마치면 지도 위 내 길에 꽃이 피고, 지나온 자리가 꽃밭이 돼요. 다른 날 같은 길을 다시 걸으면 새싹이 봉오리, 꽃, 꽃무리로 자라요.

[빠르지 않아도 괜찮아요]
· 씨앗은 움직인 시간으로만 찾아요. 8분마다 하나, 하루 5개까지예요.
· 걷기와 슬로우 러닝을 똑같이 대해요. 빠르게 달려도 더 받지 않아요.
· 쉬는 날에도 꽃은 시들지 않아요.

[모으는 즐거움]
· 계절, 시간, 걷는 방식에 따라 만나는 꽃 24가지
· 산책과 정원 일로 모은 햇살로 얻는 정원 꾸미기 12가지
· 뽑기와 확률 상품은 없어요.

[내 길은 나만 봐요]
· 회원 가입이 없고, 걸은 길을 운영자에게 보내지 않아요.
· 출발과 도착 200m, 직접 숨긴 곳에는 꽃을 만들지 않아요.
· 언제든 내려받고 모두 지울 수 있어요.
· 지도 그림을 받을 때는 보고 있는 지역의 지도 조각 번호가 지도 회사로 전해져요.

[꼭 읽어 주세요]
· 만 14세 이상만 쓸 수 있어요.
· 걷는 동안 화면을 보지 말고 주변을 살펴 주세요.
· 의료나 훈련 조언을 드리지 않아요.
· 지금 버전에는 광고와 결제가 없어요.''', kw='산책,걷기,슬로우러닝,조깅,꽃,정원,꽃밭,걷기기록,산책기록,지도,힐링,식물,도감,동네산책,러닝기록'),
'en': dict(name='Petalpace: Walk & Grow Garden', sub='Flowers bloom where you walk', short='Flowers bloom along your walks and grow fuller each time you return.',
 long='''Flowers bloom where you walk.

When you finish a walk, flowers appear along your path on the map and the places you passed become flower beds. Walk the same way on another day and sprouts grow into buds, flowers and full bloom.

[No need to hurry]
· Seeds are found by moving time only: one every 8 minutes, up to 5 a day.
· Walking and slow running are treated the same. Going faster earns nothing extra.
· Flowers never wilt when you rest.

[Things to collect]
· 24 flowers to meet by season, time of day and the way you walk
· 12 garden decorations, traded for sunshine you gather from walks and garden tasks
· No draws and no items based on chance

[Your path is yours alone]
· No sign-up, and your paths are not sent to us.
· No flowers are made within 200 m of the start and end or in places you hide.
· Download or delete everything at any time.
· When map images load, the map company receives the tile numbers of the area you are viewing.

[Please read]
· You must be at least 14.
· Do not look at the screen while walking, and watch your surroundings.
· We do not give medical or training advice.
· This version has no ads and no purchases.''', kw='walk,walking,slow run,jogging,garden,flower,path,map,stroll,nature,calm,journal,tracker,bloom'),
'ja': dict(name='花あゆみ - 歩いた道に咲く庭', sub='散歩とスローランニングの庭づくり', short='歩いた道に花が咲き、同じ道をまた訪れるほど花いっぱいに育つ散歩の庭です。',
 long='''歩いた道に花が咲きます。

散歩を終えると、地図の道に花が咲き、通った場所が花壇になります。別の日に同じ道を歩くと、芽がつぼみ、花、満開へと育ちます。

【急がなくて大丈夫】
・種は動いた時間だけで見つかります。8分ごとに1個、1日5個までです。
・ウォーキングもスローランニングも同じ扱いです。速く走っても増えません。
・休んだ日も花は枯れません。

【集める楽しみ】
・季節、時間、歩きかたで出会う花24種類
・散歩と庭しごとで集めたひざしと交換する庭のかざり12種類
・くじや確率で決まる商品はありません。

【道を見るのは自分だけ】
・会員登録はなく、歩いた道を運営者に送りません。
・出発と到着の200m、ご自身で隠した場所には花を作りません。
・いつでもダウンロード、すべて削除ができます。
・地図を読み込むときは、表示中の地域の地図タイル番号が地図の会社に伝わります。

【必ずお読みください】
・14歳以上の方がご利用いただけます。
・歩きながら画面を見ず、周りに注意してください。
・医療やトレーニングの助言は行いません。
・このバージョンに広告と課金はありません。''', kw='散歩,ウォーキング,スローランニング,ジョギング,花,庭,花壇,地図,記録,癒し,植物,図鑑,さんぽ,歩く'),
'zh-Hans': dict(name='花步 - 走过的路会开花', sub='散步与慢跑的小花园', short='走过的路会开花，越常回到同一条路，花就开得越满的散步花园。',
 long='''走过的路会开花。

散步结束后，地图上的路线会开花，经过的地方会变成花圃。改天再走同一条路，新芽会长成花苞、花朵和花丛。

【不用着急】
· 种子只按活动时间寻找，每8分钟一颗，每天最多5颗。
· 散步和慢跑一视同仁，跑得快也不会多得。
· 休息的日子，花也不会枯萎。

【收集的乐趣】
· 按季节、时间和行走方式遇见24种花
· 用散步和花园小事积攒的阳光兑换12种花园装饰
· 没有抽奖，也没有按概率决定的商品。

【路线只有自己能看】
· 无需注册，路线不会发送给运营者。
· 起点和终点200米内以及你隐藏的地点不会生成花。
· 随时可以下载或全部删除。
· 加载地图时，地图公司会收到正在查看区域的图块编号。

【请务必阅读】
· 年满14周岁才能使用。
· 走路时不要看屏幕，请注意周围。
· 我们不提供医疗或训练建议。
· 此版本没有广告和购买项目。''', kw='散步,走路,慢跑,花,花园,花圃,地图,记录,治愈,植物,图鉴,步行,户外,路线'),
}
def hant(s):
    s = cc.convert(s)
    for a, b in [('運營者', '營運者'), ('檢視', '查看'), ('週歲', '歲'), ('200米', '200公尺'), ('記錄', '紀錄'), ('臺', '台')]: s = s.replace(a, b)
    return s
S['zh-Hant'] = {k: hant(v) for k, v in S['zh-Hans'].items()}
H = {'ko': ('이름', '부제', '짧은 소개', '긴 소개', '검색어'), 'en': ('Name', 'Subtitle', 'Short description', 'Full description', 'Keywords'), 'ja': ('名前', 'サブタイトル', '短い説明', '詳しい説明', 'キーワード'), 'zh-Hans': ('名称', '副标题', '简短说明', '完整说明', '关键词'), 'zh-Hant': ('名稱', '副標題', '簡短說明', '完整說明', '關鍵字')}
os.makedirs(os.path.join(root, 'store'), exist_ok=True)
for l, d in S.items():
    for k, n in dict(name=30, sub=30, short=80, kw=100, long=4000).items(): assert len(d[k]) <= n, (l, k, len(d[k]))
    h = H[l]; open(os.path.join(root, 'store', f'{l}.md'), 'w', encoding='utf8').write(f'# {h[0]} ({len(d["name"])}/30)\n{d["name"]}\n\n## {h[1]} ({len(d["sub"])}/30)\n{d["sub"]}\n\n## {h[2]} ({len(d["short"])}/80)\n{d["short"]}\n\n## {h[3]}\n{d["long"]}\n\n## {h[4]} ({len(d["kw"])}/100)\n{d["kw"]}\n')
print('ok')
