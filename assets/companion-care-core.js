/* CITYNET companions: pure local state and authored reactions. No DOM or network. */
(function(){
'use strict';
const VERSION=2,HOUR=3600000,OFFLINE_CAP=2*HOUR;
const METRICS=['satiety','energy','trust','calm'];
const ACTIONS={one:['cake','talk','play','curtain','rest','walk','read','tea','stretch','wave','dance','window','paper','tidy','listen','sit'],omega:['feed','call','quiet','explore','rest','walk','echo','climb','swim','stalk','pounce','scent','shake','guard','coil','dig']};
const ACTIVE={one:['play','walk','stretch','dance'],omega:['explore','walk','climb','swim','stalk','pounce','dig']};
const LEVEL_XP=[0,35,85,150,240,360],MAX_XP=600;
const LEVEL_TITLES={one:['문 앞의 인사','다시 오는 목소리','함께 고른 시간','남겨 둔 옆자리','설명을 덜어 낸 사이','이어지는 방문'],omega:['낯선 체온','구별되는 발소리','물러나지 않는 거리','익숙해진 메아리','같은 물길의 흔적','남겨 두는 통로']};
const GAME_IDS={one:'stars',omega:'echo'};
const COLLECTIONS={
 one:[
  {id:'pressed_flower',name:'눌러 말린 꽃잎',description:'책장 사이에서 납작해진 작은 꽃잎. 아이는 부서질까 봐 손톱 대신 종이 모서리로 옮겼다.'},
  {id:'blue_ribbon',name:'푸른 리본',description:'포장 끝에 남아 있던 짧은 리본. 매듭을 풀어도 접혔던 자리는 아직 희다.'},
  {id:'paper_crane',name:'접은 종이 새',description:'한쪽 날개가 조금 높은 종이 새. 균형을 맞추겠다던 아이는 마지막 접힌 선을 그대로 남겼다.'},
  {id:'star_button',name:'별 모양 단추',description:'서랍의 바느질 상자에 있던 여분 단추. 어떤 옷의 단추인지는 아직 정하지 않았다.'},
  {id:'glass_bead',name:'옅은 유리 구슬',description:'바닥으로 굴러가지 않게 작은 접시에 담은 구슬. 창에서 들어오는 빛의 색이 가장자리에만 남는다.'},
  {id:'leaf_bookmark',name:'잎사귀 책갈피',description:'얇은 잎을 종이 사이에 끼워 둔 책갈피. 어느 페이지에 놓을지는 아이가 다시 고르기로 했다.'},
  {id:'silver_bell',name:'작은 은빛 종',description:'흔들면 맑은 소리가 나는 탁상 종. 소리를 내지 않고 옮기는 놀이에도 쓰인다.'},
  {id:'little_key',name:'작은 예비 열쇠',description:'물건함에서 나온 짧은 열쇠. 맞는 자물쇠를 찾지는 않았고, 지금은 리본 옆에 놓여 있다.'}
 ],
 omega:[
  {id:'smooth_stone',name:'물에 닳은 돌',description:'오래 흐르는 물에 모서리가 사라진 돌. 발톱에 닿아도 날카롭게 걸리지 않는다.'},
  {id:'brass_token',name:'찌그러진 황동 패',description:'배수구 밑에서 떠밀려 온 둥근 금속 패. 눌린 표면에는 출처를 정할 만한 흔적이 남지 않았다.'},
  {id:'old_brooch',name:'낡은 장신구',description:'녹슨 잠금쇠가 달린 작은 금속물. 줄리안이 기억하는 브로치와 같은 물건인지는 확인할 수 없다.'},
  {id:'dark_glass',name:'검게 흐린 유리',description:'물에 닳아 모서리가 무딘 유리 조각. 바닥에 놓으면 돌보다 높고 짧은 소리가 돌아온다.'},
  {id:'iron_ring',name:'굵은 쇠고리',description:'오래된 연결부에서 빠져나온 고리. 거대한 턱에 비하면 작지만, 들어 올릴 때 무게가 분명하다.'},
  {id:'pipe_tag',name:'배관 표찰',description:'휘어진 철사에 매달린 낡은 표찰. 흔들릴 때 내는 작은 소리로 다른 금속편과 구별된다.'},
  {id:'blue_shard',name:'푸른 타일 조각',description:'하수로 벽에서 떨어져 나온 타일. 색보다 매끈한 한 면과 거친 뒷면의 차이가 먼저 닿는다.'},
  {id:'rusted_coin',name:'녹슨 동전',description:'진흙 속에 박혔던 납작한 금속물. 물로 씻어도 눌린 무늬와 옛 출처는 돌아오지 않는다.'}
 ]
};
const OBJECTIVES={
 one:[
  {id:'one_greeting',title:'인사를 이어 놓기',text:'대화 2번, 손인사 1번, 케이크 1번을 함께 해 보세요.',needs:[['talk',2],['wave',1],['cake',1]]},
  {id:'one_room',title:'방 안의 다른 자리',text:'걷기 2번, 커튼 조절·앉기·휴식 각 1번으로 방 안에서 자리를 바꿔 보세요.',needs:[['walk',2],['curtain',1],['sit',1],['rest',1]]},
  {id:'one_pages',title:'책장 사이에 남긴 것',text:'독서와 종이 접기를 각각 2번 하고 발견물 2개를 모으세요.',needs:[['read',2],['paper',2],['$collection',2]]},
  {id:'one_stars',title:'흩어진 별을 따라서',text:'염동력 놀이 2번, 가벼운 춤 1번, 별 미니게임 1번을 마쳐 보세요.',needs:[['play',2],['dance',1],['$game',1]]},
  {id:'one_routine',title:'서두르지 않는 오후',text:'차·스트레칭·창가 보기·듣기·정리를 각각 1번 해 보세요.',needs:[['tea',1],['stretch',1],['window',1],['listen',1],['tidy',1]]},
  {id:'one_collection',title:'다시 펼칠 물건함',text:'발견물 8종과 별 미니게임 완료 3회를 채워 보세요. 이미 한 활동도 포함됩니다.',needs:[['$collection',8],['$game',3]]}
 ],
 omega:[
  {id:'omega_distance',title:'목소리와 거리를 익히기',text:'부르기 2번, 조용히 있기 1번, 먹이 주기 1번을 해 보세요.',needs:[['call',2],['quiet',1],['feed',1]]},
  {id:'omega_route',title:'돌아올 물길',text:'걷기 2번, 탐색·몸 웅크리기·휴식 각 1번으로 가까운 물길을 살펴보세요.',needs:[['walk',2],['explore',1],['coil',1],['rest',1]]},
  {id:'omega_trace',title:'겹치지 않는 흔적',text:'메아리 확인과 냄새 맡기를 각각 2번 하고 발견물 2개를 모으세요.',needs:[['echo',2],['scent',2],['$collection',2]]},
  {id:'omega_echo',title:'소리가 돌아오는 자리',text:'잠행 2번, 뛰어들기 1번, 메아리 미니게임 1번을 마쳐 보세요.',needs:[['stalk',2],['pounce',1],['$game',1]]},
  {id:'omega_passage',title:'몸이 지나갈 공간',text:'오르기·헤엄·물 털기·경계·파기를 각각 1번 해 보세요.',needs:[['climb',1],['swim',1],['shake',1],['guard',1],['dig',1]]},
  {id:'omega_collection',title:'물길이 돌려준 것들',text:'발견물 8종과 메아리 미니게임 완료 3회를 채워 보세요. 이미 한 활동도 포함됩니다.',needs:[['$collection',8],['$game',3]]}
 ]
};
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
Object.assign(CATALOG.one,{
 walk:[
  V(s=>low(s,'아이는 침대 가장자리까지 발을 내렸다가 잠깐 멎습니다. “멀리 가는 건 다음에. 지금은 여기서 일어나는 것까지만.” 바닥을 짚은 발은 곧바로 떼지 않습니다.','아이가 흰 환자복의 옆자락을 정리하고 일어섭니다. 침대에서 창가까지 천천히 걸어간 뒤 돌아올 길을 한번 보고, 의자 등을 잡은 손을 놓습니다.'),activity(-4,1.5,3)),
  V(s=>low(s,'의자 옆을 지나려던 아이가 손잡이에 손을 얹습니다. “잠깐만. 앉아 있는 동안 다음에 어디까지 갈지 정하자.” 길을 고르는 말은 이어져도 발을 재촉하지는 않습니다.','병실 안을 한 바퀴 도는 동안 아이의 백금빛 머리카락이 등 뒤에서 조용히 움직입니다. 탁자 앞에서는 걸음을 좁히고, 돌아와서는 처음보다 조금 먼 자리를 다음 출발점으로 골라 둡니다.'),activity(-4.5,1.4,3.5)),
  V(s=>low(s,'아이는 바닥을 한 번 보고 의자에 무게를 맡깁니다. “걸을 수 있느냐랑 지금 걷고 싶으냐는 다르거든.” 곁에 놓인 슬리퍼만 가지런히 맞춰 둡니다.',s.level>=4?'아이가 먼저 의자를 조금 밀어 통로를 냅니다. “오늘은 내가 앞에 갈게.” 보폭을 맞춰 주는지 확인하려는 말은 없이, 창가에 닿은 뒤에야 뒤를 돌아봅니다.':'아이가 침대 옆의 좁은 길로 한 발 내딛습니다. 먼저 잡아 주려는 쪽에는 손을 내밀지 않고, 필요한 순간에만 탁자 가장자리를 짚어 천천히 돌아옵니다.'),activity(-3.5,1.7,2.5))
 ],
 read:[
  V(s=>s.energy<30?'아이는 책을 눈높이까지 들었다가 무릎에 내립니다. “오늘은 한 쪽만 읽을래.” 책갈피를 미리 끼워 두고, 문장을 놓칠 때마다 같은 줄로 천천히 돌아옵니다.':'책을 펼친 아이가 접혀 있던 모서리를 손끝으로 폅니다. 곁에서 다음 장을 넘기려 하면 “아직” 하고 짧게 막고, 자기 속도로 마지막 줄까지 읽은 뒤 손을 뗍니다.',{energy:-1,trust:1.6,calm:4}),
  V(s=>s.level>=3?'아이가 읽던 대목에 손가락을 얹은 채 책을 조금 기울입니다. “이 부분은 네가 어떻게 읽는지 듣고 싶어.” 의견을 묻고도 자기 생각은 바로 보태지 않고 책등의 눌린 자리를 만집니다.':'아이는 책의 첫 장보다 가운데를 먼저 펼칩니다. 어느 부분부터 읽을지 정해 주려는 말에는 고개를 젓고, 이미 기억하는 문장 옆에 새 책갈피를 놓습니다.',{energy:-.8,trust:1.8,calm:3.5}),
  V('페이지를 넘길 때마다 긴 소매가 종이 끝에 살짝 걸립니다. 아이는 소매를 접어 올리고 책을 더 가까이 당깁니다. “방금 건 말하지 말아 봐. 여기까지 읽고 물을게.”',{energy:-1.2,trust:1.5,calm:4.5})
 ],
 tea:[
  V(s=>s.satiety>86?'아이는 찻잔을 받아도 바로 마시지 않습니다. “지금은 향만 맡아도 괜찮네.” 손바닥으로 잔의 온도를 확인하고, 식는 동안 쓸 받침을 조금 더 가까이 둡니다.':'아이가 잔의 손잡이를 잡았다가 한 번 놓습니다. 너무 뜨겁지 않을 때까지 기다린 뒤 작은 모금만 마시고, 찻잔이 놓일 자리에 있던 책을 옆으로 옮깁니다.',{energy:1.5,trust:1.4,calm:5}),
  V(s=>s.level>=4?'아이는 자기 잔을 받기 전에 맞은편 받침부터 비워 줍니다. “이번에는 식기 전에 앉아.” 정작 본인은 먼저 마시지 않고 잔 위에서 흩어지는 김을 한동안 봅니다.':'찻잔을 내려놓는 소리에 아이가 책에서 고개를 듭니다. “거기 말고 조금 안쪽에. 내가 또 건드릴 것 같아.” 자리를 고친 뒤에는 길어진 소매를 손목 위로 올려 둡니다.',{energy:1.2,trust:1.8,calm:4.5}),
  V('아이는 잔에 비친 밝은 부분을 한번 돌려 보고 마십니다. 맛을 물으면 대답부터 하지 않고 조금 더 생각하는 쪽을 택합니다. “다음에도 이걸로 할지는 한 잔 다 마신 뒤에 정할래.”',{energy:1,trust:1.5,calm:5.5})
 ],
 stretch:[
  V(s=>low(s,'팔을 올리던 아이가 중간에서 멈추고 손목만 천천히 돌립니다. “오늘은 이 정도.” 몸을 무리해서 펴는 대신 옷감이 당기던 어깨 자리를 고쳐 놓습니다.','아이가 손끝을 천천히 위로 뻗습니다. 환자복이 어깨에서 당기자 팔을 조금 낮춰 각도를 고치고, 이번에는 서두르지 않고 목과 손목까지 풀어 줍니다.'),activity(-2,1.1,4)),
  V(s=>low(s,'아이는 등을 세웠다가 다시 의자에 기대어 앉습니다. “시범은 못 보이겠는데, 손가락 정도는 괜찮아.” 접혀 있던 손을 하나씩 펴며 작은 동작으로 끝냅니다.','침대 옆에 선 아이가 발뒤꿈치에 실린 무게를 앞쪽으로 옮깁니다. 몇 번 반복한 뒤에는 의자를 가까이 끌어, 다음 동작을 앉아서 해도 되는 자리로 바꿉니다.'),activity(-2.5,1.2,3.5)),
  V(s=>low(s,'아이는 높이 올리려던 팔을 내려 소매부터 바로잡습니다. “잘 펴지는 날도 있고 아닌 날도 있지.” 더 해 보겠다는 말 없이 손목을 가볍게 움직입니다.','아이가 한쪽 팔을 앞으로 내밀고 손바닥을 천천히 폅니다. 소매 속에 숨어 있던 손가락이 드러나자 “생각보다 오래 같은 자세였네” 하고, 반대쪽도 같은 속도로 움직입니다.'),activity(-1.5,1,4.5))
 ],
 wave:[
  V(s=>s.trust<45?'아이의 손이 소매 밖으로 반쯤 나옵니다. 작은 인사를 돌려준 뒤에는 손을 바로 내리지 않고, 무슨 말을 먼저 할지 정할 동안 손끝만 느리게 접습니다.':'아이가 먼저 손을 들어 보입니다. 크게 흔들지는 않고 손목만 조금 움직인 뒤, 빈 의자를 가리키는 동작으로 자연스럽게 이어 갑니다.',{energy:-.2,trust:1.8,calm:2}),
  V('인사를 받은 아이가 읽던 책 위에 손가락을 끼워 둡니다. “봤어. 지금 가라는 인사 아니지?” 소매를 걷어 작은 손짓을 돌려주고, 아직 펼쳐 둔 페이지를 곁으로 밀어 놓습니다.',{energy:-.3,trust:1.6,calm:2.5}),
  V(s=>s.level>=4?'아이는 먼저 알아봤다는 듯 손가락 두 개만 살짝 듭니다. 그러고는 아무렇지 않게 책을 내려놓지만, 옆자리의 쿠션은 이미 탁자 쪽으로 치워져 있습니다.':'아이는 손을 흔들다가 흘러내린 소매를 다른 손으로 붙잡습니다. “이 옷은 이럴 때 꼭 내려오더라.” 인사를 다시 할 필요는 없다면서도 손목을 한 번 더 움직입니다.',{energy:-.2,trust:1.7,calm:2})
 ],
 dance:[
  V(s=>low(s,'박자를 따라 일어나려던 아이가 의자 끝에 다시 앉습니다. “발만 움직이는 것도 춤으로 쳐 줘.” 발끝으로 짧게 박자를 표시한 뒤, 다음 박자는 손가락으로 넘깁니다.','아이가 발끝으로 짧은 박자를 맞춥니다. 두어 걸음 뒤에는 환자복 자락을 밟지 않게 방향을 바꾸고, 오래 보여 주기 전에 작은 고개짓으로 끝을 정합니다.'),activity(-5,2,3)),
  V(s=>low(s,'아이는 박자에 맞춰 손목만 움직입니다. “오늘은 앉아서 할래.” 움직이지 않는 쪽 발은 의자 아래 편한 자리에 둔 채 마지막 박자만 살짝 두드립니다.','아이가 창가 앞의 빈 곳을 발로 가늠합니다. 한 번 돌아설 만큼의 공간만 남겨 두고 천천히 움직이다가, 머리카락이 어깨 앞으로 넘어오자 웃음 대신 손으로 치워 다음 박자를 잇습니다.'),activity(-4.5,2.1,3.5)),
  V(s=>low(s,'시작을 기다리던 아이가 먼저 고개를 젓습니다. “지금은 네 박자를 듣는 편이 낫겠어.” 탁자에 올린 손끝이 아주 작게 움직이는 것으로 참여를 대신합니다.',s.level>=4?'아이가 먼저 한 박자를 비워 둡니다. “이번엔 내가 맞추는 쪽.” 말처럼 순순히 따라가지는 않고 마지막 두 걸음은 자기 속도로 줄인 뒤, 어느 쪽이 먼저 틀렸는지는 묻지 않습니다.':'낯익은 박자를 찾은 아이가 어깨를 작게 움직입니다. 긴 춤으로 이어 갈 생각은 없는지 두 걸음 만에 멈춰 서고, 의자까지 돌아가는 마지막 걸음에도 같은 간격을 남깁니다.'),activity(-5.5,1.9,2.5))
 ],
 window:[
  V(s=>s.curtainClosed?'아이는 닫힌 커튼을 전부 젖히지 않고 천 사이의 틈으로 바깥을 봅니다. 손끝으로 조금 넓힌 자리를 놓으면 다시 좁아져, 보고 싶은 건물 하나만 남습니다.':'창가로 향한 아이가 유리에 손을 대기 직전에 멈춥니다. 바깥 건물의 빛을 한쪽 녹안으로 따라가다가, 멀리 있는 것보다 창틀에 쌓인 작은 먼지를 먼저 짚어 보입니다.',{energy:-.6,trust:1.2,calm:4}),
  V('아이는 유리창에 비친 방 안의 의자와 창밖을 번갈아 봅니다. “여기서 보면 저기가 조금 가깝네.” 어디를 말하는지 바로 가리키지 않고 자기 서 있는 자리만 반 발 비켜 줍니다.',{energy:-.5,trust:1.5,calm:3.5}),
  V(s=>s.level>=3?'아이는 창틀 가까이에 손을 놓고 먼저 말을 멈춥니다. 함께 바깥을 보는 시간이 조금 길어진 뒤에야 “아까 본 건 다시 지나가지는 않네” 하고, 무엇을 기다렸는지는 더 말하지 않습니다.':'창밖을 살피던 아이가 천천히 턱을 낮춥니다. 멀리 움직이는 작은 것 하나를 놓친 뒤에는 찾으려고 몸을 내밀지 않고, 다음에 같은 자리를 볼 수 있게 의자의 방향만 고칩니다.',{energy:-.4,trust:1.4,calm:4.5})
 ],
 paper:[
  V('종이를 반으로 접은 아이가 손톱 대신 손가락 옆으로 선을 눌러 줍니다. “여기를 먼저 맞춰야 나중에 덜 비뚤어져.” 말한 쪽 모서리가 조금 어긋나자 펴 버리지 않고 그만큼 다른 날개도 고칩니다.',{energy:-1.8,trust:1.7,calm:3}),
  V(s=>s.level>=3?'아이가 종이 한 장을 맞은편까지 밀어 놓습니다. “내 거랑 똑같이 만들지는 말고.” 서로 다른 접힌 선을 나란히 놓고도 어느 쪽이 더 나은지는 정하지 않습니다.':'아이는 접힌 종이의 끝을 오래 들여다봅니다. 손으로 누르기 어려운 부분을 아주 조금 띄운 뒤 다시 내려놓고, 나머지는 손끝으로 천천히 접어 마무리합니다.',{energy:-2,trust:2,calm:2.5}),
  V(s=>s.energy<30?'종이를 잡은 아이가 복잡하게 접는 대신 넓은 면을 한 번만 접습니다. “오늘은 책갈피로 쓸래.” 빈 모서리에 무엇을 더할지는 나중으로 미루고 책 옆에 끼워 둡니다.':'아이가 종이를 접다 말고 완성된 작은 모양을 옆으로 밀어 둡니다. 손을 놓으면 조금 벌어지는 부분은 그대로 두고, 떨어지지 않도록 빈 접시 안에 담아 자리를 정합니다.',{energy:-1.5,trust:1.6,calm:3.5})
 ],
 tidy:[
  V('아이는 먼저 책을 모으지 않고 컵이 놓일 자리부터 비웁니다. “다 치우지는 말자. 쓰던 걸 찾느라 더 어지르면 곤란하니까.” 작은 종과 책갈피는 손이 닿는 쪽에 따로 남겨 둡니다.',{energy:-2,trust:1.4,calm:5}),
  V(s=>s.level>=4?'아이는 물건함을 열어 두고 작은 접시 하나를 내밉니다. “이쪽은 네가 골라도 돼.” 책 옆의 몇 물건은 직접 옮겨, 맡겨 둔 자리와 자기가 정한 자리를 따로 남깁니다.':'탁자 위의 종이를 정리하던 아이가 접힌 한 장은 다시 빼냅니다. “이건 아직 쓰는 거야.” 비슷한 종이 사이에서 그것만 방향을 다르게 놓고 책을 위에 덮지 않습니다.',{energy:-2.2,trust:1.6,calm:4.5}),
  V('아이가 흰 소매를 접어 올리고 탁자 모서리를 닦습니다. 옮겼던 물컵을 원래 자리보다 조금 안쪽에 둔 뒤, 왜 바꿨는지 설명하는 대신 팔을 뻗어 닿는지 확인합니다.',{energy:-1.5,trust:1.3,calm:5.5})
 ],
 listen:[
  V(s=>s.calm<35?'아이는 먼저 말을 줄여 달라는 손짓을 합니다. “듣기 싫은 건 아니야. 한 번에 하나씩만.” 긴 소매를 무릎 위에 모아 놓고 작은 소리부터 다시 구별합니다.':'아이가 펼친 책을 그대로 둔 채 말을 멈춥니다. 복도에서 지나가는 발소리까지 잦아든 뒤에는, 방금 들은 이야기에서 한 단어만 골라 천천히 되묻습니다.',{energy:.5,trust:1.8,calm:5}),
  V(s=>s.level>=3?'아이는 대답할 차례가 와도 바로 입을 열지 않습니다. “아직 뒤에 말 더 있잖아.” 먼저 고른 답을 접어 두듯 컵을 내려놓고, 끝나지 않은 문장이 이어지기를 기다립니다.':'아이의 손이 책 모서리를 만지다가 멎습니다. 끼어들 법한 대목에서도 질문을 뒤로 미루고, 말이 끊긴 뒤에야 조금 더 가까운 의자를 손끝으로 가리킵니다.',{energy:.8,trust:1.7,calm:4.5}),
  V('아이와 함께 말을 줄이자 환기구의 낮은 소리가 또렷해집니다. “계속 나던 소린데, 이제 들리네.” 그 뒤에는 설명을 보태지 않고 조금 열린 커튼 끝을 손으로 눌러 멎게 합니다.',{energy:1,trust:1.5,calm:5.5})
 ],
 sit:[
  V('아이가 침대 가장자리에 걸터앉기 전에 환자복 뒤쪽을 한번 정리합니다. 두 발이 바닥에 닿는 자리를 찾은 뒤 무릎 위에 손을 올립니다. “여기 앉아 있으니까 책이 조금 멀네.”',{energy:3,trust:1,calm:4}),
  V(s=>s.level>=4?'아이는 침대에 앉은 뒤 옆에 놓인 책을 탁자로 옮깁니다. 비워 둔 자리를 손바닥으로 한번 펴고, 자기는 무릎 위의 소매를 고쳐 놓습니다. “거긴 앉아도 돼.”':'침대 가장자리에 앉은 아이가 이불에 걸린 옷자락을 천천히 빼냅니다. 곁의 이불 끝은 펴 놓되 옆자리에 놓인 책은 그대로 두고, 두 손을 자기 무릎 위에 모읍니다.',{energy:2.5,trust:1.3,calm:4.5}),
  V('아이는 침대 끝에 걸터앉아 구겨진 이불을 손바닥으로 폅니다. 곧바로 책을 들지는 않고 접혀 있던 소매를 펴 무릎 위에 둡니다. “잠깐 아무것도 안 하자.”',{energy:3.5,trust:1.1,calm:5})
 ]
});
Object.assign(CATALOG.omega,{
 walk:[
  V(s=>low(s,'앞발이 들렸다가 가까운 바닥으로 다시 내려갑니다. 맨 이터는 긴 몸을 끌고 나아가지 않고, 통로에서 돌아오는 소리만 한 번 더 확인한 뒤 무게를 낮춥니다.','맨 이터가 앞발부터 천천히 옮깁니다. 네 발이 차례로 닿는 간격 뒤로 긴 꼬리가 따라오고, 굽은 벽에서는 등 가시가 닿지 않는 쪽으로 몸통을 기울입니다.'),activity(-4,1.2,2)),
  V(s=>low(s,'몸을 움직이던 맨 이터가 물가의 넓은 자리에서 멈춥니다. 먼 쪽까지 나아가는 대신 발톱을 다시 박아 몸을 지탱하고 꼬리만 천천히 옮깁니다.','물 아래 잠긴 돌출부에 앞발이 닿자 거대한 몸이 속도를 줄입니다. 머리를 낮춰 짧게 소리를 돌려본 뒤, 긴 몸이 지나갈 수 있는 폭을 따라 방향을 고칩니다.'),activity(-4.5,1.1,2.5)),
  V(s=>low(s,'맨 이터는 몸 앞쪽만 조금 들었다가 다시 물가에 낮춥니다. 가까운 체온이 멀어지지 않는 동안에는 움직임을 덧붙이지 않고 주변의 흐름을 듣습니다.',s.level>=4?'익숙한 발소리가 뒤따르자 맨 이터는 지나온 통로로 바로 몸을 돌리지 않습니다. 긴 꼬리가 굽이를 벗어난 뒤에도 잠깐 멎어, 뒤쪽에서 돌아오는 소리의 간격을 다시 확인합니다.':'맨 이터는 가까운 체온과 물소리를 다른 방향으로 가려 듣습니다. 네 발이 닿을 바닥부터 짚고 움직이며, 낯선 발소리가 커질 때에는 고개를 낮춰 거리를 다시 잡습니다.'),activity(-3.5,1.4,2))
 ],
 echo:[
  V('턱 아래에서 짧고 낮은 울림이 나갑니다. 맨 이터는 곧바로 움직이지 않고 벽과 물에서 되돌아온 소리의 간격을 나눕니다. 돌아오는 울림이 비는 방향에서 머리가 멎습니다.',{energy:-1.5,trust:1.1,calm:3}),
  V(s=>s.calm<35?'거친 호흡 사이로 짧은 소리가 두 번 튑니다. 맨 이터는 겹쳐 돌아온 울림에 몸을 낮추고, 한동안 다음 소리를 보내지 않은 채 통로가 조용해지기를 기다립니다.':'맨 이터가 두개골을 조금 기울여 같은 방향으로 다시 소리를 보냅니다. 물높이가 바뀐 곳에서 울림의 끝이 달라지고, 앞발은 그 차이가 확인된 뒤에야 한 번 움직입니다.',{energy:-1.2,trust:1.3,calm:3.5}),
  V(s=>s.level>=3?'익숙한 체온을 등진 채 맨 이터가 먼 쪽으로 울림을 보냅니다. 돌아온 소리 속에서 가까운 발소리를 다시 가려내고도 곧장 몸을 돌리지는 않습니다.':'낙수가 끊긴 틈에 낮은 울림 하나가 길게 퍼집니다. 맨 이터는 꼬리의 움직임까지 멈춰 자기 몸이 내는 소리를 줄이고, 가장 늦게 돌아오는 반응을 기다립니다.',{energy:-1.8,trust:1.2,calm:3})
 ],
 climb:[
  V(s=>low(s,'맨 이터의 발톱이 높은 턱을 한 번 긁고 내려옵니다. 몸을 끌어올리지 않고 가장자리의 단단한 곳만 다시 짚은 뒤, 아래의 넓은 바닥으로 무게를 돌립니다.','맨 이터가 높은 수로 턱에 앞발을 걸칩니다. 발톱이 버틸 자리를 확인한 뒤 무거운 몸통을 끌어올리고, 긴 꼬리는 반대쪽으로 낮춰 균형을 맞춥니다.'),activity(-6,1.4,2)),
  V(s=>low(s,'벽을 짚던 앞발이 천천히 원래 자리로 돌아옵니다. 맨 이터는 오를 길을 포기해 다른 데로 달려가지 않고, 턱 아래에서 되돌아오는 소리를 한 번 더 듣습니다.','가시가 닿을 높이를 가늠한 맨 이터가 몸을 비스듬히 세웁니다. 벽면의 돌출부를 차례로 짚어 낮은 턱을 넘어선 뒤에야 뒤쪽 발과 꼬리를 끌어올립니다.'),activity(-5.5,1.5,1.5)),
  V(s=>low(s,'앞다리에 힘이 실렸다가 곧 풀립니다. 맨 이터는 몸을 들어 올리는 대신 수로 턱의 아랫부분을 따라 이동할 수 있는 폭만 확인합니다.','발톱 아래의 낡은 표면이 조금 부서지자 맨 이터가 무게를 즉시 뒤로 돌립니다. 더 단단한 자리를 찾은 뒤에야 다시 오르고, 꼭대기에서는 통로의 소리를 먼저 확인합니다.'),activity(-6.5,1.3,2.5))
 ],
 swim:[
  V(s=>low(s,'물가로 내려가던 맨 이터가 앞발만 적신 채 멈춥니다. 깊은 흐름에 몸을 싣지 않고 바닥이 닿는 자리에 거구를 낮춰 물의 방향을 가늠합니다.','긴 몸이 물 아래로 낮아지자 등 가시의 윗부분만 남습니다. 맨 이터는 꼬리로 물을 밀어 천천히 나아가고, 발이 다시 바닥을 찾는 얕은 자리에서 몸을 세웁니다.'),activity(-6,1.4,3)),
  V(s=>low(s,'맨 이터는 깊은 물로 들어가지 않고 가장자리에서 몸의 무게를 덜어 냅니다. 물살이 비늘을 지나가는 동안 고개는 계속 통로의 소리가 닿는 쪽을 향합니다.','물살이 세지는 곳에서 맨 이터가 몸을 길게 폅니다. 흐름을 거슬러 곧장 밀어붙이지 않고 옆쪽의 느린 물길로 방향을 바꾸며, 긴 꼬리가 뒤의 물결을 끊습니다.'),activity(-6.5,1.3,2.5)),
  V(s=>low(s,'앞발을 물에 넣었던 맨 이터가 다시 단단한 바닥을 짚습니다. 깊이를 재는 짧은 울림만 남기고 긴 몸을 흐름 바깥에 둡니다.','검은 몸이 낮은 물결 아래로 움직입니다. 턱이 다시 수면 가까이 올라오면 짧은 호흡이 들리고, 맨 이터는 옆 벽에서 돌아온 소리로 상륙할 틈을 확인합니다.'),activity(-5.5,1.6,3))
 ],
 stalk:[
  V(s=>low(s,'무게를 낮추던 맨 이터가 출발하지 않고 그대로 멎습니다. 가까운 작은 움직임을 계속 듣지만 발을 옮기는 대신 꼬리가 만드는 소리만 줄입니다.','맨 이터가 배를 바닥 가까이 낮춥니다. 발톱이 거친 곳을 긁지 않게 한 발씩 놓고, 앞쪽의 작은 열이 멎을 때마다 긴 꼬리까지 움직임을 거둡니다.'),activity(-4.5,1.4,2)),
  V(s=>low(s,'통로를 향한 두개골만 조금 움직이고 몸통은 따라가지 않습니다. 맨 이터는 다가가는 대신 진동이 오는 방향을 오래 듣고, 몸 아래에 발을 다시 모읍니다.','물소리가 큰 구간에서 맨 이터가 자세를 바꿉니다. 가까운 열을 쫓되 직선으로 다가가지 않고 굽은 벽을 따라 움직여, 자기 발소리가 돌아올 면을 줄입니다.'),activity(-5,1.5,1.5)),
  V(s=>low(s,'낮게 폈던 앞발이 다시 몸 아래로 들어옵니다. 맨 이터는 작은 소리를 따라 나아가지 않고, 숨이 고르게 이어지는 동안 통로를 비워 둡니다.',s.level>=4?'맨 이터가 소리를 줄여 움직이는 동안 익숙한 체온은 뒤에 남습니다. 굽이 앞에서 잠깐 멈춰 그 거리를 다시 확인한 뒤, 꼬리 끝부터 벽의 어둠 속으로 낮춥니다.':'거구가 천천히 물결의 그늘을 따라갑니다. 들키지 않을 거리를 재는 듯 머리를 조금씩 기울이고, 앞쪽의 움직임이 달라지면 발을 딛기 전에 다시 멈춥니다.'),activity(-4,1.3,2.5))
 ],
  pounce:[
  V(s=>low(s,'뒤쪽 다리에 실리던 무게가 다시 네 발로 퍼집니다. 맨 이터는 뛰어오르지 않고 앞의 빈 공간까지 짧게 울림을 보낸 뒤 턱을 낮춥니다.','맨 이터가 두개골을 낮춘 채 뒤쪽으로 무게를 모읍니다. 앞의 빈 바닥까지 짧게 튀어나간 거구가 네 발로 착지하자 물이 양옆으로 갈라지고, 꼬리가 뒤의 균형을 붙잡습니다.'),activity(-7,1.6,1)),
  V(s=>low(s,'맨 이터가 몸을 웅크렸다가 천천히 풉니다. 앞발을 한 번 옮기는 것으로 거리를 줄이고, 큰 동작 없이 물가의 넓은 자리에 멈춥니다.','앞쪽에서 떨어진 작은 물체의 소리에 거대한 몸이 빠르게 움직입니다. 낮고 짧은 도약 뒤 발톱이 바닥을 붙잡고, 맨 이터는 물체보다 먼저 주변에 다른 체온이 없는지 확인합니다.'),activity(-7.5,1.5,.5)),
  V(s=>low(s,'꼬리가 균형을 잡으려 옮겨졌다가 곧 멎습니다. 맨 이터는 준비한 거리를 뛰어넘는 대신 낮은 걸음으로 돌아서, 몸을 놓을 자리를 다시 고릅니다.','맨 이터가 두 번 짧게 울림을 보내 착지할 폭을 잽니다. 거구가 낮게 튀어 나간 뒤에는 즉시 다음 움직임을 잇지 않고, 물결이 가라앉을 때까지 머리를 들고 있습니다.'),activity(-6.5,1.7,1.5))
 ],
 scent:[
  V('맨 이터의 턱이 수면 가까이 내려갑니다. 물에 섞인 냄새를 한동안 가른 뒤에는 흐름의 반대쪽으로 고개를 돌리고, 앞발은 움직이지 않은 채 그 방향의 공기를 다시 확인합니다.',{energy:-.8,trust:1.1,calm:3}),
  V(s=>s.satiety<30?'먹을 것의 흔적이 섞인 바람에 검은 두개골이 빠르게 돌아갑니다. 맨 이터는 곧장 나아가지 않고 물과 공기를 번갈아 짚으며, 냄새가 가장 가까운 지점을 가려냅니다.':'새 냄새가 물소리 사이로 들어오자 맨 이터가 몸을 낮춥니다. 두개골이 벽 가까이까지 움직였다가 돌아오고, 오래된 흔적과 방금 닿은 냄새를 나누듯 한동안 멈춥니다.',{energy:-1,trust:1.3,calm:2.5}),
  V(s=>s.level>=4?'익숙한 체온 곁을 지난 바람에 머리가 한번 돌아옵니다. 맨 이터는 그 자리에서 더 가까워지지 않고, 뒤늦게 들어온 낯선 냄새 쪽으로 천천히 턱을 옮깁니다.':'맨 이터가 바닥에 놓인 작은 금속물을 턱 가까이에서 가늠합니다. 물에 씻긴 표면의 냄새가 희미해지자 발톱으로 방향을 바꿔 보고, 확인이 끝나도 입으로 바로 가져가지는 않습니다.',{energy:-.6,trust:1.2,calm:3.5})
 ],
 shake:[
  V('맨 이터가 네 발을 넓게 딛고 몸통을 짧게 떱니다. 비늘 사이에 남은 물이 벽과 바닥으로 흩어지고, 마지막에는 긴 꼬리만 따로 털어 물길 바깥에 놓습니다.',{energy:-2,trust:.8,calm:4}),
  V(s=>s.energy<24?'맨 이터는 큰 몸을 세차게 털지 않고 목과 앞다리만 조금 움직입니다. 떨어지는 물방울이 잦아들면 다시 낮은 자세로 돌아가 몸을 받칠 자리를 넓힙니다.':'거구의 앞쪽에서 시작된 움직임이 등과 꼬리로 이어집니다. 가시 끝에 남아 있던 물이 짧게 튀고, 맨 이터는 스스로 만든 소리가 사라진 뒤에야 고개를 다시 돌립니다.',{energy:-1.5,trust:.9,calm:4.5}),
  V('벽에서 조금 떨어진 맨 이터가 어깨부터 물기를 털어 냅니다. 가까운 체온이 있는 쪽으로 바로 돌아서지는 않고, 떨어진 물이 다시 흘러가기 시작할 때까지 발을 고정합니다.',{energy:-2.2,trust:1,calm:3.5})
 ],
 guard:[
  V('맨 이터가 두 통로의 소리가 겹치는 곳에 몸을 낮춥니다. 한쪽을 가린 긴 꼬리와 반대쪽을 향한 두개골이 서로 다른 방향을 맡고, 낯선 진동이 끊길 때까지 자리를 옮기지 않습니다.',{energy:-1.8,trust:1.1,calm:2}),
  V(s=>s.level>=4?'익숙한 발소리가 지나간 뒤에도 맨 이터는 통로를 완전히 막지 않습니다. 거대한 몸을 벽 쪽으로 조금 치운 상태에서 머리만 굽이 쪽으로 돌리고, 새로 오는 진동을 기다립니다.':'맨 이터는 머리를 낮춘 채 물길의 입구를 가늠합니다. 소리가 가까워질 때마다 발톱에 무게가 실리지만, 확인되지 않은 움직임을 향해 곧바로 뛰어나가지는 않습니다.',{energy:-2,trust:1.3,calm:1.5}),
  V('멀리서 금속이 울리는 소리가 나자 검은 두개골이 그 방향으로 고정됩니다. 맨 이터는 몸 뒤쪽을 벽 가까이 두어 돌아올 수 있는 길을 남기고, 짧은 울림으로 통로의 폭을 다시 확인합니다.',{energy:-1.5,trust:1.2,calm:2.5})
 ],
 coil:[
  V('긴 꼬리가 거구의 바깥쪽을 따라 천천히 휘어집니다. 맨 이터는 가시가 벽에 닿지 않는 만큼만 몸을 접고, 머리는 여전히 통로의 소리가 들어오는 틈을 향해 둡니다.',{energy:2,trust:.9,calm:4.5}),
  V(s=>s.level>=4?'익숙한 체온이 남아 있는 쪽에 작은 틈을 두고 긴 몸이 낮아집니다. 다가오라는 움직임은 없지만 꼬리로 그 틈을 덮지도 않고, 앞발 아래 물결만 천천히 가라앉습니다.':'맨 이터가 앞다리 가까이 몸을 접습니다. 꼬리가 물길의 거친 부분을 지나지 않도록 몇 번 방향을 고친 뒤, 넓은 두개골을 조금 낮춰 편한 높이에 둡니다.',{energy:2.5,trust:1.1,calm:4}),
  V('물이 얕은 굽이 안쪽에 거대한 몸이 들어섭니다. 맨 이터는 한 번에 웅크리지 않고 뒤쪽 발부터 자리를 고른 뒤 긴 꼬리를 마지막으로 정리합니다. 낯선 소리가 나면 머리만 따로 움직입니다.',{energy:3,trust:1,calm:5})
 ],
 dig:[
  V(s=>low(s,'발톱이 쌓인 진흙을 조금 밀었다가 멎습니다. 맨 이터는 더 깊이 파지 않고 드러난 바닥의 소리만 확인한 뒤, 앞다리의 무게를 다른 쪽으로 옮깁니다.','맨 이터가 물가에 쌓인 진흙을 앞발로 천천히 걷어냅니다. 발톱 아래 단단한 것이 닿으면 힘을 줄여 주변부터 밀어 내고, 드러난 작은 물체의 소리를 가까이서 확인합니다.'),activity(-5,1.3,2)),
  V(s=>low(s,'바닥을 긁던 앞발이 다시 몸 아래 놓입니다. 맨 이터는 작은 구덩이에 흐르는 물만 잠깐 듣고, 지금은 더 깊게 들어갈 동작을 보태지 않습니다.','흐름을 막은 흙더미에 발톱이 들어갑니다. 맨 이터는 벽이나 배관을 뚫지 않고 느슨한 침전물만 옆으로 치우며, 새로 열린 좁은 물길에 고개를 낮춥니다.'),activity(-5.5,1.4,2.5)),
  V(s=>low(s,'맨 이터가 바닥의 무른 부분을 한 번 짚고 발을 거둡니다. 젖은 흙을 밀어 낸 자리에 작은 물결이 생기지만, 거구는 그 앞에 낮게 머무릅니다.','앞발이 얕은 흙을 걷어낼 때마다 다른 높이의 소리가 돌아옵니다. 맨 이터는 둔탁한 물체가 닿은 곳에서 멎고, 부수는 대신 발톱 끝으로 주변의 진흙을 조금 더 떼어 냅니다.'),activity(-4.5,1.5,2))
 ]
});
const GAME_REACTIONS={
 one:[
  s=>s.level>=4?'마지막 별이 맞춰지자 아이가 먼저 손을 내립니다. “이번에는 네가 먼저 알아봤네.” 남은 작은 빛이 사라지는 동안에도 다음 순서를 정하려는 손가락은 탁자 위에 그대로 둡니다.':'흩어진 별이 제자리를 찾자 아이가 긴 소매를 내려 손을 가립니다. “끝났네. 어디서 헷갈렸는지는 말하지 말고.” 마지막에 늦게 따라간 점 하나를 다시 짚어 봅니다.',
  ()=>'아이는 마지막 움직임이 멎은 뒤에도 잠깐 화면을 확인합니다. “한 번 더 하면 이번처럼은 안 놓칠 것 같은데.” 곧바로 시작하지는 않고 물컵부터 가까이 당깁니다.',
  ()=>'별을 모두 맞춘 자리에 아이의 손가락이 한번 더 움직입니다. 이미 끝났다는 것을 확인하자 소매를 고쳐 잡고, 어느 대목을 다시 해 보고 싶은지만 짧게 가리킵니다.'
 ],
 omega:[
  s=>s.level>=4?'마지막 메아리의 방향이 맞아떨어지자 맨 이터의 두개골이 천천히 낮아집니다. 익숙한 체온 쪽의 소리를 한번 더 확인한 뒤, 같은 울림을 재촉하지 않은 채 발톱에 실린 무게를 덜어 냅니다.':'마지막 소리가 돌아온 방향에서 맨 이터의 움직임이 멎습니다. 꼬리가 만들던 물결까지 가라앉은 뒤 짧은 울림 하나를 더 보내, 방금 확인한 공간을 다시 짚습니다.',
  ()=>'겹쳐 있던 메아리가 갈라지자 거대한 머리가 정확한 쪽으로 돌아갑니다. 맨 이터는 찾은 방향으로 곧장 뛰어들지 않고, 반대쪽의 소리까지 한번 더 확인합니다.',
  ()=>'돌아오는 소리의 마지막 간격이 맞춰지면 앞발 하나가 천천히 내려옵니다. 맨 이터는 주변의 물소리가 다시 들릴 때까지 머리를 들고 있다가, 거구를 놓을 넓은 자리를 고릅니다.'
 ]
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
 const maxCount=999999999;
 const count=value=>Math.floor(finite(value,0,0,maxCount));
 const readXp=()=>{state.level=1;for(let i=1;i<LEVEL_XP.length;i++)if(state.xp>=LEVEL_XP[i])state.level=i+1;};
 const addXp=amount=>{state.xp=finite(state.xp+amount,0,0,MAX_XP);readXp();};
 function objectiveStatus(goal){
  let current=0,total=0;
  for(const [key,target] of goal.needs){
   const actual=key==='$collection'?state.collection.length:key==='$game'?state.minigames[GAME_IDS[kind]]:state.actionCounts[key]||0;
   current+=Math.min(target,actual);total+=target;
  }
  return {id:goal.id,title:goal.title,text:goal.text,current,total,done:state.completedObjectives.includes(goal.id)};
 }
 function completeObjectives(){
  const completed=[];
  for(const goal of OBJECTIVES[kind]){
   if(state.completedObjectives.includes(goal.id))continue;
   const status=objectiveStatus(goal);
   if(status.current<status.total)break;
   state.completedObjectives.push(goal.id);addXp(12);
   completed.push({...status,done:true});
  }
  return completed;
 }
 function progress(){
  const objectives=OBJECTIVES[kind].map(objectiveStatus);
  const objective=objectives.find(goal=>!goal.done)||objectives[objectives.length-1];
  return {level:state.level,maxLevel:LEVEL_XP.length,xp:state.xp,levelStartXp:LEVEL_XP[state.level-1],nextLevelXp:LEVEL_XP[state.level]===undefined?null:LEVEL_XP[state.level],title:LEVEL_TITLES[kind][state.level-1],objective:{...objective},objectives,completed:state.completedObjectives.length,totalObjectives:OBJECTIVES[kind].length,collection:COLLECTIONS[kind].filter(item=>state.collection.includes(item.id)).map(item=>({...item})),totalCollection:COLLECTIONS[kind].length,minigame:{id:GAME_IDS[kind],completed:state.minigames[GAME_IDS[kind]]}};
 }
 function initialize(data,at){
  const valid=data&&typeof data==='object'&&!Array.isArray(data)&&(!data.kind||data.kind===kind)&&(data.version===undefined||data.version===1||data.version===VERSION);
  const source=valid?data:{};
  const base=START[kind];
  for(const key of Object.keys(state))delete state[key];
  Object.assign(state,{version:VERSION,kind,satiety:finite(source.satiety,base.satiety),energy:finite(source.energy,base.energy),trust:finite(source.trust,base.trust),calm:finite(source.calm,base.calm),actions:count(source.actions),resting:source.resting===true,lastAt:Math.min(clock(source.lastAt,at),at),curtainClosed:kind==='one'&&source.curtainClosed===true,lastAction:ACTIONS[kind].includes(source.lastAction)?source.lastAction:null,caption:typeof source.caption==='string'&&source.caption.length>0&&source.caption.length<=1200?source.caption:base.caption,mood:'',rng:Math.floor(finite(source.rng,seed(kind,at),0,4294967295)),lastPicks:{},actionCounts:{},xp:0,level:1,collection:[],completedObjectives:[],minigames:{}});
  for(const action of ACTIONS[kind]){
   const last=source.lastPicks&&source.lastPicks[action];
   state.lastPicks[action]=Number.isInteger(last)&&last>=0&&last<CATALOG[kind][action].length?last:-1;
   state.actionCounts[action]=count(source.actionCounts&&source.actionCounts[action]);
  }
  state.actions=Math.max(state.actions,Math.min(maxCount,Object.values(state.actionCounts).reduce((sum,n)=>sum+n,0)));
  const oldXp=Object.values(state.actionCounts).reduce((sum,n)=>sum+(n>0?8:0)+Math.min(2,Math.max(0,n-1))*4+Math.min(2,Math.max(0,n-3))*2+Math.min(3,Math.max(0,n-5)),0);
  state.xp=finite(source.version===VERSION?source.xp:undefined,Math.min(MAX_XP,oldXp),0,MAX_XP);
  const collection=Array.isArray(source.collection)?source.collection:[];
  const ids=collection.map(item=>typeof item==='string'?item:item&&typeof item==='object'?item.id:null);
  state.collection=[...new Set(ids.filter(id=>COLLECTIONS[kind].some(item=>item.id===id)))];
  state.minigames[GAME_IDS[kind]]=count(source.minigames&&source.minigames[GAME_IDS[kind]]);
  const claimed=Array.isArray(source.completedObjectives)?source.completedObjectives:[];
  for(const goal of OBJECTIVES[kind]){
   const status=objectiveStatus(goal);
   if(!claimed.includes(goal.id)||status.current<status.total)break;
   state.completedObjectives.push(goal.id);
  }
  readXp();completeObjectives();state.mood=mood(state);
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
  if(!ACTIONS[kind].includes(action))return {caption:state.caption,mood:state.mood,action:null,accepted:false,xpGained:0,achievements:[],progress:progress()};
  evolve(at);
  const before={...state};
  const context={wasResting:state.resting,resting:action==='rest'?!state.resting:((kind==='one'&&action==='curtain')||(kind==='omega'&&action==='quiet'))?state.resting:false,curtainClosed:kind==='one'&&action==='curtain'?!state.curtainClosed:state.curtainClosed};
  const variation=select(action);
  const delta=typeof variation.delta==='function'?variation.delta(before,context):variation.delta;
  const caption=typeof variation.text==='function'?variation.text(before,context):variation.text;
  for(const key of METRICS){const value=delta&&delta[key];if(typeof value==='number'&&Number.isFinite(value))state[key]=finite(state[key]+value,state[key]);}
  state.resting=context.resting;state.curtainClosed=context.curtainClosed;
  const previousCount=state.actionCounts[action];
  state.actions=Math.min(maxCount,state.actions+1);state.actionCounts[action]=Math.min(maxCount,previousCount+1);
  state.lastAction=action;state.caption=caption;state.mood=mood(state);
  addXp(previousCount===0?8:previousCount<3?4:previousCount<5?2:1);
  const achievements=completeObjectives();
  const visualAction=ACTIVE[kind].includes(action)&&before.energy<24?'wait':action;
  return {caption:state.caption,mood:state.mood,action,visualAction,accepted:true,xpGained:state.xp-before.xp,achievements,progress:progress()};
 }
 function reward(type,id,at=Date.now()){
  const item=type==='collect'?COLLECTIONS[kind].find(entry=>entry.id===id):null;
  const game=type==='minigame'&&id===GAME_IDS[kind];
  if(!item&&!game)return {caption:state.caption,mood:state.mood,action:null,accepted:false,xpGained:0,achievements:[],progress:progress()};
  if(item&&state.collection.includes(id))return {caption:kind==='one'?'이미 물건함에 남겨 둔 물건입니다. 아이는 새로 옮겨 놓지 않고 비어 있는 옆자리만 한번 확인합니다.':'이미 이 물길에서 찾아낸 흔적입니다. 맨 이터는 낯선 소리가 아니라는 것을 확인한 뒤 다시 머리를 낮춥니다.',mood:state.mood,action:'collect',visualAction:'wait',accepted:false,duplicate:true,xpGained:0,achievements:[],progress:progress()};
  evolve(at);
  const beforeXp=state.xp;
  let caption,visualAction;
  if(item){
   state.collection.push(id);addXp(12);
   state.trust=finite(state.trust+.8,state.trust);state.calm=finite(state.calm+1.5,state.calm);
   caption=kind==='one'?(state.level>=3?'아이가 새로 찾아낸 물건을 작은 접시 위에 놓습니다. “이건 이쪽에 두자.” '+item.name+' 곁에는 아직 빈자리를 남겨, 다른 물건과 섞이지 않게 둡니다.':'아이가 '+item.name+' 앞에서 손을 멈춥니다. 바로 서랍에 넣지 않고 탁자 한쪽에 자리를 내어, 다음에 다시 펼쳐 볼 수 있게 남겨 둡니다.'):(state.level>=3?item.name+' 주위로 낮은 울림이 한번 돌아갑니다. 맨 이터는 물체를 삼키지 않고 발톱으로 물살 바깥에 옮긴 뒤, 가까운 체온의 위치를 다시 짚습니다.':item.name+' 바깥의 진흙이 천천히 씻겨 나갑니다. 맨 이터는 발톱에 닿는 단단함과 돌아오는 소리를 가늠하고, 거구가 지나가도 밟히지 않는 쪽으로 물체를 밀어 둡니다.');
   visualAction=kind==='one'?'wave':'scent';
  }else{
   const previous=state.minigames[id];
   state.minigames[id]=Math.min(maxCount,previous+1);
   addXp([18,12,8,4,2][previous]||0);
   if(previous<5){state.trust=finite(state.trust+.7,state.trust);state.calm=finite(state.calm+2,state.calm);}
   caption=GAME_REACTIONS[kind][previous%GAME_REACTIONS[kind].length](state);
   visualAction=kind==='one'?'play':'echo';
  }
  state.resting=false;state.caption=caption;state.mood=mood(state);
  const achievements=completeObjectives();
  return {caption,mood:state.mood,action:type,visualAction,accepted:true,xpGained:state.xp-beforeXp,achievements,progress:progress(),reward:{type,id},collectionItem:item?{...item}:null};
 }
 function tick(at=Date.now()){const elapsed=evolve(at);return {caption:state.caption,mood:state.mood,action:state.resting?'resting':'idle',elapsed};}
 function snapshot(){return {...state,lastPicks:{...state.lastPicks},actionCounts:{...state.actionCounts},collection:state.collection.slice(),completedObjectives:state.completedObjectives.slice(),minigames:{...state.minigames}};}
 function reset(at=Date.now()){const time=clock(at,Date.now());initialize(null,time);return snapshot();}
 initialize(saved,now);evolve(now);
 return {state,act,tick,snapshot,reset,reward,progress};
}
window.CityCompanionCare={revision:VERSION,create,actions:{one:ACTIONS.one.slice(),omega:ACTIONS.omega.slice()},collections:{one:COLLECTIONS.one.map(item=>({...item})),omega:COLLECTIONS.omega.map(item=>({...item}))},objectives:{one:OBJECTIVES.one.map(({id,title,text})=>({id,title,text})),omega:OBJECTIVES.omega.map(({id,title,text})=>({id,title,text}))},gameIds:{...GAME_IDS},offlineCapMs:OFFLINE_CAP};
})();
