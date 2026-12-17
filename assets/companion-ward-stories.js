/* Small, authored scenes for the ward. Each beat is an actual pose/prop change.
 * Coordinates use the room's native 800 x 464 canvas. No clock or random work
 * happens here; the ward engine chooses and performs these scene descriptions.
 */
(function () {
  'use strict';

  const routines = [
    { id: 'dawn', label: '기상 준비', from: 5, to: 7 },
    { id: 'morning', label: '아침', from: 7, to: 9 },
    { id: 'rounds', label: '오전 회진', from: 9, to: 12 },
    { id: 'lunch', label: '점심과 휴식', from: 12, to: 14 },
    { id: 'afternoon', label: '오후의 병실', from: 14, to: 17 },
    { id: 'evening', label: '저녁', from: 17, to: 20 },
    { id: 'bedtime', label: '잠들기 전', from: 20, to: 23 },
    { id: 'night', label: '조용한 밤', from: 23, to: 5 }
  ];
  const DAY = ['morning', 'rounds', 'lunch', 'afternoon', 'evening'];
  const SOFT = ['dawn', 'lunch', 'evening', 'bedtime'];
  const LATE = ['bedtime', 'night'];
  const ANY = routines.map(function (r) { return r.id; });
  const places = {
    pair: [[350, 395, 1], [490, 400, -1]],
    near: [[365, 395, 1], [480, 400, -1]],
    bed: [[180, 340, 1], [335, 380, -1]],
    table: [[440, 395, 1], [570, 400, -1]],
    window: [[230, 370, 1], [365, 390, -1]],
    books: [[660, 380, -1], [530, 400, 1]],
    desk: [[525, 395, 1], [655, 400, -1]],
    door: [[545, 410, 1], [680, 405, -1]],
    chair: [[320, 390, 1], [450, 400, -1]],
    floor: [[400, 410, 1], [530, 410, -1]],
    plant: [[555, 380, 1], [685, 400, -1]],
    peek: [[455, 405, 1], [565, 390, -1]],
    aiBed: [[180, 340, 1], [655, 400, -1]],
    aiWindow: [[230, 370, 1], [655, 400, -1]],
    aiTable: [[440, 395, 1], [655, 400, -1]],
    aiFloor: [[370, 410, 1], [655, 400, -1]],
    aiBooks: [[660, 380, -1], [450, 400, 1]],
    edDesk: [[180, 340, 1], [655, 400, -1]],
    edTable: [[180, 340, 1], [570, 400, -1]],
    edWindow: [[180, 340, 1], [365, 390, -1]],
    edDoor: [[180, 340, 1], [680, 405, -1]],
    edBed: [[180, 340, 1], [335, 380, -1]]
  };

  function actor(point, pose, gesture) {
    const value = { x: point[0], y: point[1], facing: point[2], pose: pose };
    if (gesture) value.gesture = gesture;
    return value;
  }
  function B(duration, place, ai, eddie, effects, line, gestures, curtainOpen) {
    const xy = places[place];
    const beat = {
      duration: duration,
      ai: actor(xy[0], ai, gestures && gestures[0]),
      eddie: actor(xy[1], eddie, gestures && gestures[1]),
      effects: effects ? effects.split(' ') : []
    };
    if (line) beat.bubble = { who: line[0], text: line[1] };
    // Authored beats say whether to open; the world stores whether the curtains are closed.
    if (typeof curtainOpen === 'boolean') beat.curtain = !curtainOpen;
    return beat;
  }
  const stories = [];
  function S(id, label, family, times, triggers, steps, weight, cooldown) {
    stories.push({ id: id, label: label, family: family, routines: times,
      trigger: triggers.split(' '), steps: steps,
      weight: weight || 1, cooldown: cooldown || 150 });
  }

  // 01–08: Coming and going. Edwin stays inside the visible room.
  S('door_greet', '문 앞의 인사', 'arrival', DAY, 'ai eddie', [
    B(3, 'door', 'idle', 'carry', 'footsteps'),
    B(4, 'door', 'wave', 'offer', '', ['ai', '에디. 이쪽.'], ['sway', 'nod']),
    B(4, 'pair', 'idle', 'idle', '', null, ['rock', ''])
  ]);
  S('gift_bag', '작은 봉투', 'arrival', ['afternoon', 'evening'], 'ai eddie', [
    B(3, 'door', 'idle', 'carry', 'gift'),
    B(4, 'pair', 'paper', 'offer', 'gift', ['ai', '내 거야?'], ['lean', 'nod']),
    B(4, 'table', 'sit', 'idle', 'gift ribbon', ['eddie', '천천히 열어.'])
  ]);
  S('hand_sanitize', '손부터', 'arrival', ['morning', 'rounds', 'lunch'], 'ai eddie', [
    B(3, 'door', 'idle', 'adjust', 'clean', null, ['', 'tap']),
    B(4, 'door', 'wave', 'offer', 'clean', ['ai', '나도.'], ['reach', 'reach']),
    B(4, 'pair', 'idle', 'idle', 'sparkles', null, ['tap', 'tap'])
  ]);
  S('chair_pull', '의자를 당겨서', 'arrival', DAY, 'ai eddie desk', [
    B(3, 'chair', 'idle', 'idle', '', null, ['reach', '']),
    B(4, 'chair', 'stretch', 'reach', '', ['ai', '여기 앉아.'], ['lean', 'reach']),
    B(5, 'chair', 'sit', 'sit', '', null, ['sway', 'nod'])
  ]);
  S('tray_delivery', '쟁반이 오는 시간', 'arrival', ['morning', 'lunch', 'evening'], 'ai eddie tea', [
    B(3, 'door', 'idle', 'carry', 'tea cake'),
    B(4, 'table', 'paper', 'carry', 'book', null, ['reach', '']),
    B(4, 'table', 'sit', 'offer', 'cake tea', ['eddie', '책은 옆에 두자.'])
  ], 1.3);
  S('last_wave', '문턱에서 한 번 더', 'arrival', ['rounds', 'afternoon', 'evening'], 'ai eddie', [
    B(3, 'pair', 'idle', 'turn', '', ['eddie', '잠깐 다녀오지.']),
    B(4, 'door', 'wave', 'turn', 'footsteps', ['ai', '잠깐이야.'], ['sway', 'nod']),
    B(3, 'door', 'idle', 'read', 'chart', null, ['', 'tap'])
  ]);
  S('forgotten_pen', '놓고 간 펜', 'arrival', ['rounds', 'afternoon'], 'ai eddie desk', [
    B(3, 'door', 'paper', 'turn', 'pen', ['ai', '이거 찾지?']),
    B(4, 'door', 'wave', 'reach', 'pen', null, ['reach', 'reach']),
    B(3, 'desk', 'idle', 'write', 'chart pen', ['eddie', '고맙다.'])
  ]);
  S('welcome_seat', '비워 둔 자리', 'arrival', ['evening', 'bedtime'], 'ai eddie bed', [
    B(3, 'chair', 'sit', 'idle', '', null, ['tap', '']),
    B(4, 'chair', 'sit', 'sit', '', ['ai', '오늘은 여기.']),
    B(5, 'chair', 'idle', 'listen', '', null, ['lean', 'nod'])
  ]);

  // 09–16: Small routine care, with visible hand and tool changes.
  S('pulse_check', '손목 위의 손', 'care', ['morning', 'rounds', 'evening'], 'ai eddie', [
    B(3, 'near', 'idle', 'check', 'pulse', null, ['reach', 'reach']),
    B(5, 'near', 'idle', 'check', 'pulse', ['ai', '아직 세고 있어?'], ['tap', '']),
    B(4, 'near', 'idle', 'write', 'chart pen', ['eddie', '움직이지 않으면.'])
  ], 1.2);
  S('forehead_check', '이마를 내주기', 'care', ['dawn', 'rounds', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'bed', 'sit', 'check', 'thermometer', null, ['lean', 'reach']),
    B(4, 'bed', 'blink', 'check', '', ['ai', '차가워.'], ['shiver', '']),
    B(4, 'bed', 'sit', 'listen', '', ['eddie', '금방 끝난다.'], ['', 'nod'])
  ]);
  S('stethoscope_check', '잠깐의 청진', 'care', ['morning', 'rounds'], 'ai eddie', [
    B(3, 'near', 'sit', 'adjust', 'stethoscope'),
    B(5, 'near', 'idle', 'check', 'stethoscope', ['eddie', '그대로.']),
    B(4, 'near', 'stretch', 'write', 'chart', ['ai', '이제 끝?'])
  ]);
  S('monitor_review', '같은 화면', 'care', ['rounds', 'evening'], 'ai eddie clock', [
    B(3, 'desk', 'idle', 'check', 'pulse chart'),
    B(4, 'desk', 'idle', 'read', 'chart', ['ai', '뭘 보고 있는데?'], ['peek', '']),
    B(4, 'desk', 'paper', 'offer', 'chart', ['eddie', '네 기록.'], ['lean', 'nod'])
  ]);
  S('iv_adjust', '소매와 링거줄', 'care', ['rounds', 'afternoon'], 'ai eddie bed', [
    B(3, 'bed', 'sit', 'adjust', 'water', null, ['reach', 'reach']),
    B(4, 'bed', 'idle', 'check', '', ['eddie', '소매가 걸렸어.'], ['tap', '']),
    B(4, 'bed', 'wave', 'idle', '', ['ai', '이제 됐지.'])
  ]);
  S('sleeve_roll', '손끝을 꺼내서', 'care', DAY, 'ai eddie', [
    B(3, 'near', 'idle', 'reach', '', null, ['reach', 'reach']),
    B(4, 'near', 'wave', 'adjust', 'ribbon', ['ai', '이쪽도.']),
    B(4, 'near', 'idle', 'idle', '', null, ['tap', 'nod'])
  ]);
  S('bandage_replace', '새 반창고', 'care', ['rounds', 'afternoon'], 'ai eddie', [
    B(3, 'near', 'idle', 'carry', 'clean'),
    B(4, 'near', 'idle', 'check', 'ribbon', null, ['reach', 'reach']),
    B(4, 'near', 'wave', 'write', 'chart', ['ai', '이번 건 잘 붙었네.'], ['sway', ''])
  ]);
  S('medicine_water', '물 한 모금', 'care', ['morning', 'evening', 'bedtime', 'night'], 'ai eddie tea bed', [
    B(3, 'bed', 'sit', 'offer', 'water tea', ['eddie', '물부터.']),
    B(4, 'bed', 'drink', 'listen', 'tea'),
    B(4, 'bed', 'sit', 'carry', 'tea', ['ai', '다 마셨어.'])
  ]);

  // 17–24: Food is a prop and a sequence, not merely a changed line.
  S('cake_share', '포크 한 번씩', 'meal', ['lunch', 'afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'cake', 'sit', 'cake crumbs'),
    B(4, 'table', 'cake', 'listen', 'cake', ['ai', '입 벌려.'], ['reach', 'lean']),
    B(4, 'table', 'idle', 'offer', 'cake crumbs', ['eddie', '다음은 네 차례.'])
  ], 1.2);
  S('strawberry_offer', '맨 위의 딸기', 'meal', ['lunch', 'afternoon'], 'ai eddie tea', [
    B(3, 'table', 'cake', 'idle', 'cake', null, ['tap', '']),
    B(4, 'near', 'cake', 'offer', 'cake', ['ai', '이건 특별히.'], ['reach', 'reach']),
    B(4, 'table', 'sit', 'sit', 'crumbs', null, ['sway', 'nod'])
  ]);
  S('spoon_follow', '포크를 따라', 'meal', ['afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'near', 'cake', 'listen', 'cake', null, ['sway', 'lean']),
    B(4, 'near', 'cake', 'reach', 'cake', ['eddie', '거기서 멈춰.'], ['shake', 'reach']),
    B(4, 'near', 'idle', 'offer', 'crumbs', ['ai', '잡는 건 반칙인데.'])
  ]);
  S('napkin_offer', '입가의 흔적', 'meal', ['morning', 'lunch', 'afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'cake', 'idle', 'cake crumbs'),
    B(4, 'table', 'blink', 'offer', 'paper', ['eddie', '여기 묻었어.']),
    B(4, 'table', 'idle', 'sit', 'clean', ['ai', '됐어?'], ['tap', 'nod'])
  ]);
  S('tray_exchange', '접시를 바꾸면', 'meal', ['morning', 'lunch', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'sit', 'sit', 'cake tea', null, ['peek', '']),
    B(4, 'table', 'cake', 'carry', 'cake', ['ai', '잠깐 바꿔 보자.'], ['reach', 'reach']),
    B(4, 'table', 'cake', 'listen', 'crumbs', ['eddie', '결국 같은 거야.'])
  ]);
  S('snack_hide', '등 뒤의 포장지', 'meal', ['afternoon', 'evening'], 'ai eddie', [
    B(3, 'pair', 'cake', 'idle', 'cake paper'),
    B(4, 'peek', 'idle', 'offer', 'question', ['ai', '아무것도 안 먹었어.'], ['peek', '']),
    B(4, 'near', 'paper', 'listen', 'crumbs', ['eddie', '포장지는 보이는데.'])
  ]);
  S('cake_box', '상자를 닫기 전에', 'meal', ['afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'cake', 'carry', 'cake gift'),
    B(4, 'table', 'paper', 'reach', 'gift', ['ai', '남겨 둬. 나중에 먹을 거야.'], ['reach', '']),
    B(4, 'table', 'idle', 'adjust', 'gift ribbon', ['eddie', '여기 둘게.'])
  ]);
  S('crumb_clean', '부스러기 수색', 'meal', ['morning', 'lunch', 'afternoon', 'evening'], 'ai eddie tea desk', [
    B(3, 'table', 'idle', 'check', 'crumbs', null, ['peek', 'lean']),
    B(4, 'table', 'paper', 'adjust', 'clean crumbs', ['ai', '저쪽에도 하나.']),
    B(4, 'table', 'idle', 'idle', 'clean', null, ['nod', 'nod'])
  ]);

  // 25–32: Cups, steam, water, and the small waits around them.
  S('tea_pour', '두 잔의 차', 'tea', SOFT, 'ai eddie tea', [
    B(3, 'table', 'sit', 'carry', 'tea'),
    B(4, 'table', 'idle', 'offer', 'pour tea steam', ['eddie', '네 잔.']),
    B(5, 'table', 'drink', 'carry', 'tea steam', null, ['sway', ''])
  ]);
  S('steam_wait', '아직 뜨거워', 'tea', ['morning', 'lunch', 'evening', 'bedtime'], 'ai eddie tea', [
    B(3, 'table', 'drink', 'idle', 'tea steam', null, ['shiver', '']),
    B(4, 'table', 'idle', 'adjust', 'steam', ['eddie', '조금만 기다려.']),
    B(4, 'table', 'drink', 'listen', 'tea', ['ai', '이제 괜찮아.'])
  ]);
  S('cup_swap', '내 잔은 이쪽', 'tea', ['morning', 'afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'idle', 'carry', 'tea', null, ['peek', '']),
    B(4, 'table', 'drink', 'offer', 'tea', ['ai', '그쪽이 내 거잖아.'], ['reach', 'reach']),
    B(4, 'table', 'drink', 'carry', 'tea steam', null, ['', 'nod'])
  ]);
  S('water_refill', '빈 컵을 내밀면', 'tea', ['dawn', 'rounds', 'afternoon', 'bedtime', 'night'], 'ai eddie tea bed', [
    B(3, 'bed', 'sit', 'listen', 'tea', ['ai', '조금만 더.'], ['reach', '']),
    B(4, 'bed', 'idle', 'carry', 'pour water tea'),
    B(4, 'bed', 'drink', 'idle', 'tea', null, ['', 'nod'])
  ]);
  S('teaspoon_tap', '잔에 닿은 소리', 'tea', ['morning', 'afternoon'], 'ai eddie tea radio', [
    B(3, 'table', 'drink', 'sit', 'tea notes', null, ['tap', '']),
    B(4, 'table', 'idle', 'listen', 'music', ['ai', '방금 들었어?']),
    B(4, 'table', 'idle', 'adjust', 'tea notes', null, ['', 'tap'])
  ]);
  S('warm_hands', '컵을 감싼 손', 'tea', ['dawn', 'bedtime', 'night'], 'ai eddie tea bed', [
    B(3, 'bed', 'sit', 'offer', 'tea steam'),
    B(5, 'bed', 'drink', 'listen', 'steam', ['ai', '따뜻하네.']),
    B(4, 'bed', 'sit', 'carry', 'tea', null, ['doze', ''])
  ]);
  S('tea_spill', '한 방울만', 'tea', ['morning', 'lunch', 'afternoon'], 'ai eddie tea desk', [
    B(3, 'table', 'drink', 'idle', 'tea water', null, ['shake', '']),
    B(4, 'table', 'paper', 'reach', 'water clean', ['ai', '많이 흘리진 않았어.']),
    B(4, 'table', 'idle', 'adjust', 'clean', ['eddie', '알고 있어.'])
  ]);
  S('cold_tea', '식어 버린 차', 'tea', ['rounds', 'evening', 'bedtime'], 'ai eddie tea desk', [
    B(3, 'desk', 'idle', 'read', 'chart tea'),
    B(4, 'desk', 'drink', 'listen', 'tea', ['ai', '이거 다 식었어.']),
    B(4, 'table', 'sit', 'carry', 'pour steam tea', ['eddie', '새로 따를게.'])
  ]);

  // 33–40: Shared reading and a doctor's repeatedly interrupted paperwork.
  S('read_together', '같은 페이지', 'study', ['rounds', 'lunch', 'afternoon', 'bedtime'], 'ai eddie books bed', [
    B(3, 'books', 'read', 'read', 'book'),
    B(5, 'chair', 'read', 'read', 'book page', null, ['lean', 'lean']),
    B(4, 'chair', 'read', 'listen', 'page', ['ai', '아직 넘기지 마.'])
  ]);
  S('page_turn', '조금 이른 다음 장', 'study', ['rounds', 'afternoon', 'evening'], 'ai eddie books desk', [
    B(3, 'desk', 'idle', 'read', 'book'),
    B(4, 'desk', 'paper', 'reach', 'page', ['eddie', '한 줄 남았어.'], ['reach', 'reach']),
    B(4, 'desk', 'read', 'read', 'book', ['ai', '그럼 여기부터.'])
  ]);
  S('bookmark_place', '접어 두지 말고', 'study', ['lunch', 'evening', 'bedtime'], 'ai eddie books', [
    B(3, 'chair', 'read', 'read', 'book page'),
    B(4, 'chair', 'paper', 'offer', 'ribbon book', ['ai', '이걸 끼워.']),
    B(4, 'books', 'idle', 'carry', 'book ribbon', null, ['nod', 'nod'])
  ]);
  S('note_show', '작은 낙서', 'study', ['rounds', 'afternoon'], 'ai eddie desk', [
    B(3, 'desk', 'paper', 'read', 'paper pen', null, ['tap', '']),
    B(4, 'desk', 'paper', 'listen', 'paper', ['ai', '어때?'], ['reach', 'lean']),
    B(4, 'desk', 'idle', 'write', 'paper pen', ['eddie', '여기 한 줄만.'])
  ]);
  S('pen_borrow', '빌린 펜', 'study', ['rounds', 'afternoon', 'evening'], 'ai eddie desk', [
    B(3, 'desk', 'idle', 'write', 'chart pen'),
    B(4, 'desk', 'paper', 'offer', 'pen paper', ['ai', '잠깐 빌릴게.'], ['reach', '']),
    B(4, 'desk', 'idle', 'write', 'chart pen', ['ai', '돌려줬다.'])
  ]);
  S('chart_block', '차트 위로 빼꼼', 'study', ['rounds', 'afternoon'], 'ai eddie desk', [
    B(3, 'desk', 'idle', 'read', 'chart'),
    B(4, 'peek', 'blink', 'read', 'chart', ['ai', '얼굴 좀 보여 줘.'], ['peek', '']),
    B(4, 'near', 'idle', 'listen', '', ['eddie', '보고 있어.'])
  ]);
  S('sketch_compare', '서로의 초상화', 'study', ['afternoon', 'evening'], 'ai eddie desk', [
    B(4, 'table', 'paper', 'write', 'paper pen'),
    B(4, 'table', 'paper', 'offer', 'photo paper', ['ai', '바꿔 보자.'], ['reach', 'reach']),
    B(4, 'table', 'idle', 'read', 'photo', ['ai', '눈이 너무 작아.'], ['shake', ''])
  ]);
  S('paper_fold', '마지막 모서리', 'study', ['lunch', 'afternoon', 'evening'], 'ai eddie desk', [
    B(3, 'table', 'paper', 'listen', 'paper', null, ['tap', '']),
    B(4, 'table', 'paper', 'adjust', 'paper crane', ['eddie', '여길 눌러.']),
    B(4, 'table', 'idle', 'idle', 'crane', ['ai', '한 마리 더 만들까?'])
  ]);

  // 41–48: Physical play that gives both sprites a distinct role.
  S('sleeve_tug', '잠깐만', 'play', ['morning', 'afternoon', 'evening'], 'ai eddie', [
    B(3, 'pair', 'idle', 'turn', '', null, ['reach', '']),
    B(4, 'near', 'idle', 'listen', '', ['ai', '아직 안 끝났어.'], ['lean', 'nod']),
    B(4, 'near', 'paper', 'listen', 'paper', ['eddie', '계속해.'])
  ]);
  S('high_five', '손바닥 하나', 'play', ['morning', 'afternoon'], 'ai eddie', [
    B(3, 'pair', 'wave', 'idle', '', ['ai', '에디, 손.']),
    B(4, 'near', 'wave', 'offer', 'sparkles', null, ['hop', 'reach']),
    B(3, 'pair', 'idle', 'idle', '', null, ['sway', 'nod'])
  ]);
  S('hair_tidy', '삐친 머리카락', 'play', ['morning', 'rounds', 'evening'], 'ai eddie', [
    B(3, 'near', 'blink', 'check', 'question'),
    B(4, 'near', 'idle', 'adjust', 'comb', ['eddie', '한 가닥.'], ['', 'reach']),
    B(4, 'near', 'idle', 'idle', '', ['ai', '이제 괜찮아?'], ['tap', 'nod'])
  ]);
  S('coat_straighten', '가운 끝을 잡고', 'play', ['morning', 'afternoon', 'evening'], 'ai eddie', [
    B(3, 'near', 'idle', 'idle', '', null, ['reach', '']),
    B(4, 'near', 'stretch', 'blink', '', ['ai', '가만히 있어 봐.'], ['reach', '']),
    B(4, 'pair', 'idle', 'adjust', '', ['ai', '됐어.'], ['nod', 'nod'])
  ]);
  S('peek_behind', '어느 쪽일까', 'play', ['afternoon', 'evening'], 'ai eddie', [
    B(3, 'pair', 'idle', 'read', 'book'),
    B(4, 'peek', 'blink', 'turn', '', ['ai', '여기.'], ['peek', 'shake']),
    B(4, 'near', 'idle', 'listen', '', ['eddie', '찾았어.'], ['sway', ''])
  ]);
  S('rock_paper_scissors', '한 판만', 'play', ['lunch', 'afternoon', 'evening'], 'ai eddie', [
    B(3, 'pair', 'idle', 'idle', '', ['ai', '한 판만.'], ['rock', 'rock']),
    B(4, 'near', 'wave', 'offer', 'cards', null, ['reach', 'reach']),
    B(4, 'pair', 'idle', 'listen', 'question', ['ai', '이번 건 연습.'], ['shake', ''])
  ]);
  S('card_guess', '어느 손에', 'play', ['afternoon', 'evening'], 'ai eddie desk', [
    B(3, 'table', 'paper', 'listen', 'cards'),
    B(4, 'table', 'idle', 'check', 'question cards', ['ai', '골라 봐.']),
    B(4, 'table', 'wave', 'offer', 'cards sparkles', null, ['sway', 'nod'])
  ]);
  S('block_tower', '마지막 한 칸', 'play', ['lunch', 'afternoon'], 'ai eddie desk', [
    B(3, 'floor', 'sit', 'sit', 'blocks'),
    B(4, 'floor', 'idle', 'adjust', 'blocks', ['ai', '그쪽으로 기울었어.'], ['lean', 'reach']),
    B(4, 'floor', 'wave', 'listen', 'blocks sparkles', ['eddie', '아직 서 있어.'])
  ]);

  // 49–56: Ai's ability changes the trajectories of different small props.
  S('floating_pen', '손 안 대고 빌리기', 'psychic', ['rounds', 'afternoon'], 'ai eddie desk', [
    B(3, 'desk', 'float', 'write', 'pen sparkles'),
    B(4, 'pair', 'float', 'reach', 'pen', ['eddie', '돌려줘.'], ['sway', 'reach']),
    B(4, 'near', 'idle', 'offer', 'pen', ['ai', '바로 여기 있잖아.'])
  ]);
  S('floating_paper', '흩어진 두 장', 'psychic', ['afternoon', 'evening'], 'ai eddie desk', [
    B(3, 'desk', 'float', 'read', 'paper page sparkles'),
    B(4, 'pair', 'float', 'reach', 'paper page', null, ['sway', 'reach']),
    B(4, 'near', 'blink', 'adjust', 'paper', ['ai', '이건 내 쪽으로 왔네.'], ['shake', ''])
  ]);
  S('crane_flight', '종이학의 비행', 'psychic', ['afternoon', 'evening'], 'ai eddie desk window', [
    B(3, 'table', 'paper', 'listen', 'crane'),
    B(4, 'pair', 'float', 'turn', 'crane sparkles', ['ai', '날개도 접었는데.']),
    B(4, 'window', 'idle', 'offer', 'crane', ['eddie', '창문은 닫혀 있어.'])
  ]);
  S('star_orbit', '손바닥 위의 별', 'psychic', ['afternoon', 'evening', 'bedtime'], 'ai eddie', [
    B(3, 'near', 'paper', 'listen', 'stars'),
    B(5, 'near', 'float', 'idle', 'stars sparkles', null, ['sway', 'lean']),
    B(4, 'near', 'idle', 'offer', 'stars', ['ai', '하나는 가져도 돼.'])
  ]);
  S('ball_bounce', '바닥에 닿기 전에', 'psychic', ['morning', 'afternoon'], 'ai eddie', [
    B(3, 'floor', 'idle', 'offer', 'ball'),
    B(4, 'floor', 'float', 'reach', 'ball sparkles', ['ai', '안 떨어뜨렸지.']),
    B(4, 'floor', 'wave', 'carry', 'ball', null, ['hop', 'nod'])
  ]);
  S('floating_book', '책이 먼저', 'psychic', ['rounds', 'afternoon'], 'ai eddie books', [
    B(3, 'books', 'float', 'reach', 'book sparkles'),
    B(4, 'chair', 'float', 'carry', 'book page', ['eddie', '내가 들면 되는데.']),
    B(5, 'chair', 'read', 'read', 'book', ['ai', '그래도 편하잖아.'])
  ]);
  S('remote_curtain', '손짓 한 번', 'psychic', ['dawn', 'morning', 'afternoon'], 'ai eddie window', [
    B(3, 'chair', 'float', 'listen', 'curtain sparkles', ['ai', '좀 더 밝게.']),
    B(4, 'window', 'float', 'adjust', 'curtain sunbeam', null, ['reach', 'reach'], true),
    B(4, 'window', 'idle', 'idle', 'sunbeam', null, ['sway', 'nod'], true)
  ]);
  S('floating_cup', '찻잔 배달', 'psychic', ['afternoon', 'evening'], 'ai eddie tea', [
    B(3, 'table', 'float', 'listen', 'tea sparkles'),
    B(4, 'near', 'float', 'reach', 'tea steam', ['eddie', '천천히.']),
    B(4, 'near', 'idle', 'carry', 'tea', ['ai', '한 방울도 안 흘렸어.'])
  ]);

  // 57–64: Use the room itself, including changes that persist into the scene.
  S('curtain_pair', '함께 걷은 커튼', 'room', ['dawn', 'morning', 'rounds'], 'ai eddie window', [
    B(3, 'window', 'idle', 'reach', 'curtain'),
    B(4, 'window', 'stretch', 'adjust', 'curtain sunbeam', ['ai', '이쪽도 열자.'], ['reach', 'reach'], true),
    B(4, 'window', 'idle', 'idle', 'sunbeam', null, ['sway', ''], true)
  ], 1.3);
  S('window_watch', '밖을 가리키며', 'room', ['morning', 'rounds', 'afternoon', 'evening'], 'ai eddie window', [
    B(3, 'window', 'idle', 'idle', 'sunbeam'),
    B(4, 'window', 'wave', 'turn', '', ['ai', '저기 봐.'], ['reach', 'lean']),
    B(4, 'window', 'idle', 'listen', '', ['eddie', '보고 있어.'])
  ]);
  S('rain_trace', '유리의 물방울', 'room', ['rounds', 'afternoon', 'evening'], 'ai eddie window', [
    B(3, 'window', 'idle', 'idle', 'rain water'),
    B(4, 'window', 'paper', 'offer', 'rain paper', ['ai', '이 줄이 제일 빨라.'], ['tap', '']),
    B(4, 'window', 'idle', 'adjust', 'rain clean', null, ['reach', 'reach'])
  ]);
  S('sun_patch', '해가 드는 자리', 'room', ['morning', 'rounds', 'afternoon'], 'ai eddie window bed', [
    B(3, 'window', 'idle', 'idle', 'sunbeam', ['ai', '여기 따뜻해.']),
    B(4, 'window', 'stretch', 'reach', 'sunbeam', null, ['stretch', 'reach']),
    B(5, 'window', 'sit', 'sit', 'sunbeam', null, ['sway', ''])
  ]);
  S('curtain_breeze', '천이 스친 자리', 'room', ['morning', 'afternoon'], 'ai eddie window', [
    B(3, 'window', 'idle', 'idle', 'curtain leaf'),
    B(4, 'window', 'blink', 'reach', 'curtain', ['ai', '얼굴에 닿았어.'], ['shake', 'reach']),
    B(4, 'window', 'idle', 'adjust', 'curtain ribbon', ['eddie', '묶어 둘게.'])
  ]);
  S('star_find', '보이는 별 하나', 'room', LATE, 'ai eddie window', [
    B(3, 'window', 'idle', 'idle', 'moon stars'),
    B(5, 'window', 'wave', 'turn', 'stars', ['ai', '저건 보여?'], ['reach', 'lean']),
    B(4, 'window', 'idle', 'listen', 'moon', ['eddie', '하나 보이는군.'])
  ]);
  S('flower_water', '꽃병의 물', 'room', ['morning', 'rounds', 'afternoon'], 'ai eddie plant', [
    B(3, 'plant', 'drink', 'idle', 'flowers water'),
    B(4, 'plant', 'idle', 'carry', 'pour water flowers', ['eddie', '그 정도면 돼.'], ['reach', 'reach']),
    B(4, 'plant', 'paper', 'adjust', 'flowers clean', ['ai', '조금 넘쳤네.'])
  ]);
  S('flower_pick', '꽃의 앞면', 'room', ['morning', 'afternoon', 'evening'], 'ai eddie plant', [
    B(3, 'plant', 'idle', 'offer', 'flowers'),
    B(4, 'plant', 'paper', 'listen', 'flowers leaf', ['ai', '이쪽이 더 예뻐.'], ['sway', '']),
    B(4, 'plant', 'idle', 'adjust', 'flowers', null, ['nod', 'reach'])
  ]);

  // 65–72: Companionship with fewer words and longer held poses.
  S('pillow_fluff', '베개를 다시', 'quiet', ['dawn', 'lunch', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'bed', 'sit', 'carry', 'pillow'),
    B(4, 'bed', 'idle', 'adjust', 'pillow', null, ['lean', 'tap']),
    B(5, 'bed', 'sit', 'listen', 'pillow', ['ai', '이제 편해.'])
  ]);
  S('bedside_sit', '의자를 가까이', 'quiet', SOFT.concat('night'), 'ai eddie bed', [
    B(3, 'bed', 'sit', 'reach', '', null, ['', 'reach']),
    B(5, 'bed', 'sit', 'sit', '', ['ai', '조금만 있다 가.']),
    B(5, 'bed', 'blink', 'listen', '', ['eddie', '그래.'])
  ]);
  S('shoulder_lean', '잠깐 기대기', 'quiet', ['lunch', 'evening', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'chair', 'sit', 'read', 'book'),
    B(5, 'chair', 'sit', 'listen', '', null, ['lean', '']),
    B(5, 'chair', 'blink', 'sit', '', ['ai', '움직이지 마.'], ['doze', ''])
  ]);
  S('hand_hold', '이불 밖의 손', 'quiet', ['dawn', 'lunch', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'bed', 'sit', 'listen', 'blanket', null, ['reach', '']),
    B(5, 'bed', 'idle', 'reach', '', ['ai', '손.'], ['reach', 'reach']),
    B(5, 'bed', 'blink', 'sit', 'moon', null, ['doze', ''])
  ]);
  S('book_return', '읽던 곳에 손가락', 'quiet', ['lunch', 'evening', 'bedtime', 'night'], 'ai eddie books bed', [
    B(3, 'bed', 'read', 'listen', 'book'),
    B(4, 'bed', 'paper', 'offer', 'book ribbon', ['ai', '여기 기억해 둬.']),
    B(5, 'bed', 'sit', 'carry', 'book', ['eddie', '표시해 놨어.'])
  ]);
  S('photo_album', '오래된 사진', 'quiet', ['lunch', 'evening', 'bedtime'], 'ai eddie books desk', [
    B(3, 'chair', 'paper', 'read', 'photo book'),
    B(5, 'chair', 'paper', 'listen', 'photo', ['ai', '이건 기억나?'], ['lean', 'lean']),
    B(4, 'chair', 'read', 'read', 'photo page', ['eddie', '네가 먼저 꺼냈었지.'])
  ]);
  S('quiet_radio', '작게 틀어 둔 노래', 'quiet', ['evening', 'bedtime', 'night'], 'ai eddie radio', [
    B(3, 'desk', 'idle', 'adjust', 'music notes'),
    B(5, 'chair', 'sit', 'sit', 'notes', null, ['sway', 'tap']),
    B(4, 'chair', 'idle', 'listen', 'music', ['ai', '이 정도가 좋아.'])
  ]);
  S('coat_fold', '무릎 위에 접어서', 'quiet', ['evening', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'chair', 'sit', 'adjust', 'blanket'),
    B(4, 'chair', 'paper', 'offer', 'blanket', ['ai', '반듯하게 접을게.'], ['tap', '']),
    B(5, 'chair', 'sit', 'sit', 'blanket', null, ['doze', 'nod'])
  ]);

  // 73–80: Night scenes never burst into daytime dance or cake effects.
  S('blanket_cover', '이불 끝까지', 'sleep', LATE, 'ai eddie bed', [
    B(3, 'bed', 'sit', 'carry', 'blanket'),
    B(4, 'bed', 'sleep', 'adjust', 'blanket', ['eddie', '잘 자.'], ['', 'reach']),
    B(6, 'bed', 'sleep', 'sit', 'blanket zzz moon')
  ], 1.8, 100);
  S('blanket_tug', '끝을 놓지 않고', 'sleep', ['bedtime', 'night', 'dawn'], 'ai eddie bed', [
    B(3, 'bed', 'sleep', 'reach', 'blanket'),
    B(4, 'bed', 'sit', 'adjust', 'blanket', ['ai', '내 쪽이 짧아.'], ['reach', 'reach']),
    B(5, 'bed', 'sleep', 'listen', 'blanket zzz', ['eddie', '이만큼.'])
  ]);
  S('midnight_wake', '잠이 깬 틈', 'sleep', ['night'], 'ai eddie bed tea', [
    B(3, 'bed', 'sit', 'listen', 'moon', ['ai', '에디.']),
    B(4, 'bed', 'drink', 'offer', 'tea water', ['eddie', '여기 있어.']),
    B(6, 'bed', 'sleep', 'sit', 'blanket zzz')
  ], 0.8, 240);
  S('sleeping_doctor', '이번에는 에디가', 'sleep', ['bedtime', 'night'], 'ai eddie bed', [
    B(4, 'chair', 'sit', 'sit', '', null, ['', 'doze']),
    B(4, 'chair', 'paper', 'sit', 'blanket', ['ai', '참 잘 잔다.'], ['reach', 'doze']),
    B(5, 'chair', 'sit', 'listen', 'blanket', null, ['doze', 'doze'])
  ]);
  S('pillow_trade', '낮은 베개', 'sleep', ['lunch', 'bedtime', 'night'], 'ai eddie bed', [
    B(3, 'bed', 'sit', 'carry', 'pillow', ['ai', '조금 높은데.']),
    B(4, 'bed', 'stretch', 'adjust', 'pillow blanket', null, ['lean', 'reach']),
    B(6, 'bed', 'sleep', 'sit', 'pillow zzz', ['eddie', '이건 어때.'])
  ]);
  S('bedtime_book', '한 장만 더', 'sleep', LATE, 'ai eddie books bed', [
    B(3, 'bed', 'sit', 'read', 'book', ['ai', '한 장만 더.']),
    B(5, 'bed', 'blink', 'read', 'page', null, ['doze', '']),
    B(6, 'bed', 'sleep', 'carry', 'book blanket zzz')
  ], 1.3);
  S('lamp_watch', '불을 낮춘 뒤', 'sleep', LATE, 'ai eddie clock bed', [
    B(3, 'bed', 'sit', 'adjust', 'moon', ['eddie', '눈부신가?']),
    B(4, 'bed', 'blink', 'listen', 'moon', ['ai', '이제 괜찮아.'], ['nod', '']),
    B(6, 'bed', 'sleep', 'sit', 'moon zzz blanket', null, null, false)
  ]);
  S('dawn_wake', '아직 조금만', 'sleep', ['dawn'], 'ai eddie bed window', [
    B(4, 'bed', 'sleep', 'listen', 'zzz sunbeam'),
    B(4, 'bed', 'sit', 'offer', 'water', ['ai', '조금만 더.'], ['doze', '']),
    B(5, 'bed', 'stretch', 'listen', 'sunbeam', ['eddie', '천천히 일어나.'], ['stretch', 'nod'])
  ], 1.3);

  // 81–88: Ai's self-started idle actions. Edwin continues his quiet work.
  S('ai_stretch', '길게 기지개', 'ai_idle', ['dawn', 'morning', 'lunch', 'afternoon'], 'ai bed', [
    B(3, 'aiBed', 'sit', 'read', 'chart'),
    B(5, 'aiBed', 'stretch', 'read', '', null, ['stretch', '']),
    B(4, 'aiBed', 'idle', 'write', 'pen', null, ['sway', ''])
  ]);
  S('ai_yawn', '소매 뒤의 하품', 'ai_idle', ['dawn', 'lunch', 'bedtime', 'night'], 'ai bed', [
    B(3, 'aiBed', 'sit', 'read', ''),
    B(4, 'aiBed', 'stretch', 'listen', 'zzz', null, ['doze', '']),
    B(5, 'aiBed', 'sleep', 'read', 'blanket zzz')
  ]);
  S('ai_hair', '다시 내려온 앞머리', 'ai_idle', DAY, 'ai', [
    B(3, 'aiFloor', 'idle', 'write', ''),
    B(4, 'aiFloor', 'wave', 'write', 'comb', null, ['tap', '']),
    B(4, 'aiFloor', 'blink', 'read', '', null, ['shake', ''])
  ]);
  S('ai_sleeve', '손이 어디 갔지', 'ai_idle', ['morning', 'rounds', 'afternoon', 'evening'], 'ai', [
    B(3, 'aiFloor', 'idle', 'read', '', null, ['peek', '']),
    B(4, 'aiFloor', 'wave', 'write', '', null, ['shake', '']),
    B(3, 'aiFloor', 'idle', 'read', 'sparkles', null, ['tap', ''])
  ]);
  S('ai_feet_swing', '침대 끝에서', 'ai_idle', ['morning', 'lunch', 'afternoon', 'evening'], 'ai bed', [
    B(3, 'aiBed', 'sit', 'read', ''),
    B(5, 'aiBed', 'sit', 'write', '', null, ['rock', '']),
    B(4, 'aiBed', 'idle', 'read', '', null, ['sway', ''])
  ]);
  S('ai_window_walk', '창틀까지 산책', 'ai_idle', ['morning', 'rounds', 'afternoon', 'evening'], 'ai window', [
    B(3, 'aiFloor', 'idle', 'write', 'footsteps'),
    B(5, 'aiWindow', 'idle', 'read', 'sunbeam', null, ['lean', '']),
    B(4, 'aiWindow', 'blink', 'write', '', null, ['peek', ''])
  ]);
  S('ai_cake_inspect', '아직 있는지', 'ai_idle', ['lunch', 'afternoon', 'evening'], 'ai tea', [
    B(3, 'aiTable', 'paper', 'read', 'gift'),
    B(4, 'aiTable', 'cake', 'write', 'cake', null, ['peek', '']),
    B(4, 'aiTable', 'idle', 'read', 'gift', null, ['tap', ''])
  ]);
  S('ai_levitate', '손 위의 작은 궤도', 'ai_idle', ['afternoon', 'evening', 'bedtime'], 'ai', [
    B(3, 'aiFloor', 'paper', 'read', 'stars'),
    B(5, 'aiFloor', 'float', 'write', 'stars sparkles', null, ['sway', '']),
    B(4, 'aiFloor', 'idle', 'read', 'stars', null, ['reach', ''])
  ]);

  // 89–96: Edwin's neutral expression stays; hands and posture do the acting.
  S('eddie_write', '짧은 기록', 'edwin_idle', ['morning', 'rounds', 'afternoon', 'evening', 'night'], 'eddie desk', [
    B(3, 'edDesk', 'sit', 'read', 'chart'),
    B(5, 'edDesk', 'blink', 'write', 'chart pen', null, ['', 'tap']),
    B(4, 'edDesk', 'sit', 'adjust', 'page', null, ['', 'reach'])
  ]);
  S('eddie_read', '기록을 짚어 가며', 'edwin_idle', ANY, 'eddie books desk', [
    B(3, 'edDesk', 'sit', 'read', 'chart'),
    B(5, 'edDesk', 'blink', 'check', 'chart', null, ['', 'tap']),
    B(4, 'edDesk', 'sit', 'read', 'page')
  ]);
  S('eddie_cup', '차트 옆의 한 모금', 'edwin_idle', ['rounds', 'afternoon', 'evening', 'bedtime', 'night'], 'eddie tea desk', [
    B(3, 'edTable', 'sit', 'carry', 'tea'),
    B(4, 'edTable', 'blink', 'carry', 'tea steam', null, ['', 'lean']),
    B(4, 'edDesk', 'sit', 'read', 'chart tea')
  ]);
  S('eddie_collar', '가운을 정돈하고', 'edwin_idle', ['morning', 'rounds', 'afternoon', 'evening'], 'eddie', [
    B(3, 'edDesk', 'sit', 'idle', ''),
    B(4, 'edDesk', 'blink', 'adjust', 'stethoscope', null, ['', 'tap']),
    B(3, 'edDesk', 'sit', 'idle', '', null, ['', 'nod'])
  ]);
  S('eddie_clock', '시간을 확인', 'edwin_idle', ANY, 'eddie clock', [
    B(3, 'edDesk', 'sit', 'turn', 'clock', null, ['', 'lean']),
    B(4, 'edDesk', 'blink', 'read', 'chart'),
    B(4, 'edBed', 'sit', 'listen', '', null, ['', 'nod'])
  ]);
  S('eddie_tidy', '나란한 펜과 종이', 'edwin_idle', ['morning', 'rounds', 'evening', 'bedtime'], 'eddie desk', [
    B(3, 'edDesk', 'sit', 'carry', 'paper pen'),
    B(4, 'edDesk', 'blink', 'adjust', 'paper', null, ['', 'reach']),
    B(4, 'edDesk', 'sit', 'adjust', 'pen clean', null, ['', 'tap'])
  ]);
  S('eddie_window', '창가를 확인', 'edwin_idle', ['morning', 'rounds', 'evening', 'bedtime'], 'eddie window', [
    B(3, 'edWindow', 'sit', 'turn', 'curtain'),
    B(4, 'edWindow', 'blink', 'check', 'curtain', null, ['', 'reach']),
    B(4, 'edWindow', 'sit', 'idle', '', null, ['', 'lean'])
  ]);
  S('eddie_drowse', '펜을 내려놓고', 'edwin_idle', ['lunch', 'bedtime', 'night'], 'eddie desk bed', [
    B(3, 'edDesk', 'sleep', 'write', 'pen chart'),
    B(5, 'edDesk', 'sleep', 'sit', '', null, ['', 'doze']),
    B(4, 'edDesk', 'sleep', 'adjust', 'pen', null, ['', 'nod'])
  ]);

  // 97–104: Ai notices and uses objects even when nobody clicks anything.
  S('ai_water', '혼자 마신 물', 'ai_routine', ['dawn', 'morning', 'afternoon', 'bedtime', 'night'], 'ai tea', [
    B(3, 'aiTable', 'idle', 'read', 'tea water'),
    B(4, 'aiTable', 'drink', 'write', 'tea'),
    B(4, 'aiBed', 'sit', 'read', '', null, ['sway', ''])
  ]);
  S('ai_curtain', '틈새를 조금', 'ai_routine', ['dawn', 'morning', 'rounds'], 'ai window', [
    B(3, 'aiWindow', 'idle', 'read', 'curtain'),
    B(4, 'aiWindow', 'stretch', 'write', 'curtain sunbeam', null, ['reach', ''], true),
    B(4, 'aiWindow', 'idle', 'read', 'sunbeam', null, ['peek', ''], true)
  ]);
  S('ai_dust', '빛 속의 먼지', 'ai_routine', ['morning', 'rounds', 'afternoon'], 'ai window', [
    B(3, 'aiWindow', 'idle', 'read', 'sunbeam dust'),
    B(4, 'aiWindow', 'wave', 'write', 'dust', null, ['reach', '']),
    B(4, 'aiWindow', 'float', 'read', 'dust sparkles', null, ['sway', ''])
  ]);
  S('ai_humming', '작게 따라 부르기', 'ai_routine', ['morning', 'afternoon', 'evening'], 'ai radio', [
    B(3, 'aiFloor', 'idle', 'read', 'music'),
    B(4, 'aiFloor', 'dance', 'write', 'notes', null, ['sway', '']),
    B(4, 'aiFloor', 'idle', 'read', 'music', null, ['tap', ''])
  ]);
  S('ai_floor_steps', '타일을 따라', 'ai_routine', ['morning', 'afternoon'], 'ai', [
    B(3, 'aiFloor', 'idle', 'read', 'footsteps'),
    B(4, 'aiTable', 'idle', 'write', 'footsteps', null, ['hop', '']),
    B(4, 'aiFloor', 'idle', 'read', 'footsteps', null, ['rock', ''])
  ]);
  S('ai_paper_plane', '시험 비행', 'ai_routine', ['afternoon', 'evening'], 'ai desk', [
    B(3, 'aiTable', 'paper', 'read', 'paper'),
    B(4, 'aiFloor', 'wave', 'write', 'plane', null, ['reach', '']),
    B(4, 'aiFloor', 'float', 'read', 'plane sparkles', null, ['lean', ''])
  ]);
  S('ai_leaf', '새로 난 잎', 'ai_routine', ['morning', 'rounds', 'afternoon'], 'ai plant', [
    B(3, 'aiBooks', 'idle', 'read', 'flowers leaf'),
    B(4, 'aiBooks', 'idle', 'read', 'leaf', null, ['peek', '']),
    B(4, 'aiBooks', 'wave', 'read', 'flowers', null, ['tap', ''])
  ]);
  S('ai_sleep_turn', '잠결의 뒤척임', 'ai_routine', ['lunch', 'bedtime', 'night'], 'ai bed', [
    B(4, 'aiBed', 'sleep', 'read', 'blanket zzz'),
    B(4, 'aiBed', 'sleep', 'write', 'pillow blanket', null, ['rock', '']),
    B(6, 'aiBed', 'sleep', 'read', 'zzz blanket')
  ], 1.5, 100);

  // 105–112: The ward carries on around a resting Ai.
  S('eddie_flowers', '꽃병 방향 맞추기', 'edwin_routine', ['morning', 'rounds', 'evening'], 'eddie plant', [
    B(3, 'edTable', 'sit', 'carry', 'flowers'),
    B(4, 'edTable', 'blink', 'adjust', 'flowers leaf', null, ['', 'reach']),
    B(4, 'edTable', 'sit', 'idle', 'flowers', null, ['', 'lean'])
  ]);
  S('eddie_close_curtain', '저녁의 커튼', 'edwin_routine', ['evening', 'bedtime', 'night'], 'eddie window', [
    B(3, 'edWindow', 'sleep', 'reach', 'curtain moon'),
    B(4, 'edWindow', 'sleep', 'adjust', 'curtain', null, ['', 'reach'], false),
    B(4, 'edBed', 'sleep', 'listen', 'moon blanket', null, null, false)
  ]);
  S('eddie_tray_clear', '식사 뒤 정리', 'edwin_routine', ['morning', 'lunch', 'evening'], 'eddie tea desk', [
    B(3, 'edTable', 'sit', 'carry', 'tea crumbs'),
    B(4, 'edTable', 'blink', 'adjust', 'clean', null, ['', 'reach']),
    B(4, 'edDesk', 'sit', 'carry', 'tea', null, ['', 'nod'])
  ]);
  S('eddie_phone', '짧은 연락', 'edwin_routine', ['rounds', 'afternoon', 'evening'], 'eddie desk', [
    B(3, 'edDesk', 'sit', 'carry', 'phone'),
    B(4, 'edDoor', 'blink', 'listen', 'phone', null, ['', 'nod']),
    B(4, 'edDesk', 'sit', 'write', 'chart pen')
  ]);
  S('eddie_book_sort', '다 읽은 책', 'edwin_routine', ['rounds', 'evening', 'bedtime'], 'eddie books', [
    B(3, 'edDesk', 'sit', 'carry', 'book'),
    B(4, 'books', 'read', 'adjust', 'book page', null, ['', 'reach']),
    B(4, 'books', 'read', 'idle', 'book', null, ['', 'nod'])
  ]);
  S('eddie_night_chart', '잠든 사이의 기록', 'edwin_routine', ['bedtime', 'night'], 'eddie desk clock', [
    B(4, 'edBed', 'sleep', 'check', 'pulse blanket'),
    B(5, 'edDesk', 'sleep', 'write', 'chart pen'),
    B(4, 'edDesk', 'sleep', 'turn', 'moon', null, ['', 'lean'])
  ], 1.2);
  S('eddie_radio_lower', '소리를 한 칸 낮춰', 'edwin_routine', ['bedtime', 'night'], 'eddie radio', [
    B(3, 'edDesk', 'sleep', 'listen', 'notes'),
    B(4, 'edDesk', 'sleep', 'adjust', 'music', null, ['', 'tap']),
    B(5, 'edBed', 'sleep', 'sit', 'moon blanket')
  ]);
  S('eddie_night_watch', '곁을 지키는 시간', 'edwin_routine', ['night', 'dawn'], 'eddie bed clock', [
    B(4, 'edBed', 'sleep', 'listen', 'blanket moon'),
    B(4, 'edBed', 'sleep', 'adjust', 'pillow blanket', null, ['', 'reach']),
    B(6, 'edBed', 'sleep', 'sit', 'zzz moon', null, ['', 'doze'])
  ], 1.6, 100);

  window.CityWardStories = { revision: 1, routines: routines, stories: stories };
}());
