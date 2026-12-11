/* CITYNET companions: pure local state and authored reactions. No DOM or network. */
(function(){
'use strict';
const VERSION=1,HOUR=3600000,OFFLINE_CAP=2*HOUR;
const METRICS=['satiety','energy','trust','calm'];
const ACTIONS={one:['cake','talk','play','curtain','rest'],omega:['feed','call','quiet','explore','rest']};
const START={
 one:{satiety:67,energy:70,trust:38,calm:66,caption:'병실의 흰 커튼이 조금 들렸다 내려앉습니다. 아이는 책 위에 얹은 긴 소매를 걷고 문 쪽을 봅니다. “왔어? 거기 서 있지 말고 들어와.”'},
 omega:{satiety:56,energy:62,trust:18,calm:52,caption:'낙수 소리 아래에서 거대한 검은 몸이 천천히 방향을 바꿉니다. 두개골 아래로 돌아온 메아리와 가까워진 체온을 가려 듣는 동안, 긴 꼬리 끝이 물 위에 좁은 선을 남깁니다.'}
};
const finite=(value,fallback,min=0,max=100)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const clock=(value,fallback)=>finite(value,fallback,0,8640000000000000);
const V=(text,delta)=>({text,delta});
const low=(s,text,normal)=>s.energy<24?text:normal;
const full=(s,text,normal)=>s.satiety>86?text:normal;
const food=(satiety,energy,trust,calm)=>(s)=>s.satiety>86?{satiety:2,energy:0,trust:trust*.5,calm:Math.min(calm,1)}:{satiety,energy,trust,calm};
const activity=(energy,trust,calm)=>(s)=>s.energy<24?{energy:1,trust:1,calm:3}:{energy,satiety:-1.5,trust,calm};
const CATALOG={
 one:{
  cake:[
   V(s=>full(s,'아이는 남은 케이크를 보고 포크를 접시 옆에 내려놓습니다. “지금은 이만큼이면 충분해. 저건 조금 있다가 먹을래.”','딸기가 얹힌 쪽을 자기 앞으로 돌린 뒤, 아이가 작은 한 조각을 잘라 듭니다. “잠깐. 제일 예쁜 부분부터 먹으면 아깝잖아.” 말과 달리 포크는 이미 그쪽으로 향합니다.'),food(17,2,1.8,3)),
   V(s=>full(s,'케이크를 한 번 더 권하자 아이가 흰 소매로 접시 가장자리를 감쌉니다. “다 먹었다는 뜻은 아니고, 지금은 그만 먹겠다는 뜻.” 남은 조각은 손이 닿는 곳에 그대로 둡니다.','포크 끝에 묻은 크림을 본 아이가 접시를 조금 가까이 당깁니다. 달다는 말보다 먼저 “이거 어디서 가져왔어?”라는 질문이 나옵니다. 다음에도 같은 맛을 알아볼 생각인지 딸기 옆의 시트까지 천천히 먹습니다.'),food(15,3,2,4)),
   V(s=>full(s,'아이가 케이크 상자의 뚜껑을 반쯤 덮습니다. “버리지는 말고. 나중에 찾으면 없다고 하기 없기.” 접시를 치우려는 쪽에서 한 번 더 손을 떼지 않습니다.','접시에 놓인 조각의 크기를 보더니 아이가 포크로 경계를 조금 고칩니다. “이 정도면 한 입이라고 해도 되겠지.” 원하는 만큼 나눈 뒤에야 먹기 시작하고, 탁자 아래로 내려가 있던 발도 편하게 둡니다.'),food(19,1,1.5,2)),
   V(s=>full(s,'아이는 딸기 하나만 골라 먹고 포크를 내려놓습니다. “케이크는 도망 안 가잖아.” 남은 조각의 좋은 쪽이 눌리지 않도록 덮개를 살짝 띄워 둡니다.','아이가 흘러내리는 소매를 접어 올리고 케이크를 받습니다. 처음에는 작은 조각을 집었지만 맛을 본 뒤 다음 조각은 조금 커집니다. 먹는 동안만큼은 곁에 놓인 일정표를 뒤집어 둡니다.'),food(16,2,1.6,5)),
   V(s=>full(s,'상자를 다시 열어 보던 아이가 가볍게 고개를 젓습니다. “한 입 더 먹으면 맛있는 것도 귀찮아질 것 같아.” 대신 다음에 먹을 때 쓸 포크를 상자 옆에 가지런히 둡니다.','케이크를 받은 아이가 먼저 접시가 차가운지 손끝으로 확인합니다. “에디가 보면 식사부터 하라고 하겠네.” 그렇게 말하면서도 크림이 없는 가장자리부터 조용히 한 입 베어 먹습니다.'),food(14,3,1.2,4))
  ],
  talk:[
   V(s=>s.trust<35?'아이는 펼쳐 둔 책을 바로 덮지 않습니다. 대답은 하지만 책갈피를 만지는 손이 조금 바쁘고, 질문을 하나 돌려준 뒤에는 먼저 말을 덧붙이지 않습니다.':'아이가 책갈피를 끼우고 책을 무릎 위로 내립니다. “오늘은 나한테 무슨 일 있었는지부터 묻지 말고, 네 이야기부터 해 봐.” 듣는 동안 포개 두었던 긴 소매의 끝이 조금 풀립니다.',{energy:-1,trust:3.2,calm:4}),
   V(s=>s.calm<35?'아이는 말이 길어지기 전에 관자놀이를 가볍게 짚습니다. “듣고는 있어. 조금만 천천히 말해 줘.” 대화를 끊지는 않고 의자를 더 가까이 가져오라고 짧게 손짓합니다.':'창밖을 보던 아이가 고개만 조금 돌립니다. 방금 지나간 작은 이야기를 끝까지 듣고 나서야 “그건 왜 그렇게 했어?” 하고 묻습니다. 정답을 기다리는 말투는 아닌데 쉽게 넘어가 줄 생각도 없어 보입니다.',{energy:-.7,trust:2.8,calm:5}),
   V(s=>s.trust>70?'아이가 옆자리에 놓인 물건을 먼저 치웁니다. “다른 사람들은 다 나한테 하고 싶은 말부터 하던데.” 잠깐 말을 멈췄다가, 그래서 지금 무슨 이야기를 듣고 싶은지는 아직 정하지 못했다고 덧붙입니다.':'질문을 받은 아이가 물컵을 들었다가 다시 내려놓습니다. “그건 조금 생각해 보고 대답할래.” 다른 이야기로 넘어가면서도 질문을 잊지 않았다는 듯 손가락으로 탁자를 한 번 짚습니다.',{energy:-1.2,trust:3.5,calm:3}),
   V(s=>s.energy<30?'아이는 낮은 목소리로 짧게 대답하다가 이불을 조금 끌어옵니다. “졸린 건 맞는데, 가라는 뜻은 아니야.” 눈을 감은 뒤에도 대화가 끊기면 어느 대목까지 말했는지 조용히 되묻습니다.':'아이는 에드윈이 두고 간 일정표를 접어 옆으로 밀어 둡니다. “그 이야기 말고 다른 것.” 조금 까다롭게 소재를 고른 뒤에는 중간에 끼어들지 않고 마지막 문장까지 듣습니다.',{energy:-.5,trust:2.5,calm:6}),
   V(s=>s.trust<45?'아이는 말을 듣다가 한 번 작게 웃고는 곧 컵 손잡이를 고쳐 잡습니다. 먼저 웃었다는 사실을 설명하지 않고, 방금 말에서 궁금했던 부분 하나만 다시 묻습니다.':'이야기 끝에서 아이가 잠깐 말을 고릅니다. “나도 그랬던 적 있어.” 길게 설명할 것처럼 시작했다가 사소한 부분 하나만 들려주고, 나머지는 다음 질문이 올 자리에 남겨 둡니다.',{energy:-1,trust:3,calm:4.5})
  ],
  play:[
   V(s=>low(s,'아이는 작은 종을 한번 바라보고 손을 내립니다. “오늘은 소리 안 나게 놓는 것부터 어려울 것 같아.” 종은 치우지 않고 다음에 닿기 편한 곳으로만 조금 옮깁니다.','탁자 위의 작은 종이 천천히 떠오릅니다. 아이는 종을 울리지 않고 내려놓으려다 마지막 순간에 작은 소리를 내고, 웃는 대신 “그건 연습이었어” 하고 자리를 다시 맞춥니다.'),activity(-6,2.3,3)),
   V(s=>low(s,'접힌 종이를 움직이려던 아이가 고개를 낮춥니다. “지금 하면 잘 안 될 것 같아.” 대신 무슨 모양으로 접을지 골라 달라며 종이를 탁자 가까이 밀어 둡니다.','접은 종이 한 장이 손을 대지 않았는데도 탁자 위를 가로지릅니다. 아이가 반대편에 빈 컵을 놓고 “저기까지만”이라고 선을 정합니다. 종이가 조금 비켜나가자 이번에는 컵을 옮기지 않고 다시 시도합니다.'),activity(-7,2.7,2)),
   V(s=>low(s,'물컵에 시선을 맞추던 아이가 먼저 자기 이마를 짚습니다. “컵 말고 내가 좀 쉬어야겠는데.” 탁자 위의 물건들이 움직이지 않는 것을 확인한 뒤 등을 편하게 기댑니다.','물컵 위로 물방울 몇 개가 따로 떠오릅니다. 아이는 물방울을 오래 붙잡지 않고 컵 안으로 돌려보낸 뒤, 남은 작은 파문을 함께 보라고 가리킵니다. “높이 올리는 것보다 안 흘리는 게 더 성가셔.”'),activity(-8,2.4,2)),
   V(s=>low(s,'아이는 작은 블록들을 세어 보다가 정렬만 해 둡니다. “지금은 안 무너뜨리는 쪽이 이긴 걸로 할래.” 놀이를 끝내는 대신 다음에 놓을 자리를 남겨 둡니다.','작은 블록 하나가 이웃한 블록 위로 아주 느리게 올라갑니다. 아이는 균형이 맞기 직전 손가락을 움찔했다가, 실제로는 손을 쓰지 않았다는 듯 소매 안으로 숨깁니다. 쌓인 높이보다 무너지지 않은 자리를 더 오래 봅니다.'),activity(-5.5,2.1,4)),
   V(s=>low(s,'아이는 굴릴 동전 대신 빈 손바닥을 보여 줍니다. “이번엔 구경하는 쪽 할래.” 물건을 먼저 움직이지 않고 탁자 위에 팔꿈치가 닿지 않게 자리를 비워 줍니다.','동전 하나가 탁자 가장자리에서 돌아가다가 허공에서 잠깐 멎습니다. 아이는 오래 보여 주려 하지 않고 접시 위로 내려놓습니다. “떨어지기 전에 잡은 거니까, 이번 건 봐줘.”'),activity(-6.5,2.6,3))
  ],
  curtain:[
   V((s,c)=>c.curtainClosed?'커튼이 닫히자 아이가 손등으로 가리던 눈가를 드러냅니다. “그 정도면 돼. 완전히 밤처럼 만들지는 말고.” 천 사이로 남은 가느다란 빛을 확인하고 나서야 어깨를 내립니다.':'커튼을 조금 열자 아이가 바로 창밖부터 보지는 않습니다. 밝음에 익숙해질 때까지 고개를 낮췄다가 건물 사이의 빛을 확인합니다. “오늘은 저쪽이 먼저 밝네.”',(s,c)=>({energy:1,trust:1.2,calm:c.curtainClosed?8:4})),
   V((s,c)=>c.curtainClosed?'빛이 가려지는 동안 아이는 읽던 페이지에 손가락을 끼워 둡니다. “읽는 건 그만두겠다는 뜻 아니야.” 눈을 조금 쉬게 한 뒤 책을 무릎 위에 내려놓습니다.':'커튼 사이가 벌어지자 흰 소매에 창틀의 그림자가 생깁니다. 아이가 팔을 조금 움직여 그림자를 피해 보다가 그대로 둡니다. “여기까지만 열어 두자.”',(s,c)=>({energy:.8,trust:1,calm:c.curtainClosed?7:3.5})),
   V((s,c)=>c.curtainClosed?'방이 조금 어두워지자 아이가 침대 곁의 작은 물건들을 다시 확인합니다. “다 보이네. 괜찮아.” 물컵의 위치까지 짚고 편하게 기대앉습니다.':'바깥 빛이 들어오자 아이는 유리창에 비치던 자기 얼굴보다 먼 쪽을 봅니다. 커튼을 더 열라는 말은 하지 않고, 지금 생긴 틈에서 볼 수 있는 풍경을 천천히 고릅니다.',(s,c)=>({energy:1.3,trust:1.1,calm:c.curtainClosed?8.5:4})),
   V((s,c)=>c.curtainClosed?'아이의 드러난 녹안 위로 지나가던 밝은 선이 사라집니다. “아까부터 조금 거슬리긴 했어.” 먼저 말하지 않았던 이유까지 설명하지는 않고 소매를 끌어 손등을 덮습니다.':'커튼을 열면서 생긴 바람에 앞머리 끝이 조금 움직입니다. 아이는 눈을 덮은 머리카락을 손으로 정리하고, 같은 빛이 책의 어느 페이지에 닿는지 살펴봅니다.',(s,c)=>({energy:1,trust:1.4,calm:c.curtainClosed?9:3})),
   V((s,c)=>c.curtainClosed?'커튼이 멎은 뒤에도 천 끝이 한 번 더 흔들립니다. 아이는 그 움직임을 보다가 “이제 조금 조용해 보인다” 하고 말합니다. 소리가 줄어든 것은 아니지만 탁자를 만지던 손은 덜 바빠집니다.':'밝아진 방을 둘러본 아이가 창가 의자를 손끝으로 가리킵니다. “거기 앉으면 저 건물이 더 잘 보여.” 직접 일어나지는 않고 커튼 틈의 방향만 조금 확인합니다.',(s,c)=>({energy:1.1,trust:1.2,calm:c.curtainClosed?7.5:4.5}))
  ],
  rest:[
   V((s,c)=>c.resting?'아이가 베개를 한 번 뒤집고 이불을 허리까지 당깁니다. “쉬는 동안은 일정 얘기하지 말자.” 물컵이 손닿는 곳에 있는 것을 확인한 뒤 천천히 눈을 감습니다.':'아이의 손이 먼저 이불 밖으로 나옵니다. 눈을 뜨자마자 일어나지는 않고 방의 밝기를 확인합니다. “얼마나 쉬었어?”', (s,c)=>c.resting?{energy:2,calm:7,trust:1}:{calm:1}),
   V((s,c)=>c.resting?'아이는 책갈피를 넣은 책을 엎어 두지 않고 곁에 세웁니다. “나중에 어디까지 읽었는지 물어봐.” 팔 아래의 옷감을 정리한 뒤 몸의 무게를 베개에 맡깁니다.':'아이가 책등에 손을 댔다가 아직 펼치지는 않습니다. 이불 아래에서 발을 조금 움직이고, 곁에 사람이 있는지 목소리보다 먼저 확인합니다.', (s,c)=>c.resting?{energy:2.5,calm:6,trust:.8}:{energy:.5,calm:1}),
   V((s,c)=>c.resting?'아이가 침대 곁 의자를 보고 잠깐 말을 멈춥니다. “곁에 있어도 되는데, 계속 보고 있지는 말고.” 그렇게 말한 뒤 얼굴을 조금 옆으로 돌리고 어깨의 힘을 풉니다.':'아이의 눈꺼풀이 천천히 들립니다. 옆자리부터 확인한 뒤 “정말 계속 보고 있었던 건 아니지?” 하고 작게 묻지만, 대답을 재촉할 만큼 목소리가 크지는 않습니다.', (s,c)=>c.resting?{energy:2,calm:6.5,trust:1.4}:{calm:1.5}),
   V((s,c)=>c.resting?'머리카락이 목에 걸리지 않게 빼낸 아이가 한동안 말없이 눕습니다. “조금만 눈 감고 있을게.” 잠이 들었는지는 알기 어렵지만 이불을 잡은 손가락은 천천히 느슨해집니다.':'아이는 몸을 일으키기 전에 손가락부터 폈다 쥡니다. “바로 뭘 하지는 말고.” 잠깐 더 앉아 있을 시간을 남기고 베개를 등 쪽으로 옮깁니다.', (s,c)=>c.resting?{energy:3,calm:6,trust:.7}:{calm:2}),
   V((s,c)=>c.resting?'아이가 옆에 놓인 일정표를 안 보이는 방향으로 돌려놓습니다. “지금은 아무 약속 없는 걸로.” 돌아갈 물건들의 자리를 한 번 훑고 이불 속으로 손을 넣습니다.':'아이는 돌아놓았던 일정표를 곧바로 다시 펴지 않습니다. 물컵을 한 모금 마신 뒤에야 “이제 무슨 얘기 하던 중이었지?” 하고 묻습니다.', (s,c)=>c.resting?{energy:2.2,calm:7.5,trust:1}:{energy:.3,calm:1})
  ]
 },
 omega:{
  feed:[
   V(s=>full(s,'맨 이터는 놓인 먹이의 열을 확인하고도 바로 움직이지 않습니다. 턱 아래를 한 번 낮췄다가 몸을 뒤쪽으로 물려, 남은 먹이와 가까워진 체온 사이에 거리를 둡니다.','놓인 고기 쪽으로 거대한 머리가 천천히 내려옵니다. 먹이를 거두는 짧은 동작 뒤에 물결이 퍼지고, 다 먹은 후에도 빈자리를 향해 한 번 더 낮은 소리가 돌아갑니다.'),food(20,2,1.1,3)),
   V(s=>full(s,'강철 조각이 놓인 소리에 두개골이 조금 돌아갑니다. 거친 턱은 닫힌 채이고, 발톱 하나가 물속의 조각을 자기 쪽으로 밀어 두기만 합니다.','강철 조각이 바닥에 닿는 소리를 따라 턱의 방향이 바뀝니다. 단단한 것이 입 안에서 뒤틀리는 소리가 잠깐 들리고, 거구는 먹이가 있던 자리보다 손이 물러난 쪽의 열을 더 오래 확인합니다.'),food(15,1,1.3,2)),
   V(s=>full(s,'새 먹이의 냄새가 퍼져도 검은 몸은 서두르지 않습니다. 긴 꼬리가 물길을 한 번 가른 뒤 멎고, 턱 가까이 가져간 작은 부분만 삼킨 채 나머지는 그대로 둡니다.','먹이의 냄새가 닿자 앞다리에 실렸던 무게가 이동합니다. 맨 이터는 단숨에 거리를 줄였다가 먹이를 삼킨 뒤 다시 낮은 자세로 돌아갑니다. 허기가 완전히 사라지지는 않았지만, 추가 움직임을 쫓는 소리는 조금 줄어듭니다.'),food(23,2,1,4)),
   V(s=>full(s,'맨 이터는 먹이가 놓인 위치를 소리로 짚은 뒤 머리를 다른 쪽으로 돌립니다. 익숙한 낙수가 한 번 더 떨어지고도 입은 열리지 않습니다.','먹이를 내려놓고 떨어지는 발소리에 맞춰 맨 이터의 머리가 움직입니다. 손이 멀어진 것을 확인한 뒤에야 입을 낮추고, 삼킨 다음에는 빈 바닥의 냄새를 짧게 더듬습니다.'),food(18,3,1.6,4)),
   V(s=>full(s,'먹이를 건드리는 대신 거구가 조금 더 깊은 물가로 이동합니다. 남겨진 것을 버리지는 않았지만, 다가오라는 몸짓도 없습니다.','바닥에 놓인 먹이와 주변의 체온을 번갈아 가늠하던 맨 이터가 움직입니다. 커다란 턱이 닫히는 동안 등 가시가 짧게 들썩이고, 먹고 난 뒤에는 긴 몸을 돌려 물결이 가라앉을 자리를 찾습니다.'),food(21,1,1.2,3.5))
  ],
  call:[
   V(s=>s.trust<30?'이름을 부르는 목소리에 검은 두개골이 낮게 돌아옵니다. 말로 답하지 않고 짧은 소리를 내어 거리를 확인하며, 앞발은 여전히 몸을 밀어낼 수 있는 위치에 놓여 있습니다.':'익숙해진 목소리가 물소리 사이를 지나자 머리가 먼저 방향을 바꿉니다. 맨 이터는 한 번 낮게 울고 돌아오는 메아리를 듣습니다. 다가오지는 않지만 다른 통로로 몸을 돌리지도 않습니다.',{energy:-.7,trust:2.3,calm:2}),
   V(s=>s.calm<30?'호출이 닿자 턱 아래에서 짧고 거친 소리가 납니다. 등 가시의 긴장이 쉽게 풀리지 않고, 긴 꼬리는 가까워지는 발소리와 반대쪽으로 밀려 있습니다.':'이름보다 목소리의 높낮이에 반응하듯 턱이 조금 들립니다. 맨 이터는 소리가 온 쪽에 거대한 머리를 두고 한동안 움직이지 않습니다. 몸을 숨기던 물결이 멎을 때까지 답으로 들릴 말은 나오지 않습니다.',{energy:-1,trust:2,calm:2.5}),
   V(s=>s.trust>65?'익숙한 호출이 끝나기 전에 두개골이 이미 그 방향을 향합니다. 낮은 소리를 한 번 내고는 몸 가까이 감았던 꼬리를 조금 풀어 물 위에 놓습니다. 손을 대도 된다는 뜻인지는 여전히 분명하지 않습니다.':'낯익은 음절이 울리자 맨 이터는 다른 소리에서 잠깐 귀를 거둡니다. 가까운 체온과 멀어지는 발소리를 다시 가른 뒤, 턱을 물가에 낮춘 채 그 자리에 남습니다.',{energy:-.8,trust:2.8,calm:3}),
   V(s=>s.satiety<25?'목소리가 닿자 머리는 곧바로 돌아오지만, 반응이 향하는 것은 소리만이 아닙니다. 가까운 체온을 짚는 동작이 빠르고 입은 잠깐 열린 채 멎습니다.':'목소리에 섞인 호흡이 통로를 돌아오자 검은 몸이 반걸음 움직입니다. 앞발 하나를 다시 내려놓은 뒤에는 움직임을 보태지 않고, 물에 섞인 소리를 오래 듣습니다.',{energy:-.5,trust:2.1,calm:1.5}),
   V(s=>s.trust<45?'반복된 이름이 긴 통로에서 겹쳐 들립니다. 맨 이터는 실제 목소리가 있는 쪽을 가려 고개를 낮추고, 한 번 더 가까워지면 닿을 거리는 남겨 두지 않습니다.':'호출이 끝난 자리에 낮은 울림이 짧게 돌아옵니다. 뜻을 알아들을 수 있는 대답은 아니지만, 거대한 몸이 물러나지 않은 채 목소리의 위치를 다시 확인합니다.',{energy:-.6,trust:2.5,calm:2})
  ],
  quiet:[
   V('말과 발소리가 멎자 낙수의 간격이 다시 분명해집니다. 맨 이터는 물길 한쪽에 체중을 내려놓고, 서로 엉키던 소리가 나뉠 때까지 머리를 낮게 둡니다. 가까운 체온을 확인하는 짧은 동작만 남습니다.',{energy:2,trust:1.2,calm:8}),
   V('밝은 빛을 더 보태지 않고 거리를 두자 검은 비늘의 윤곽도 어둠에 섞입니다. 앞발이 조금 편한 위치로 옮겨지고, 꼬리 끝이 만들던 작은 파문이 잦아듭니다. 몸은 여전히 소리가 오는 쪽을 향해 있습니다.',{energy:2.5,trust:1.3,calm:9}),
   V('추가로 부르지 않자 거구의 반응도 조금 늦어집니다. 맨 이터는 턱을 물 위에 닿지 않을 만큼만 낮추고 멀리서 돌아오는 소리를 가려 듣습니다. 그대로 있는 시간이 길어져도 완전히 경계를 거둔 자세는 아닙니다.',{energy:1.5,trust:1,calm:7.5}),
   V('서두르지 않고 자리를 지키는 동안 맨 이터가 먼저 체중을 옮깁니다. 등 가시의 그림자가 벽에서 조금 낮아지고, 거친 호흡 사이의 간격이 길어집니다. 가까워지는 대신 같은 거리를 남겨 둡니다.',{energy:2,trust:1.5,calm:8.5}),
   V('물가의 작은 소리들만 남자 꼬리를 당겨 몸 옆에 정리하는 움직임이 보입니다. 맨 이터는 머리를 돌리지 않은 채 한동안 멎어 있습니다. 이 조용함이 끝나는 순간을 듣고 있는 것인지 쉽게 알 수 없습니다.',{energy:3,trust:1.1,calm:7})
  ],
  explore:[
   V(s=>low(s,'맨 이터는 옆 통로의 소리를 한번 가늠하고도 몸을 옮기지 않습니다. 대신 발톱을 조금 편한 자리에 놓고, 긴 꼬리가 지나갈 틈만 확인한 뒤 머리를 낮춥니다.','옆 통로에서 돌아온 소리가 평소와 다르자 거대한 머리가 낮아집니다. 맨 이터는 몸을 돌릴 공간부터 확인하고 천천히 물길을 따라갑니다. 긴 꼬리가 마지막 굽이를 지나갈 때까지 주변의 작은 진동을 놓지 않습니다.'),activity(-6,1.6,1)),
   V(s=>low(s,'머리를 들었던 맨 이터가 먼 수문의 진동만 다시 듣습니다. 통로로 나아가는 대신 턱을 낮춘 채 물이 지나가는 방향을 확인합니다.','먼 수문이 움직인 진동이 등과 발톱에 닿습니다. 맨 이터는 익숙한 길이 아직 열려 있는지 메아리를 보내 가늠하고, 물소리가 달라지는 자리에서 잠깐 멈춥니다. 돌아올 때의 방향을 확인한 뒤에야 다음 발을 놓습니다.'),activity(-5,1.4,2)),
   V(s=>low(s,'익숙하지 않은 냄새 쪽으로 머리가 돌아가지만 긴 몸은 그대로 남습니다. 잠깐 후에는 그 방향에서 오는 소리만 들으며 앞다리에 실린 무게를 조금 덜어 냅니다.','익숙하지 않은 냄새가 섞인 물길에 검은 몸이 길게 들어섭니다. 맨 이터는 열이 모이는 곳과 소리가 막히는 곳을 따로 확인합니다. 낯선 구간을 지나면서도 가까운 체온이 뒤따르는지는 다시 짚습니다.'),activity(-7,2,0)),
   V(s=>low(s,'발톱이 물가를 한번 긁었다가 멎습니다. 맨 이터는 좁은 틈으로 들어가지 않고, 그 안에서 되돌아오는 소리만 한동안 가려 듣습니다.','낮은 연결 통로 앞에서 맨 이터가 몸의 높이를 먼저 줄입니다. 등 가시가 천장에 닿기 전에 방향을 바꾸고, 더 넓게 돌아갈 수 있는 쪽을 확인합니다. 서둘러 힘으로 밀어붙이는 대신 긴 몸이 통과할 자리를 고릅니다.'),activity(-5.5,1.8,1.5)),
   V(s=>low(s,'고개를 들던 맨 이터가 물결이 가라앉을 때까지 기다립니다. 나갈 길을 버린 것은 아니지만, 지금은 긴 몸을 다시 움직일 만큼의 반응이 이어지지 않습니다.','낙수가 끊기는 구간을 지나자 몸의 움직임이 거의 들리지 않습니다. 맨 이터는 물이 얕은 곳과 깊은 곳을 가려 발을 옮기고, 굽이 뒤에서 한 번 낮게 울어 돌아오는 공간을 확인합니다.'),activity(-6.5,2.1,2))
  ],
  rest:[
   V((s,c)=>c.resting?'맨 이터가 긴 몸을 벽 가까이 낮춥니다. 꼬리가 물길을 막지 않는 방향으로 정리되고 턱은 앞발 사이의 낮은 위치에 머뭅니다. 쉬는 동안에도 낯선 소리가 나면 머리부터 조금 움직입니다.':'검은 두개골이 먼저 낮게 들리고 앞발에 천천히 무게가 실립니다. 맨 이터는 곧바로 이동하지 않고 물과 공기의 소리를 다시 구분합니다.',(s,c)=>c.resting?{energy:2,calm:7,trust:.5}:{calm:1}),
   V((s,c)=>c.resting?'굽이 안쪽에서 거구가 몸을 접는 느린 소리가 납니다. 등 가시는 벽에 눌리지 않을 만큼만 떨어져 있고, 물결이 멎은 뒤에는 호흡에 따라 몸통의 높이만 조금 달라집니다.':'물에 닿아 있던 꼬리 끝이 먼저 옮겨집니다. 맨 이터는 가까운 체온이 여전히 같은 자리에 있는지 가늠한 뒤, 턱 아래로 짧은 소리를 냅니다.',(s,c)=>c.resting?{energy:3,calm:6,trust:.6}:{energy:.4,calm:1}),
   V((s,c)=>c.resting?'발톱이 미끄러지지 않는 자리를 찾은 맨 이터가 앞다리에 싣던 무게를 줄입니다. 머리를 완전히 돌리지 않은 채 물길 쪽의 소리를 계속 듣습니다. 가까이 오라는 반응은 없습니다.':'앞다리의 관절이 천천히 펴지며 긴 몸이 조금 높아집니다. 쉬기 전과 달라진 소리가 없는지 확인하는 동안, 꼬리 끝은 아직 물속에 남아 있습니다.',(s,c)=>c.resting?{energy:2.5,calm:7.5,trust:.4}:{calm:1.5}),
   V((s,c)=>c.resting?'맨 이터는 밝음이 들지 않는 방향으로 머리를 낮춥니다. 몸을 둘러싼 물의 흐름이 일정해질 때까지 몇 번 자세를 고친 뒤, 한동안 더 큰 움직임을 보태지 않습니다.':'낮게 웅크렸던 몸에서 먼저 짧은 호흡이 나옵니다. 맨 이터는 머리를 들어 메아리 하나를 보낸 뒤에야 긴 꼬리의 방향을 바꿉니다.',(s,c)=>c.resting?{energy:2,calm:8,trust:.5}:{energy:.3,calm:1}),
   V((s,c)=>c.resting?'거대한 몸이 낮아지자 벽 위의 가시 그림자도 함께 내려갑니다. 맨 이터는 익숙한 낙수 소리와 가까이 남은 체온 사이에 머리를 두고 움직임을 거둡니다. 잠든 것인지 소리를 듣는 것인지는 쉽게 구별되지 않습니다.':'호흡에 맞춰 움직이던 몸통이 잠깐 멎습니다. 뒤이어 앞발이 옮겨지고, 검은 머리가 목소리가 있던 쪽을 다시 가늠합니다.',(s,c)=>c.resting?{energy:2.2,calm:6.5,trust:.7}:{calm:2})
  ]
 }
};
function mood(s){
 if(s.resting)return s.kind==='one'?'쉬는 중':'움직임을 거둔 상태';
 if(s.energy<25)return s.kind==='one'?'잠깐 기대고 싶은':'몸을 낮추는';
 if(s.satiety<25)return s.kind==='one'?'간식이 생각나는':'굶주림이 거센';
 if(s.calm<30)return s.kind==='one'?'두통이 거슬리는':'경계가 선명한';
 if(s.trust>75&&s.calm>65)return s.kind==='one'?'곁을 내주는':'익숙한 소리를 허용하는';
 if(s.energy>75&&s.satiety>60)return s.kind==='one'?'조금 심심한':'물길을 살피는';
 return s.kind==='one'?'느긋하게 머무는':'주변을 듣는';
}
function seed(kind,now){return ((Math.floor(now)%4294967296)^(kind==='one'?0x4f4e45:0x4f4d4547))>>>0||1;}
function create(kind,saved=null,now=Date.now()){
 kind=kind==='omega'?'omega':'one';
 now=clock(now,Date.now());
 const state={};
 function initialize(data,at){
  const valid=data&&typeof data==='object'&&!Array.isArray(data)&&(!data.kind||data.kind===kind)&&(data.version===undefined||data.version===VERSION);
  const source=valid?data:{};
  const base=START[kind];
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,{version:VERSION,kind,satiety:finite(source.satiety,base.satiety),energy:finite(source.energy,base.energy),trust:finite(source.trust,base.trust),calm:finite(source.calm,base.calm),actions:Math.floor(finite(source.actions,0,0,999999999)),resting:source.resting===true,lastAt:Math.min(clock(source.lastAt,at),at),curtainClosed:kind==='one'&&source.curtainClosed===true,lastAction:ACTIONS[kind].includes(source.lastAction)?source.lastAction:null,caption:typeof source.caption==='string'&&source.caption.length>0&&source.caption.length<=1200?source.caption:base.caption,mood:'',rng:Math.floor(finite(source.rng,seed(kind,at),0,4294967295)),lastPicks:{},actionCounts:{}});
  for(const action of ACTIONS[kind]){
   const last=source.lastPicks&&source.lastPicks[action];
   state.lastPicks[action]=Number.isInteger(last)&&last>=0&&last<CATALOG[kind][action].length?last:-1;
   state.actionCounts[action]=Math.floor(finite(source.actionCounts&&source.actionCounts[action],0,0,999999999));
  }
  state.mood=mood(state);
 }
 function evolve(at){
  const next=Math.max(state.lastAt,clock(at,Date.now()));
  const elapsed=Math.min(OFFLINE_CAP,Math.max(0,next-state.lastAt));
  const hours=elapsed/HOUR;
  if(hours>0){
   // Returning after a long absence costs at most two hours, never accumulated catch-up debt.
   const satietyFloor=Math.min(state.satiety,28);
   state.satiety=Math.max(satietyFloor,state.satiety-hours*(state.resting?1.25:2.2));
   if(state.resting){state.energy=finite(state.energy+hours*10,state.energy);state.calm=finite(state.calm+hours*4,state.calm);}
   else{state.energy=Math.max(Math.min(state.energy,30),state.energy-hours*1.5);state.calm=Math.max(Math.min(state.calm,35),state.calm-hours*.25);}
  }
  state.lastAt=next;state.mood=mood(state);return elapsed;
 }
 function select(action){
  const list=CATALOG[kind][action],previous=state.lastPicks[action];
  state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;
  const available=list.map((_,i)=>i).filter(i=>i!==previous);
  const index=available[Math.floor(state.rng/4294967296*available.length)];
  state.lastPicks[action]=index;return list[index];
 }
 function act(action,at=Date.now()){
  if(!ACTIONS[kind].includes(action))return {caption:state.caption,mood:state.mood,action:null,accepted:false};
  evolve(at);
  const before={...state};
  const context={wasResting:state.resting,resting:action==='rest'?!state.resting:((kind==='one'&&action==='curtain')||(kind==='omega'&&action==='quiet'))?state.resting:false,curtainClosed:kind==='one'&&action==='curtain'?!state.curtainClosed:state.curtainClosed};
  const variation=select(action);
  const delta=typeof variation.delta==='function'?variation.delta(before,context):variation.delta;
  const caption=typeof variation.text==='function'?variation.text(before,context):variation.text;
  for(const key of METRICS){const value=delta&&delta[key];if(typeof value==='number'&&Number.isFinite(value))state[key]=finite(state[key]+value,state[key]);}
  state.resting=context.resting;state.curtainClosed=context.curtainClosed;
  state.actions=Math.min(999999999,state.actions+1);state.actionCounts[action]=Math.min(999999999,state.actionCounts[action]+1);
  state.lastAction=action;state.caption=caption;state.mood=mood(state);
  const visualAction=((kind==='one'&&action==='play')||(kind==='omega'&&action==='explore'))&&before.energy<24?'wait':action;
  return {caption:state.caption,mood:state.mood,action,visualAction,accepted:true};
 }
 function tick(at=Date.now()){const elapsed=evolve(at);return {caption:state.caption,mood:state.mood,action:state.resting?'resting':'idle',elapsed};}
 function snapshot(){return {...state,lastPicks:{...state.lastPicks},actionCounts:{...state.actionCounts}};}
 function reset(at=Date.now()){const time=clock(at,Date.now());initialize(null,time);return snapshot();}
 initialize(saved,now);evolve(now);
 return {state,act,tick,snapshot,reset};
}
window.CityCompanionCare={revision:VERSION,create,actions:{one:ACTIONS.one.slice(),omega:ACTIONS.omega.slice()},offlineCapMs:OFFLINE_CAP};
})();
