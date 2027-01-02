"""스토어 글을 만들고 글자 수를 확인해요: python3 store/build.py"""
import os
D=os.path.dirname(os.path.abspath(__file__))
X={
'ko':dict(L=('이름','부제','짧은 소개','긴 소개','검색어'),n='꼬순마을',s='강아지와 걸으면 자라는 마을',b='강아지와 실제로 걸어 보세요. 걸은 만큼 마을에 집과 나무, 놀이터가 생겨요.',
 k='강아지,산책,걷기,마을,꾸미기,산책일기,힐링,반려견,개,GPS,지도,동네,푸들,시바,코기,귀여운,느긋한',
 l='''오늘도 강아지가 현관 앞에서 기다려요.

밖에서 실제로 걸으면 화면 속 강아지가 함께 걷고, 걸은 만큼 마을이 자라요. 250m마다 나무나 벤치가, 1km쯤이면 집이, 5km마다 놀이터가 생겨요.

■ 이런 걸 해요
- 강아지 8종과 털 색 3가지 중에서 골라 이름을 지어요.
- 마을에 생긴 것들의 자리를 내 마음대로 바꿔요.
- 걸은 동네는 지도에 산책 자리로 남고, 다시 걸으면 더 예뻐져요.
- 산책은 일기로 남아요.
- 놀이터에서 동물 친구와 놀고 소품 32가지를 모아요.
- 주말에는 가상 이웃들과 마을 잔치에 등불을 달아요.

■ 마음 편하게
- 빨리 걸을 필요가 없어요. 쉬는 날에도 강아지가 반겨 주고, 마을은 그대로예요.
- 걷는 동안에는 소리와 진동으로 알려 드려요. 화면 대신 주변을 봐 주세요.
- 탈것으로 이동한 거리는 세지 않아요.

■ 위치는 기기 안에만
- 회원 가입이 없어요. 위치와 걸은 길은 기기 안에만 저장하고 밖으로 보내지 않아요.
- 지도 그림은 OpenFreeMap에서 받아요.

광고와 결제가 없어요. 만 14세 이상만 쓸 수 있어요. 이웃과 강아지 친구는 모두 게임 속 가상 친구예요.
한국어, 영어, 일본어, 중국어(간체·번체)를 지원해요.'''),
'en':dict(L=('Name','Subtitle','Short description','Full description','Keywords'),n='Kkosoon Village',s='Walk your pup, grow a village',b='Take real walks with a cartoon pup. Houses, trees and playgrounds appear.',
 k='dog,walk,walking,puppy,village,cozy,diary,cute,pet,map,gps,stroll,town,decorate,relaxing,corgi,shiba',
 l='''Your pup is already waiting by the door.

Go for a real walk and the pup on your screen walks with you. The farther you stroll, the more your village grows: a tree or a bench every 250 m, a house at about 1 km, and a playground every 5 km.

WHAT YOU CAN DO
- Choose from 8 kinds of dogs with 3 coats each, and pick a name.
- Rearrange your village any way you like.
- Places you walk stay on your map as walking spots, and get prettier when you return.
- Every walk becomes a diary entry.
- Play with animal friends at the playground and collect 32 dress-up items.
- On weekends, hang lanterns at the village party with made-up neighbors.

EASY ON YOU
- No need to hurry. On rest days your pup still greets you and the village stays just as it was.
- Sound and vibration keep you posted, so you can watch your surroundings instead of the screen.
- Distance covered in vehicles is not counted.

YOUR LOCATION STAYS WITH YOU
- No sign-up. Your location and routes are saved only on your device and never sent out.
- Map images come from OpenFreeMap.

No ads and no purchases. For ages 14 and up. All neighbors and dog friends are fictional.
Available in Korean, English, Japanese, and Simplified and Traditional Chinese.'''),
'ja':dict(L=('名前','サブタイトル','短い紹介','詳しい紹介','キーワード'),n='コスンむら',s='わんことのおさんぽで育つ村',b='わんこと実際に歩くと、歩いた分だけ村に家や木、遊び場ができます。',
 k='犬,散歩,お散歩,ウォーキング,わんこ,子犬,村づくり,癒し,日記,かわいい,地図,GPS,のんびり,コーギー,柴犬,プードル',
 l='''今日もわんこが玄関で待っています。

外を実際に歩くと、画面のわんこも一緒に歩き、歩いた分だけ村が育ちます。250mごとに木やベンチ、1kmほどで家、5kmごとに遊び場ができます。

■ できること
- 8種類のわんこと3つの毛の色から選んで、名前をつけます。
- 村にできたものは、好きな場所に動かせます。
- 歩いた場所は地図にお散歩スポットとして残り、また歩くともっとすてきになります。
- おさんぽは日記に残ります。
- 遊び場で動物の友だちと遊び、32種類のアイテムを集めます。
- 週末は架空のおとなりさんと、村のお祭りで灯りをともします。

■ のんびりで大丈夫
- 速く歩く必要はありません。お休みの日もわんこがお出迎え、村もそのままです。
- 歩いている間は音と振動でお知らせします。画面ではなく、まわりを見てください。
- 乗り物で移動した距離は数えません。

■ 位置情報は端末の中だけ
- 会員登録はありません。位置情報と歩いた道は端末の中だけに保存し、外へ送りません。
- 地図の画像はOpenFreeMapから受け取ります。

広告も課金もありません。14歳以上の方が対象です。おとなりさんとわんこの友だちは、すべて架空です。
韓国語、英語、日本語、中国語(簡体字・繁体字)に対応しています。'''),
'zh-Hans':dict(L=('名称','副标题','简短介绍','详细介绍','关键词'),n='摇尾村',s='和小狗散步，村子慢慢长大',b='和小狗一起真实散步，走多少，村子里就多出多少房子、树和游乐场。',
 k='小狗,散步,走路,遛狗,村子,布置,日记,治愈,可爱,宠物,地图,GPS,悠闲,柯基,柴犬,贵宾犬',
 l='''今天小狗也在门口等着你。

到外面真实地走一走，画面里的小狗会和你一起走，走多少，村子就长多少。每250米来一棵树或一张长椅，大约1公里有一座房子，每5公里有一座游乐场。

■ 你可以
- 从8种小狗和3种毛色中选择，并取个名字。
- 随心调整村子里物品的位置。
- 走过的地方会作为散步点留在地图上，再次走过会更漂亮。
- 每次散步都会写进日记。
- 在游乐场和动物朋友玩耍，收集32件装扮。
- 周末和虚拟邻居一起在村庄聚会上挂灯笼。

■ 轻松自在
- 不用走得快。休息日小狗照样欢迎你，村子也保持原样。
- 走路时用声音和振动提醒，请看周围，不要看屏幕。
- 乘坐交通工具的距离不计算。

■ 位置只留在设备里
- 无需注册。位置和路线只保存在设备里，不会发送出去。
- 地图图像来自OpenFreeMap。

没有广告，也没有购买项目。适合14岁及以上用户。邻居和小狗朋友均为虚构。
支持韩语、英语、日语、简体中文和繁体中文。'''),
}
import opencc
cc=opencc.OpenCC('s2twp');fx=lambda s:cc.convert(s).replace('臺','台').replace('記錄','紀錄').replace('關鍵詞','關鍵字')
X['zh-Hant']={k:(tuple(map(fx,v)) if isinstance(v,tuple) else fx(v)) for k,v in X['zh-Hans'].items()}
for l,d in X.items():
  for k,m in (('n',30),('s',30),('b',80),('k',100),('l',4000)): assert len(d[k])<=m,(l,k,len(d[k]))
  open(f'{D}/{l}.md','w',encoding='utf8').write('\n\n'.join(f'## {t}\n\n{d[k]}' for t,k in zip(d['L'],'nsblk'))+'\n');print(l,[len(d[k]) for k in 'nsbkl'])
