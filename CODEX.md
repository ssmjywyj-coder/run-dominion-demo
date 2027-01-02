# 코덱스에 붙여 넣을 그림 요청

지금 그림은 모두 코드(SVG)로 그려져 있어서 이대로도 쓸 수 있어요. 더 따뜻한 손그림으로 바꾸고 싶을 때만 아래 글을 그대로 붙여 넣어 주세요.

```
산책 게임 '꼬순마을(Kkosoon Village)'의 그림을 새로 그려 줘.

[공통]
- 장난감 마을 느낌의 그림책 그림. 굵은 남색 테두리(#24344D), 납작한 색, 둥근 모양.
- 색: 하늘 #BFE3F2, 잔디 #B4DF9F, 지붕 빨강 #E0533A, 노랑 #F2B134, 크림 #FFF6E3, 청록 #2E8F83.
- 모두 직접 새로 그릴 것. 다른 게임, 만화, 영화, 상표의 캐릭터나 로고를 닮지 않게 할 것.
- 글자, 숫자, 서명, 워터마크를 넣지 말 것. 사람 얼굴, 무기, 피, 무서운 표정 금지.
- 아프거나 굶거나 우는 강아지는 그리지 말 것. 빛은 왼쪽 위에서.
- 배경이 투명한 webp. 파일 하나에 그림 하나.

[1] 강아지 옆모습 24장, 1024x800, art/dog/{종류}_{색}.webp
  종류: beagle, corgi, shiba, poodle, dachshund, jindo, pom, retriever / 색: 0, 1, 2
  오른쪽을 보고 서서 웃는 모습. 빨간 목줄과 노란 방울. 발끝은 아래에서 40px 위, 몸 가운데가 그림 가운데.
  색 0·1·2 는 beagle(갈색/밝은 황토/짙은 갈색), corgi(주황/검정/크림), shiba(주황/검정/크림), poodle(갈색/흰색/회색), dachshund(적갈색/검정+황토/황토), jindo(흰색/황토/짙은 회색), pom(주황/흰색/검정), retriever(금색/검정/밤색)

[2] 강아지 얼굴 24장, 512x512, art/face/{종류}_{색}.webp
  [1]과 같은 강아지의 머리와 목. 네 변에서 20px 이상 떨어지게.

[3] 마을 물건, 512x640, art/town/{이름}.webp
  비스듬히 위에서 본 모습(가로:세로 2:1 칸). 바닥 가운데가 아래에서 120px 위.
  tree_round, tree_pine, tree_autumn, bench, home_red, home_blue, home_yellow, home_purple, home_teal, home_pink, lamp, mailbox, pond, bakery, swing, slide, seesaw, windmill, clock_tower, fountain

[4] 놀이터 친구 6장, 900x700, art/friend/{이름}.webp
  squirrel(도토리를 든 다람쥐), duck(물에 뜬 흰 오리), cat(기지개 켜는 회색 고양이), hedgehog(낙엽 속 고슴도치), turtle(느긋한 거북이), bear(빨간 목도리 곰). 모두 다정하게 웃는 얼굴.

[5] 앱 아이콘 1장, 1024x1024, art/icon.png (투명 금지, 모서리 둥글게 하지 않기)
  빨간 지붕 집 안에서 내다보는 주황색 코기 얼굴. 작은 크기에서도 알아보게 단순하게.

[6] 스토어 대표 그림 1장, 1024x500, art/feature.png
  왼쪽에 걷는 코기, 오른쪽에 집과 나무와 풍차가 있는 작은 마을. 글자 없음. 가운데 300px 은 비교적 비워 두기.
```

받은 그림을 넣으려면 `js/art.js`의 그리는 함수를 그림 파일로 바꾸는 일이 한 번 더 필요해요.
