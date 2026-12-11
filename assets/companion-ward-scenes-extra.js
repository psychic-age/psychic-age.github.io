/* Authored extended ward choreography. Load after companion-ward-stories.js.
 * F(place, contact, props, poses, gestures, line, seconds) expands one beat.
 * Contacts are type:phase:lead:variant; every scene below is authored once.
 */
(function () {
  'use strict';
  const ward = window.CityWardStories;
  if (!ward || !Array.isArray(ward.stories)) return;
  const D = 'morning rounds lunch afternoon evening';
  const Q = 'dawn lunch evening bedtime night';
  const L = 'bedtime night';
  const A = 'dawn morning rounds lunch afternoon evening bedtime night';
  const places = {
    pair: [[350,395,1],[490,400,-1]], hand: [[350,395,1],[480,400,-1]],
    close: [[350,395,1],[430,400,-1]], side: [[350,395,1],[430,400,1]],
    back: [[370,395,1],[445,400,1]], chair: [[340,395,1],[425,400,-1]],
    bed: [[180,340,1],[305,380,-1]], bedclose: [[180,340,1],[260,370,-1]],
    medical: [[350,395,1],[470,400,-1]], table: [[440,395,1],[570,400,-1]],
    desk: [[525,395,1],[655,400,-1]], floor: [[400,410,1],[530,410,-1]],
    door: [[545,410,1],[675,405,-1]], doorclose: [[545,410,1],[625,405,-1]],
    window: [[230,370,1],[355,390,-1]], windowclose: [[250,380,1],[335,390,-1]],
    books: [[660,380,-1],[535,400,1]], plant: [[550,380,1],[680,400,-1]],
    aiBed: [[180,340,1],[655,400,-1]], aiWindow: [[230,370,1],[655,400,-1]],
    aiFloor: [[370,410,1],[655,400,-1]], aiTable: [[440,395,1],[655,400,-1]],
    edDesk: [[180,340,1],[655,400,-1]], edTable: [[180,340,1],[570,400,-1]],
    edWindow: [[180,340,1],[355,390,-1]], edDoor: [[180,340,1],[675,405,-1]]
  };
  function F(place, touch, props, poses, gestures, line, seconds) {
    const xy = places[place];
    const p = (poses || 'idle idle').split(' ');
    const g = (gestures || '- -').split(' ');
    const step = { duration: seconds || 3, effects: props ? props.split(' ') : [] };
    ['ai','eddie'].forEach(function (who,i) {
      step[who] = { x: xy[i][0], y: xy[i][1], facing: xy[i][2], pose: p[i] };
      if (g[i] && g[i] !== '-') step[who].gesture = g[i];
    });
    if (touch) {
      const c = touch.split(':');
      step.contact = { type: c[0], phase: c[1] || 'hold', lead: c[2] || 'ai',
        variant: Number(c[3]) || 0, strength: 0.85 };
    }
    if (line) {
      const at = line.indexOf('|');
      step.bubble = { who: line.slice(0,at), text: line.slice(at+1) };
    }
    return step;
  }
  const extra = [];
  function S(id, label, family, hours, triggers, steps, followups) {
    const story = { id: id, label: label, family: family,
      routines: hours.split(' '), trigger: triggers.split(' '), steps: steps,
      weight: 1, cooldown: 200 };
    if (family.indexOf('affection_') === 0 || id === 'med_blood_draw') story.featured = true;
    if (followups) story.followups = followups.split(' ');
    extra.push(story);
  }

  // 001–008. Embraces have different approaches, arm placement, and releases.
  S('aff_front_hug','먼저 벌린 두 팔','affection_embrace',D,'ai eddie hug',[
    F('pair','hug:reach','','idle idle','reach -','ai|이리 와.'),
    F('close','hug:touch','','idle idle','cuddle -'),
    F('close','hug:squeeze','','blink idle','squeeze pat'),
    F('pair','hug:release','','idle idle','sway nod')
  ]);
  S('aff_eddie_hug','에디 쪽에서 먼저','affection_embrace','evening bedtime','ai eddie hug',[
    F('hand','hug:reach:eddie','','idle idle','- reach'),
    F('close','hug:touch:eddie','','blink idle','- cuddle'),
    F('close','hug:hold:eddie','','idle idle','lean pat','ai|웬일이야.'),
    F('hand','hug:release:eddie','','idle idle','peek nod')
  ]);
  S('aff_side_hug','옆구리에 한 팔','affection_embrace','lunch afternoon evening','ai eddie hug',[
    F('hand','arm_link:reach','','idle idle','reach -'),
    F('side','side_hug:touch','','idle idle','lean -'),
    F('side','side_hug:sway','','idle idle','sway sway'),
    F('pair','side_hug:release','','idle idle','sway nod')
  ]);
  S('aff_back_hug','뒤에서 멈춰 세우기','affection_embrace','afternoon evening','ai eddie hug',[
    F('pair','','chart','idle read','peek -'),
    F('back','back_hug:reach','','idle idle','reach -'),
    F('back','back_hug:hold','','idle idle','cuddle -','ai|잠깐만.'),
    F('side','back_hug:release','','idle idle','lean nod')
  ]);
  S('aff_seated_hug','의자 옆으로 가까이','affection_embrace',Q,'ai eddie hug bed',[
    F('hand','','book','sit read'),
    F('chair','hug:reach','','sit sit','reach -'),
    F('chair','hug:hold','','sit sit','cuddle pat'),
    F('chair','hug:release','','sit listen','doze nod')
  ]);
  S('aff_blanket_hug','담요째로','affection_embrace','dawn bedtime night','ai eddie hug bed',[
    F('bed','','blanket','sit listen','shiver -'),
    F('bedclose','hug:touch:eddie','blanket','sit sit','- reach'),
    F('bedclose','hug:hold:eddie','blanket','sit sit','lean rub'),
    F('bed','hug:release:eddie','blanket','sit listen','doze -')
  ]);
  S('aff_hug_sway','같은 박자로','affection_embrace','afternoon evening','ai eddie hug radio',[
    F('hand','two_hand_hold:reach','notes'),
    F('close','hug:touch','music','idle idle','cuddle -'),
    F('close','hug:sway','notes','idle idle','sway sway'),
    F('hand','hug:release','','idle idle','clap nod')
  ]);
  S('aff_slow_release','팔을 늦게 놓고','affection_embrace','evening bedtime night','ai eddie hug',[
    F('close','hug:touch','','idle idle','cuddle -'),
    F('close','hug:squeeze','','blink idle','squeeze pat'),
    F('hand','two_hand_hold:hold','','idle idle','reach reach','ai|손은 아직.'),
    F('hand','hand_hold:hold','','idle listen','sway -')
  ],'aff_thumb_rub quiet_shared_pause');

  // 009–016. Hand contact includes fingers, palms, and joined movement.
  S('aff_interlace','손가락 사이로','affection_hands',A,'ai eddie hand',[
    F('pair','hand_hold:reach'), F('hand','hand_hold:touch','','idle idle','reach reach'),
    F('hand','hand_hold:squeeze','','idle idle','squeeze squeeze'),
    F('hand','hand_hold:hold','','blink listen','sway -')
  ],'aff_thumb_rub');
  S('aff_pinky_promise','새끼손가락 약속','affection_hands',D,'ai eddie hand',[
    F('pair','pinky:reach','','idle idle','offer -','ai|약속해.'),
    F('hand','pinky:touch','','idle idle','reach reach'),
    F('hand','pinky:squeeze','','idle idle','tap nod'),
    F('pair','pinky:release','','idle idle','sway -')
  ]);
  S('aff_thumb_rub','엄지 끝의 움직임','affection_hands',Q,'ai eddie hand',[
    F('hand','hand_hold:touch'), F('hand','thumb_rub:touch:eddie','','idle listen','- rub'),
    F('hand','thumb_rub:hold:eddie','','blink listen','lean rub'),
    F('hand','hand_hold:hold','','idle listen','doze -')
  ],'quiet_shared_pause');
  S('aff_palm_lines','손바닥의 선','affection_hands','lunch afternoon evening','ai eddie hand',[
    F('hand','palm_trace:reach','','idle idle','offer reach'),
    F('hand','palm_trace:touch','','idle idle','tap -'),
    F('hand','palm_trace:hold','','idle listen','brush -','ai|여기 길다.'),
    F('pair','palm_trace:release','','idle idle','peek nod')
  ]);
  S('aff_warm_fingers','차가운 손끝','affection_hands','dawn evening bedtime night','ai eddie hand',[
    F('hand','hand_warm:reach:eddie','','idle idle','shiver reach'),
    F('hand','hand_warm:touch:eddie','','idle idle','- rub'),
    F('hand','hand_warm:hold:eddie','','idle listen','lean rub'),
    F('hand','hand_hold:hold','','blink listen','- nod')
  ]);
  S('aff_two_hands','양손으로 붙잡기','affection_hands',D,'ai eddie hand',[
    F('pair','two_hand_hold:reach','','idle idle','reach -'),
    F('hand','two_hand_hold:touch','','idle idle','reach reach'),
    F('hand','two_hand_hold:sway','','idle idle','rock sway'),
    F('hand','two_hand_hold:release','','idle listen','clap nod')
  ]);
  S('aff_hand_invite','손잡고 창가로','affection_hands','morning afternoon evening','ai eddie hand window',[
    F('pair','hand_hold:reach','','idle idle','reach -','ai|같이 가.'),
    F('hand','hand_hold:touch'), F('window','hand_hold:hold','sunbeam','idle idle','sway -'),
    F('window','hand_hold:release','','idle listen','peek nod')
  ]);
  S('aff_sleeve_to_hand','소매 대신 손','affection_hands','morning afternoon evening bedtime','ai eddie hand',[
    F('pair','sleeve_tug:reach','','idle idle','reach -'),
    F('hand','sleeve_tug:touch','','idle idle','reach -'),
    F('hand','hand_hold:touch:eddie','','idle idle','- offer','eddie|이쪽.'),
    F('hand','hand_hold:hold','','idle listen','sway -')
  ]);

  // 017–024. Grooming exchanges the active and passive roles.
  S('aff_bangs_tuck','눈 앞의 머리카락','affection_groom',D,'ai eddie hug',[
    F('hand','','comb','blink idle','shake -'),
    F('close','hair_tuck:reach:eddie','','idle idle','- reach'),
    F('close','hair_tuck:touch:eddie','','blink idle','- brush'),
    F('hand','hair_tuck:release:eddie','','idle idle','peek nod')
  ]);
  S('aff_head_pat','머리 위에 가만히','affection_groom',Q,'ai eddie hug',[
    F('hand','head_pat:reach:eddie'), F('close','head_pat:touch:eddie','','blink idle','- pat'),
    F('close','head_pat:hold:eddie','','idle listen','lean pat'),
    F('hand','head_pat:release:eddie','','idle idle','sway -')
  ]);
  S('aff_hair_brush','빗질하는 동안','affection_groom','morning evening bedtime','ai eddie hug bed',[
    F('hand','','comb','sit carry'), F('chair','hair_brush:reach:eddie','comb','sit idle'),
    F('chair','hair_brush:hold:eddie','comb','sit idle','- brush'),
    F('hand','hair_brush:release:eddie','mirror','sit idle','peek nod')
  ]);
  S('aff_hairclip','핀을 꽂는 자리','affection_groom','morning afternoon','ai eddie hug',[
    F('hand','','hairclip mirror','idle offer','peek -'),
    F('close','hair_tuck:touch:eddie','hairclip','idle idle','- reach'),
    F('close','hair_tuck:hold:eddie','hairclip','blink idle','- tap'),
    F('hand','hair_tuck:release:eddie','mirror','idle idle','nod nod')
  ]);
  S('aff_collar_fix','깃을 펴 주기','affection_groom','morning rounds evening','ai eddie hug',[
    F('hand','','','idle idle','peek -'), F('close','button_fix:reach','','idle idle','reach -'),
    F('close','button_fix:hold','','idle idle','brush -','ai|깃이 접혔어.'),
    F('hand','button_fix:release','','idle adjust','nod nod')
  ]);
  S('aff_button_fix','단추 한 개','affection_groom','morning evening','ai eddie hug',[
    F('hand','button_fix:reach:eddie','','idle idle','- reach'),
    F('close','button_fix:touch:eddie','','idle idle','- tap'),
    F('close','button_fix:hold:eddie','','idle idle','- press'),
    F('hand','button_fix:release:eddie','','idle idle','peek nod')
  ]);
  S('aff_face_wipe','수건의 모서리','affection_groom','morning lunch evening','ai eddie hug tea',[
    F('hand','','towel','idle carry'), F('close','face_wipe:reach:eddie','towel'),
    F('close','face_wipe:hold:eddie','towel','blink idle','- wipe'),
    F('hand','face_wipe:release:eddie','mirror','idle idle','peek nod')
  ]);
  S('aff_sleeve_fold','걷어 준 소매','affection_groom','morning rounds afternoon','ai eddie hand',[
    F('hand','wrist:reach:eddie','','idle idle','offer reach'),
    F('hand','sleeve_tug:touch:eddie','','idle idle','- wrap'),
    F('hand','button_fix:hold:eddie','','idle idle','- press'),
    F('pair','wrist:release:eddie','','wave idle','sway nod')
  ]);

  // 025–032. Comfort has a physical cause and a quiet ending.
  S('aff_shoulder_pat','어깨를 두 번','affection_comfort',A,'ai eddie hug',[
    F('pair','','chart','idle read'), F('close','shoulder_pat:reach','','idle idle','reach -'),
    F('close','shoulder_pat:hold','','idle listen','pat -'),
    F('hand','shoulder_pat:release','','idle listen','nod nod')
  ]);
  S('aff_back_pat','등을 토닥이며','affection_comfort',Q,'ai eddie hug',[
    F('close','hug:touch:eddie','','idle idle','lean reach'),
    F('close','hug:hold:eddie','','idle idle','- pat'),
    F('close','hug:sway:eddie','','blink listen','sway pat'),
    F('hand','hug:release:eddie','','idle listen','sigh -')
  ]);
  S('aff_forehead_touch','이마에 닿은 손','affection_comfort','evening bedtime night','ai eddie hug',[
    F('hand','forehead_check:reach:eddie'), F('close','forehead_check:touch:eddie','','blink idle','lean lean'),
    F('close','forehead_check:hold:eddie','','idle listen','lean -'),
    F('hand','forehead_check:release:eddie','','idle idle','nod nod')
  ]);
  S('aff_cheek_brush','뺨을 스치는 손','affection_comfort',Q,'ai eddie hug',[
    F('hand','cheek_touch:reach:eddie'), F('close','cheek_touch:touch:eddie','','blink idle','- brush'),
    F('close','cheek_touch:hold:eddie','','idle listen','lean -'),
    F('hand','cheek_touch:release:eddie','','idle listen','peek -')
  ]);
  S('aff_chilly_arms','팔을 덥혀 주며','affection_comfort','dawn evening bedtime night','ai eddie hug',[
    F('hand','','blanket','idle idle','shiver -'), F('close','support:touch:eddie','','idle idle','- reach'),
    F('close','support:hold:eddie','','idle idle','- rub'),
    F('hand','blanket_tuck:hold:eddie','blanket','sit idle','- wrap')
  ]);
  S('aff_steady_stand','일어설 때의 손','affection_comfort','dawn morning lunch bedtime','ai eddie hand bed',[
    F('bed','support:reach:eddie','','sit idle','offer reach'),
    F('bed','balance_support:touch:eddie','','idle idle','lean reach'),
    F('hand','balance_support:hold:eddie','','idle idle','rock -'),
    F('hand','hand_hold:hold','','idle listen','nod nod')
  ]);
  S('aff_breath_together','천천히 같은 박자','affection_comfort',Q,'ai eddie hand',[
    F('hand','two_hand_hold:touch','','sit sit'),
    F('hand','two_hand_hold:hold','','sit sit','sway sway'),
    F('hand','thumb_rub:hold:eddie','','blink listen','sigh rub'),
    F('hand','hand_hold:release','','sit listen','nod nod')
  ]);
  S('aff_waiting_hand','말없이 내민 손','affection_comfort',A,'ai eddie hand',[
    F('pair','hand_hold:reach:eddie','','idle listen','- offer'),
    F('hand','hand_hold:touch:eddie','','blink listen','reach -'),
    F('hand','hand_hold:squeeze','','idle listen','squeeze squeeze'),
    F('hand','hand_hold:hold','','idle listen','lean -')
  ],'quiet_shared_pause');

  // 033–040. Shared weight, linked arms, and supported resting.
  S('aff_shoulder_rest','어깨를 빌려서','affection_lean',Q,'ai eddie hug bed',[
    F('hand','','book','sit read'), F('chair','shoulder_lean:touch','','sit idle','lean -'),
    F('chair','shoulder_lean:hold','','blink listen','doze -'),
    F('chair','shoulder_lean:release','','sit listen','yawn nod')
  ]);
  S('aff_arm_link','팔짱을 끼고','affection_lean',D,'ai eddie hug hand',[
    F('hand','arm_link:reach','','idle idle','reach -'), F('side','arm_link:touch','','idle idle','lean -'),
    F('side','arm_link:hold','','idle idle','sway -'), F('windowclose','arm_link:hold','sunbeam','idle listen','peek -')
  ]);
  S('aff_back_to_back','등에 기대는 휴식','affection_lean','lunch evening bedtime','ai eddie hug',[
    F('side','','book','sit read'), F('back','back_hug:touch:eddie','','sit sit','lean lean'),
    F('back','back_hug:hold:eddie','','sit listen','doze -'), F('side','back_hug:release:eddie','','sit listen','stretch nod')
  ]);
  S('aff_arm_pillow','팔 위에 잠깐','affection_lean','lunch bedtime night','ai eddie hug bed',[
    F('bed','support:reach:eddie','pillow','sit idle'), F('bedclose','shoulder_lean:touch','pillow','sit sit','lean -'),
    F('bedclose','shoulder_lean:hold','pillow','blink listen','doze -'), F('bed','pillow_adjust:hold:eddie','pillow','sleep idle','- reach')
  ]);
  S('aff_cheek_lean','손바닥에 기대어','affection_lean',Q,'ai eddie hug',[
    F('hand','cheek_touch:reach:eddie','','idle idle','- offer'), F('close','cheek_touch:touch:eddie','','blink idle','nuzzle -'),
    F('close','cheek_touch:hold:eddie','','idle listen','lean -'), F('hand','cheek_touch:release:eddie','','idle listen','sway -')
  ]);
  S('aff_hide_shoulder','어깨 뒤로 얼굴을','affection_lean','afternoon evening','ai eddie hug',[
    F('hand','','photo','paper read','peek -'), F('side','side_hug:touch','','idle idle','peek -'),
    F('side','shoulder_lean:hold','','blink listen','nuzzle -','ai|그 사진은 넣어.'), F('hand','side_hug:release','','idle carry','sigh nod')
  ]);
  S('aff_joined_steps','발을 맞춰서','affection_lean','morning afternoon evening','ai eddie hand',[
    F('hand','hand_hold:touch'), F('floor','hand_hold:hold','footsteps','idle idle','rock rock'),
    F('window','hand_hold:hold','footsteps','idle idle','tiptoe -'), F('window','hand_hold:release','','idle idle','clap nod')
  ]);
  S('aff_drowsy_lean','책보다 무거운 고개','affection_lean',L,'ai eddie hug bed books',[
    F('chair','','book','read read'), F('chair','shoulder_lean:touch','book','blink idle','doze -'),
    F('chair','shoulder_lean:hold','','sit listen','doze pat'), F('chair','side_hug:hold:eddie','blanket','sit sit','doze -')
  ]);

  // 041–048. Brief encounters unfold into contact, then return to the room.
  S('aff_open_arms','돌아온 사람에게','affection_reunion','afternoon evening','ai eddie hug',[
    F('door','hug:reach','','wave idle','reach -'), F('doorclose','hug:touch','','idle idle','cuddle -'),
    F('doorclose','hug:squeeze','','idle idle','squeeze pat'), F('hand','hug:release','','idle idle','sway nod')
  ]);
  S('aff_welcome_hands','먼저 받은 두 손','affection_reunion','morning afternoon evening','ai eddie hand',[
    F('door','two_hand_hold:reach','','idle carry','reach -'), F('door','two_hand_hold:touch','','idle idle','reach reach'),
    F('hand','two_hand_hold:sway','','idle idle','rock sway'), F('hand','hand_hold:hold','','idle listen','nod -')
  ]);
  S('aff_door_pause','문 앞에서 한 번 더','affection_reunion','rounds afternoon evening','ai eddie hug',[
    F('door','sleeve_tug:reach','','idle turn','reach -'), F('door','sleeve_tug:touch','','idle idle','lean -'),
    F('doorclose','hug:hold','','idle idle','cuddle pat'), F('door','hand_hold:release','','wave idle','sway nod')
  ]);
  S('aff_coat_close','가운 자락을 당겨','affection_reunion','afternoon evening','ai eddie hug',[
    F('pair','coat_tug:reach','','idle idle','reach -'), F('hand','coat_tug:touch','','idle idle','lean -'),
    F('close','hug:touch','','idle idle','cuddle -'), F('close','hug:hold','','blink listen','sway pat')
  ]);
  S('aff_goodnight_hand','잘 자라는 손짓','affection_reunion',L,'ai eddie hand bed',[
    F('bed','hand_hold:reach','','sit listen','offer -'), F('bed','pinky:touch','','sit idle','reach reach'),
    F('bed','hand_hold:hold','','blink listen','doze -'), F('bed','hand_hold:release','blanket','sleep idle','- pat')
  ]);
  S('aff_lingering_fingers','손끝이 마지막으로','affection_reunion','evening bedtime','ai eddie hand',[
    F('close','hug:hold','','idle listen','lean pat'), F('hand','two_hand_hold:touch','','idle idle','reach reach'),
    F('hand','pinky:hold','','idle listen','tap -'), F('pair','pinky:release','','wave idle','sway nod')
  ]);
  S('aff_walk_to_bed','돌아가는 길도 함께','affection_reunion','lunch bedtime night','ai eddie hand bed',[
    F('hand','arm_link:touch:eddie','','idle idle','lean reach'), F('bed','support:hold:eddie','','idle idle','lean -'),
    F('bed','support:hold:eddie','','sit idle','- reach'), F('bed','blanket_tuck:hold:eddie','blanket','sit listen','- wrap')
  ]);
  S('aff_seat_invite','앉을 자리를 짚고','affection_reunion','lunch evening bedtime','ai eddie hug bed',[
    F('hand','','','sit idle','tap -'), F('chair','hand_hold:touch','','sit sit','reach reach'),
    F('chair','side_hug:hold','','sit listen','lean -'), F('chair','shoulder_lean:hold','','blink listen','doze -')
  ]);

  // 049–056. Complete, non-graphic clinical workflows with visible instruments.
  S('med_blood_draw','차분하게 채혈','clinical_procedure','morning rounds afternoon','ai eddie medical',[
    F('medical','blood_draw:prepare:eddie','medical_tray gloves tourniquet','sit idle','offer check','eddie|팔을 이쪽에.'),
    F('medical','blood_draw:clean:eddie','antiseptic swab cotton','sit idle','- wipe'),
    F('medical','blood_draw:insert:eddie','syringe tourniquet','sit idle','- check'),
    F('medical','blood_draw:draw:eddie','syringe vial','sit idle','- draw',null,4),
    F('medical','blood_draw:withdraw:eddie','vial cotton','sit idle','- draw'),
    F('medical','blood_draw:press:eddie','gauze cotton','sit idle','- press','eddie|조금만 누르고 있자.'),
    F('medical','blood_draw:wrap:eddie','bandage_strip plaster','sit idle','- wrap')
  ],'med_gauze_pressure med_after_water med_arm_rest');
  S('med_arm_pressure','팔에 감긴 밴드','clinical_procedure','morning rounds evening','ai eddie bed',[
    F('medical','wrist:reach:eddie','tourniquet','sit idle'), F('medical','wrist:hold:eddie','tourniquet pulse','sit idle','- wrap'),
    F('medical','support:hold:eddie','pulse clock','sit idle','- check'), F('medical','wrist:release:eddie','chart pen','sit write','- tap')
  ]);
  S('med_temperature_scan','체온을 확인하고','clinical_procedure','dawn morning rounds bedtime','ai eddie bed',[
    F('medical','','thermometer','sit carry'), F('medical','forehead_check:reach:eddie','thermometer','sit idle'),
    F('medical','forehead_check:touch:eddie','thermometer','blink idle','- check'), F('medical','forehead_check:release:eddie','chart','sit write'),
    F('medical','','clean','sit adjust')
  ]);
  S('med_listen_chest','청진기의 차가움','clinical_procedure','morning rounds evening','ai eddie bed',[
    F('medical','','stethoscope clean','sit adjust'), F('medical','stethoscope:reach:eddie','stethoscope','sit idle'),
    F('medical','stethoscope:touch:eddie','stethoscope pulse','sit idle','shiver check'), F('medical','stethoscope:hold:eddie','pulse','sit idle','sway -'),
    F('medical','stethoscope:release:eddie','chart pen','sit write')
  ]);
  S('med_dressing_change','새로 붙이는 거즈','clinical_procedure','rounds afternoon evening','ai eddie bed',[
    F('medical','bandage:prepare:eddie','medical_tray gauze','sit idle'), F('medical','bandage:clean:eddie','swab antiseptic','sit idle','- wipe'),
    F('medical','bandage:press:eddie','gauze','sit idle','- press'), F('medical','bandage:wrap:eddie','bandage_strip plaster','sit idle','- wrap'),
    F('medical','bandage:release:eddie','chart','sit write')
  ]);
  S('med_fingertip_monitor','손끝의 작은 불빛','clinical_procedure','morning rounds bedtime','ai eddie hand',[
    F('medical','wrist:reach:eddie','pulse','sit idle','offer reach'), F('medical','pinky:touch:eddie','pulse clock','sit idle','- check'),
    F('medical','pinky:hold:eddie','pulse','sit idle','- tap'), F('medical','wrist:release:eddie','chart pen','sit write')
  ]);
  S('med_eye_light','빛을 따라 눈만','clinical_procedure','rounds afternoon','ai eddie',[
    F('medical','forehead_check:reach:eddie','lantern','sit idle'), F('medical','forehead_check:touch:eddie','lantern','blink idle','- check'),
    F('medical','cheek_touch:hold:eddie','lantern','idle idle','peek -','eddie|눈만 따라와.'), F('medical','forehead_check:release:eddie','chart','sit write')
  ]);
  S('med_breath_count','고른 호흡','clinical_procedure','morning rounds evening','ai eddie bed',[
    F('medical','stethoscope:reach:eddie','stethoscope','sit idle'), F('medical','stethoscope:hold:eddie','pulse','sit idle','sway -'),
    F('medical','stethoscope:hold:eddie','clock','sit idle','sigh check'), F('medical','stethoscope:release:eddie','chart pen','sit write')
  ]);

  // 057–064. Preparation gives the objects and hands their own choreography.
  S('med_tray_layout','쟁반의 순서','clinical_setup','morning rounds','ai eddie desk',[
    F('table','','medical_tray','sit carry'), F('table','','cotton swab','idle adjust','peek reach'),
    F('table','','vial gloves','idle adjust','- tap'), F('medical','support:reach:eddie','medical_tray','sit idle','offer reach')
  ]);
  S('med_sleeve_prepare','진료 전에 소매부터','clinical_setup','morning rounds afternoon','ai eddie hand',[
    F('medical','wrist:reach:eddie','','sit idle','offer reach'), F('medical','sleeve_tug:touch:eddie','','sit idle','- wrap'),
    F('medical','button_fix:hold:eddie','','sit idle','- press'), F('medical','wrist:hold:eddie','pillow','sit idle','- check'),
    F('medical','wrist:release:eddie','medical_tray','sit idle')
  ]);
  S('med_arm_cushion','팔 아래 작은 쿠션','clinical_setup','rounds afternoon evening','ai eddie bed',[
    F('medical','','pillow','sit carry'), F('medical','support:reach:eddie','pillow','sit idle','offer reach'),
    F('medical','support:hold:eddie','pillow','sit idle','lean press'), F('medical','wrist:hold:eddie','','sit idle','- check')
  ]);
  S('med_tourniquet_fit','밴드 길이를 맞춰','clinical_setup','morning rounds afternoon','ai eddie hand',[
    F('medical','wrist:reach:eddie','tourniquet','sit idle'), F('medical','blood_draw:tourniquet:eddie','tourniquet','sit idle','- wrap'),
    F('medical','wrist:hold:eddie','tourniquet pulse','sit idle','- check'), F('medical','blood_draw:release:eddie','tourniquet','sit idle','- reach')
  ]);
  S('med_vial_label','작은 이름표','clinical_setup','rounds afternoon','ai eddie desk',[
    F('table','','vial sticker','sit carry'), F('table','','paper pen','paper write','peek -'),
    F('table','','vial sticker','idle adjust','- press'), F('table','','medical_tray vial','idle carry','nod nod')
  ]);
  S('med_hands_clean','손끝까지 깨끗이','clinical_setup','morning rounds lunch evening','ai eddie hand',[
    F('hand','','water clean','idle carry','offer -'), F('hand','two_hand_hold:touch:eddie','clean','idle idle','- rub'),
    F('hand','palm_trace:hold:eddie','clean','idle idle','- brush'), F('hand','hand_warm:hold:eddie','towel','idle idle','- wipe'),
    F('hand','hand_hold:release:eddie','','idle idle','sway nod')
  ]);
  S('med_wrist_label','손목의 이름표','clinical_setup','morning rounds','ai eddie hand',[
    F('medical','','chart','sit read'), F('medical','wrist:reach:eddie','ribbon','sit idle','offer reach'),
    F('medical','wrist:hold:eddie','ribbon chart','sit idle','- check'), F('medical','wrist:release:eddie','chart pen','sit write')
  ]);
  S('med_warm_before','찬 손을 덥힌 뒤','clinical_setup','dawn morning rounds','ai eddie hand',[
    F('medical','hand_warm:reach:eddie','towel','sit idle','shiver reach'), F('medical','hand_warm:hold:eddie','towel','sit idle','- rub'),
    F('medical','wrist:hold:eddie','pulse','sit idle','- check'), F('medical','hand_warm:release:eddie','medical_tray','sit idle','nod -')
  ]);

  // 065–072. Aftercare has a separate visible sequence, not a new procedure name.
  S('med_gauze_pressure','거즈를 누르는 동안','clinical_followup','morning rounds afternoon evening','ai eddie hand bed',[
    F('medical','blood_draw:press:eddie','gauze cotton','sit idle','- press'), F('medical','wrist:hold:eddie','gauze','sit idle','offer press'),
    F('medical','bandage:wrap:eddie','bandage_strip','sit idle','- wrap'), F('medical','bandage:release:eddie','plaster','sit idle','nod nod')
  ],'med_after_water');
  S('med_bandage_inspect','들뜨지 않도록','clinical_followup','rounds afternoon evening bedtime','ai eddie hand',[
    F('medical','wrist:reach:eddie','plaster','sit idle','offer reach'), F('medical','bandage:press:eddie','plaster','sit idle','- check'),
    F('medical','bandage:wrap:eddie','bandage_strip','sit idle','- press'), F('medical','wrist:release:eddie','','wave idle','sway nod')
  ]);
  S('med_sample_store','마개를 닫은 뒤','clinical_followup','rounds afternoon','ai eddie desk',[
    F('table','','vial medical_tray','sit carry'), F('table','','vial','idle adjust','peek wrap'),
    F('table','','vial sticker','idle adjust','- press'), F('desk','','chart pen medical_tray','idle write','nod -')
  ]);
  S('med_tray_clear','진료 도구를 거두며','clinical_followup','rounds afternoon evening','ai eddie desk',[
    F('medical','','medical_tray swab','sit carry'), F('table','','medical_tray gloves','sit adjust','- wrap'),
    F('table','','clean towel','idle adjust','- wipe'), F('medical','hand_hold:touch:eddie','','idle listen','reach reach')
  ]);
  S('med_result_show','기록을 함께 확인','clinical_followup','rounds afternoon evening','ai eddie desk',[
    F('desk','','chart pen','idle write'), F('desk','','chart','paper offer','peek -'),
    F('desk','','chart pulse','paper check','tap check'), F('hand','hand_hold:touch','','idle listen','nod nod')
  ]);
  S('med_both_wrists','다른 손도 한 번','clinical_followup','morning rounds evening','ai eddie hand',[
    F('medical','wrist:reach:eddie:0','pulse','sit idle','offer reach'), F('medical','wrist:hold:eddie:0','pulse clock','sit idle','- check'),
    F('medical','wrist:touch:eddie:1','pulse','sit idle','offer reach'), F('medical','wrist:hold:eddie:1','chart','sit idle','- check'),
    F('medical','wrist:release:eddie','pen','sit write')
  ]);
  S('med_temperature_note','수치를 적는 동안','clinical_followup','dawn morning bedtime night','ai eddie bed clock',[
    F('bed','forehead_check:touch:eddie','thermometer','sit idle','- check'), F('bed','forehead_check:release:eddie','thermometer','sit idle'),
    F('bed','','chart pen','sit write','doze -'), F('bed','blanket_tuck:hold:eddie','blanket','sit idle','- wrap')
  ]);
  S('med_after_water','끝난 뒤의 한 모금','clinical_followup','morning rounds afternoon evening','ai eddie tea',[
    F('medical','wrist:release:eddie','plaster','sit idle'), F('table','','water_glass','sit offer','reach offer'),
    F('table','','water_glass','drink listen'), F('table','hand_hold:touch','','idle listen','nod nod')
  ]);

  // 073–080. Recovery moves from clinical support back into ordinary life.
  S('med_arm_rest','팔을 편히 놓고','clinical_recovery','rounds afternoon evening','ai eddie bed',[
    F('medical','support:reach:eddie','pillow','sit idle'), F('medical','support:hold:eddie','pillow','sit idle','lean -'),
    F('medical','wrist:release:eddie','plaster','sit listen'), F('medical','','book','read listen')
  ]);
  S('med_sleeve_restore','소매를 다시 내려','clinical_recovery','morning rounds afternoon evening','ai eddie hand',[
    F('medical','wrist:hold:eddie','plaster','sit idle'), F('medical','sleeve_tug:touch:eddie','','sit idle','- reach'),
    F('medical','button_fix:hold:eddie','','sit idle','- press'), F('hand','hand_hold:release:eddie','','idle idle','sway nod')
  ]);
  S('med_plaster_corner','모서리만 한 번 더','clinical_recovery','rounds afternoon evening','ai eddie hand',[
    F('hand','wrist:reach','','idle idle','offer reach'), F('hand','bandage:press:eddie','plaster','idle idle','- press'),
    F('hand','bandage:wrap:eddie','bandage_strip','idle idle','- wrap'), F('hand','thumb_rub:hold:eddie','','idle listen','- rub')
  ]);
  S('med_finger_motion','손가락을 펴 보며','clinical_recovery','morning rounds afternoon','ai eddie hand',[
    F('hand','wrist:touch:eddie','','idle idle','offer check'), F('hand','palm_trace:hold:eddie','','idle idle','stretch -'),
    F('hand','two_hand_hold:squeeze','','idle idle','squeeze squeeze'), F('hand','hand_hold:release','','wave idle','sway nod')
  ]);
  S('med_balance_walk','첫 걸음은 천천히','clinical_recovery','morning lunch afternoon','ai eddie hand bed',[
    F('medical','balance_support:reach:eddie','','sit idle'), F('medical','balance_support:hold:eddie','','idle idle','lean -'),
    F('floor','balance_support:hold:eddie','footsteps','idle idle','rock -'), F('hand','hand_hold:hold','','idle listen','nod nod')
  ]);
  S('med_rest_after','잠깐 쉬어 가기','clinical_recovery','lunch afternoon bedtime','ai eddie bed hug',[
    F('medical','support:touch:eddie','','idle idle','lean reach'), F('bed','support:hold:eddie','pillow','sit idle'),
    F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap'), F('bed','','zzz blanket','sleep sit')
  ]);
  S('med_posture_reset','등을 곧게 세우고','clinical_recovery','morning rounds afternoon','ai eddie bed',[
    F('medical','','pillow','sit idle','lean -'), F('medical','support:touch:eddie','pillow','sit idle','- reach'),
    F('medical','shoulder_pat:hold:eddie','','sit idle','stretch pat'), F('medical','support:release:eddie','','sit listen','sigh nod')
  ]);
  S('med_finished_hug','끝났다는 신호','clinical_recovery','rounds afternoon evening','ai eddie hug',[
    F('medical','wrist:release:eddie','plaster','sit idle'), F('hand','two_hand_hold:touch','','idle idle','reach reach'),
    F('close','hug:hold','','idle idle','cuddle pat'), F('hand','hug:release','','idle listen','sway nod')
  ]);

  // 081–088. Preparing a snack changes the table and both people's hands.
  S('food_cookie_wrap','잘 안 뜯기는 포장','food_prepare',D,'ai eddie tea',[
    F('table','','cookie paper','paper listen','wrap -'), F('hand','two_hand_hold:touch:eddie','paper','idle idle','reach reach'),
    F('table','','cookie paper','paper adjust','- reach'), F('table','','cookie','cake sit','nod nod')
  ]);
  S('food_cake_portion','한 조각을 나누어','food_prepare','lunch afternoon evening','ai eddie tea',[
    F('table','','cake fork','cake carry'), F('table','wrist:hold:eddie','cake fork','idle idle','- check'),
    F('table','','cake fork','cake offer','reach offer'), F('table','','cake crumbs','cake sit','sway nod')
  ]);
  S('food_strawberry_wash','물기를 털어 내고','food_prepare','morning afternoon','ai eddie tea plant',[
    F('table','','strawberry water','idle carry'), F('table','','strawberry pour','paper adjust','tap wipe'),
    F('table','','strawberry towel','idle adjust','reach wipe'), F('table','','strawberry','cake offer','nod offer')
  ]);
  S('food_napkin_fold','냅킨의 네 모서리','food_prepare','morning lunch evening','ai eddie tea desk',[
    F('table','','napkin','paper listen','tap -'), F('table','','napkin','paper adjust','wrap press'),
    F('table','','napkin fork spoon','idle carry','reach reach'), F('table','','cake tea','sit sit','nod nod')
  ]);
  S('food_spoon_cool','숟가락을 기다리며','food_prepare','morning lunch evening','ai eddie tea',[
    F('table','','soup spoon steam','idle carry'), F('table','wrist:hold:eddie','spoon steam','idle idle','lean check'),
    F('table','','spoon soup','cake offer','sigh offer'), F('table','','soup','cake sit','nod nod')
  ]);
  S('food_soup_stir','그릇 안을 한 바퀴','food_prepare','morning lunch evening','ai eddie tea',[
    F('table','','soup spoon','sit carry'), F('table','','soup spoon steam','paper adjust','tap tap'),
    F('table','wrist:touch:eddie','spoon','idle idle','reach check'), F('table','','soup spoon','cake listen','nod -')
  ]);
  S('food_cookie_break','딱 반으로','food_prepare','afternoon evening','ai eddie tea',[
    F('table','','cookie','idle offer'), F('hand','two_hand_hold:touch','cookie','idle idle','squeeze reach'),
    F('table','','cookie crumbs','cake carry','reach offer'), F('table','','cookie','cake sit','sway nod')
  ]);
  S('food_table_clear_space','접시가 놓일 자리','food_prepare','morning lunch evening','ai eddie tea desk',[
    F('table','','book pen','read carry'), F('desk','','book pen','paper adjust','reach reach'),
    F('table','','napkin','paper adjust','wipe press'), F('table','','soup tea','sit offer','nod offer')
  ]);

  // 089–096. Offering, receiving, spilling, and wiping all use different hands.
  S('food_ai_fork','아이의 포크','food_share','lunch afternoon evening','ai eddie tea',[
    F('table','','cake fork','cake sit'), F('hand','wrist:touch:eddie','fork cake','idle idle','offer reach'),
    F('close','','fork crumbs','cake listen','offer lean'), F('table','','cake fork','sit carry','sway nod')
  ]);
  S('food_eddie_fork','에디가 내민 한 입','food_share','lunch afternoon evening','ai eddie tea',[
    F('table','','cake fork','sit carry'), F('hand','wrist:touch','fork cake','idle idle','reach offer'),
    F('close','','fork crumbs','cake idle','lean offer'), F('hand','face_wipe:touch:eddie','napkin','idle idle','- wipe')
  ]);
  S('food_soup_offer','그릇을 받쳐 들고','food_share','morning lunch evening','ai eddie tea',[
    F('table','','soup spoon','sit carry'), F('hand','support:touch:eddie','soup spoon','sit idle','reach reach'),
    F('hand','','soup spoon steam','cake offer','lean offer'), F('table','','soup napkin','sit carry','nod -')
  ]);
  S('food_last_strawberry','마지막 빨간 한 알','food_share','afternoon evening','ai eddie tea hand',[
    F('table','','strawberry','cake listen','peek -'), F('hand','wrist:touch','strawberry','idle idle','offer reach'),
    F('hand','palm_trace:hold:eddie','strawberry','idle idle','tap check'), F('table','','strawberry crumbs','cake sit','sway nod')
  ]);
  S('food_cream_cheek','크림을 닦아 주며','food_share','lunch afternoon evening','ai eddie tea hug',[
    F('table','','cake crumbs','cake sit'), F('hand','','napkin','idle carry','peek -'),
    F('close','face_wipe:hold:eddie','napkin','blink idle','- wipe'), F('hand','cheek_touch:release:eddie','','idle listen','nod nod')
  ]);
  S('food_cookie_present','양손에 든 과자','food_share','afternoon evening','ai eddie tea hand',[
    F('table','','cookie','cake listen'), F('hand','two_hand_hold:reach','cookie','idle idle','offer reach'),
    F('hand','two_hand_hold:touch','cookie','idle idle','tap reach'), F('table','','cookie crumbs','cake sit','sway nod')
  ]);
  S('food_cover_hot_bowl','뜨거운 그릇 손잡이','food_share','morning lunch evening','ai eddie tea hand',[
    F('table','','soup steam','idle carry'), F('hand','wrist:touch:eddie','towel','idle idle','shiver reach'),
    F('hand','hand_warm:hold:eddie','towel soup','idle idle','- wrap'), F('table','','soup spoon','cake listen','nod -')
  ]);
  S('food_saved_half','남겨 둔 반쪽','food_share','afternoon evening bedtime','ai eddie tea',[
    F('table','','cookie gift','paper listen'), F('table','','cookie','idle offer','reach offer'),
    F('hand','pinky:touch','','idle idle','tap reach','ai|이건 내일 먹어.'), F('table','','gift ribbon','paper adjust','wrap press')
  ]);

  // 097–104. Tea and water have a beginning, a transfer, and a settled ending.
  S('drink_guest_pour','자리를 권한 다음','drink_ritual','morning afternoon evening','ai eddie tea',[
    F('chair','','','sit idle','tap -'), F('table','','tea pour','idle carry','reach offer'),
    F('hand','two_hand_hold:touch','tea','idle idle','offer reach'), F('chair','','tea steam','drink sit','sway -')
  ]);
  S('drink_cup_wrap','수건으로 감싼 잔','drink_ritual','dawn evening bedtime night','ai eddie tea hand',[
    F('table','','tea steam towel','idle carry'), F('hand','hand_warm:touch:eddie','tea towel','idle idle','- wrap'),
    F('hand','two_hand_hold:hold:eddie','tea','drink idle','lean -'), F('hand','hand_hold:release:eddie','','idle listen','nod nod')
  ]);
  S('drink_cups_clink','조심스러운 건배','drink_ritual','afternoon evening','ai eddie tea',[
    F('table','','tea','drink carry'), F('hand','','tea','drink offer','reach reach'),
    F('hand','','tea notes','idle idle','tap tap'), F('table','','tea','drink carry','sway nod')
  ]);
  S('drink_cookie_dip','너무 오래 담가서','drink_ritual','afternoon evening','ai eddie tea',[
    F('table','','cookie tea','cake carry'), F('table','','cookie tea','paper listen','tap -'),
    F('table','','crumbs tea spoon','blink offer','peek reach'), F('table','','spoon tea','cake listen','sigh nod')
  ]);
  S('drink_bed_delivery','침대 곁의 물잔','drink_ritual','dawn bedtime night','ai eddie tea bed',[
    F('table','','water_glass','idle carry'), F('bed','support:reach:eddie','water_glass','sit idle'),
    F('bed','','water_glass','drink offer','lean offer'), F('bed','pillow_adjust:hold:eddie','pillow','sit idle','- reach')
  ]);
  S('drink_saucer_ring','잔이 남긴 둥근 자국','drink_ritual','morning lunch evening','ai eddie tea desk',[
    F('table','','tea water','idle carry'), F('table','','water napkin','paper listen','tap -'),
    F('table','','clean napkin','paper adjust','wipe wipe'), F('table','','tea','idle offer','nod nod')
  ]);
  S('drink_tea_tag','찻잔 밖의 꼬리표','drink_ritual','morning afternoon evening','ai eddie tea desk',[
    F('table','','tea paper ribbon','paper listen'), F('hand','palm_trace:touch','ribbon','idle idle','tap -'),
    F('table','','tea ribbon','paper adjust','wrap press'), F('table','','tea steam','drink carry')
  ]);
  S('drink_steam_shapes','김 사이의 손가락','drink_ritual','dawn afternoon evening','ai eddie tea',[
    F('table','','tea steam','drink carry'), F('hand','palm_trace:reach','steam','idle idle','reach -'),
    F('hand','','steam sparkles','float listen','sway -'), F('table','','tea','drink carry','nod nod')
  ]);

  // 105–112. Table games each have their own object and resolution.
  S('game_puzzle_edge','가장자리부터','game_table','lunch afternoon evening','ai eddie desk',[
    F('table','','puzzle','paper listen','peek -'), F('table','','puzzle','paper adjust','tap reach'),
    F('hand','wrist:touch:eddie','puzzle','idle idle','reach check'), F('table','','puzzle sparkles','idle idle','clap nod')
  ]);
  S('game_dice_roll','주사위가 멈춘 곳','game_table','afternoon evening','ai eddie desk',[
    F('table','','dice','idle offer','offer -'), F('table','','dice','wave idle','toss -'),
    F('table','','dice','idle check','peek check'), F('table','','blocks dice','paper adjust','tap nod')
  ]);
  S('game_chess_move','말 하나를 옮기고','game_table','afternoon evening','ai eddie desk',[
    F('table','','chess','idle read','peek -'), F('table','','chess','paper listen','tap -'),
    F('table','','chess','idle adjust','peek reach'), F('table','','chess question','blink listen','shrug nod')
  ]);
  S('game_card_deal','한 장씩 나누기','game_table','lunch afternoon evening','ai eddie desk',[
    F('table','','cards','paper listen','wrap -'), F('table','','cards','paper offer','offer reach'),
    F('table','','cards','read read','peek -'), F('table','','cards','paper adjust','tap tap')
  ]);
  S('game_memory_pair','같은 그림 찾기','game_table','afternoon evening','ai eddie desk',[
    F('table','','cards photo','paper listen'), F('table','','cards','paper check','tap check'),
    F('table','','photo cards','idle offer','peek offer'), F('table','','cards sparkles','wave idle','clap nod')
  ]);
  S('game_stack_catch','무너지기 직전','game_table','afternoon evening','ai eddie desk hand',[
    F('floor','','blocks','sit sit','tap tap'), F('floor','','blocks','idle idle','lean reach'),
    F('hand','two_hand_hold:touch','blocks','idle idle','catch catch'), F('floor','','blocks','sit listen','sigh nod')
  ]);
  S('game_paper_maze','선을 따라가다가','game_table','lunch afternoon evening','ai eddie desk',[
    F('table','','paper pen','paper listen'), F('table','','paper pen','paper check','tap check'),
    F('hand','wrist:hold:eddie','pen','idle idle','reach check'), F('table','','paper','paper listen','shake nod')
  ]);
  S('game_snowglobe','눈이 가라앉을 때까지','game_table','afternoon evening bedtime','ai eddie desk',[
    F('table','','snowglobe','idle offer'), F('hand','two_hand_hold:touch','snowglobe','idle idle','shake reach'),
    F('table','','snowglobe stars','sit sit','peek lean'), F('table','','snowglobe','sit listen','doze -')
  ]);

  // 113–120. Moving games change anchors and use bodies, not just table props.
  S('game_ball_catch','두 손으로 받아','game_motion','morning afternoon','ai eddie',[
    F('pair','','ball','idle carry'), F('pair','','ball','wave offer','catch toss'),
    F('floor','','ball','wave reach','toss catch'), F('hand','high_five:touch','','wave idle','clap reach')
  ]);
  S('game_bubble_keep','바닥에 닿지 않게','game_motion','afternoon evening','ai eddie',[
    F('pair','','bubble','idle idle','peek -'), F('floor','','bubble','wave reach','tap reach'),
    F('pair','','bubble sparkles','float idle','sway tap'), F('pair','','bubble','idle listen','clap nod')
  ]);
  S('game_shadow_hands','창가의 손 그림자','game_motion','morning afternoon','ai eddie hand window',[
    F('window','','sunbeam','idle idle','reach reach'), F('window','two_hand_hold:touch','sunbeam','idle idle','tap tap'),
    F('window','pinky:hold','sunbeam','idle idle','sway -'), F('window','two_hand_hold:release','sunbeam','wave idle','clap nod')
  ]);
  S('game_mirror_pose','그대로 따라 하기','game_motion','morning afternoon','ai eddie',[
    F('pair','','','stretch idle','stretch -'), F('pair','','','idle adjust','- stretch'),
    F('pair','stretch_together:hold','','idle idle','sway sway'), F('hand','high_five:touch','','wave idle','clap reach')
  ]);
  S('game_tap_sequence','손바닥의 순서','game_motion','afternoon evening','ai eddie hand',[
    F('hand','palm_trace:touch','','idle idle','tap -'), F('hand','high_five:touch','','wave idle','clap reach'),
    F('hand','two_hand_hold:touch','','idle idle','tap tap'), F('hand','pinky:hold','','idle listen','sway nod')
  ]);
  S('game_tile_hop','한 칸씩 건너뛰기','game_motion','morning afternoon','ai eddie',[
    F('floor','','footsteps','idle idle','hop -'), F('pair','','footsteps','idle idle','tiptoe -'),
    F('hand','balance_support:touch:eddie','','idle idle','rock reach'), F('hand','high_five:touch','','wave idle','clap reach')
  ]);
  S('game_book_balance','머리 위의 책','game_motion','morning afternoon','ai eddie books',[
    F('books','','book','idle carry'), F('hand','balance_support:touch:eddie','book','idle idle','tiptoe reach'),
    F('floor','balance_support:hold:eddie','book','idle idle','rock -'), F('hand','','book','wave carry','clap nod')
  ]);
  S('game_follow_steps','에디 뒤를 따라서','game_motion','morning afternoon evening','ai eddie',[
    F('door','','footsteps','idle turn','peek -'), F('pair','','footsteps','idle idle','rock rock'),
    F('window','','footsteps','idle idle','tiptoe -'), F('window','coat_tug:touch','','idle listen','reach nod')
  ]);

  // 121–128. Telekinesis gives props trajectories and a destination.
  S('psy_crane_perch','책 위에 앉은 학','psychic_shapes','afternoon evening','ai eddie books desk',[
    F('table','','paper crane','paper listen','wrap -'), F('pair','','crane sparkles','float idle','sway reach'),
    F('books','','crane book','float carry','reach catch'), F('books','','crane book','read listen','nod nod')
  ]);
  S('psy_ribbon_ring','손가락을 도는 리본','psychic_shapes','afternoon evening','ai eddie hand',[
    F('table','','ribbon','paper listen'), F('hand','','ribbon stars','float idle','sway -'),
    F('hand','pinky:touch','ribbon sparkles','idle idle','tap reach'), F('hand','pinky:release','ribbon','idle listen','nod -')
  ]);
  S('psy_floating_step','공중의 발판','psychic_shapes','afternoon','ai eddie hand books',[
    F('books','','book','float carry'), F('floor','','book sparkles','float idle','tiptoe reach'),
    F('hand','balance_support:hold:eddie','book','idle idle','rock reach'), F('books','','book','idle adjust','nod nod')
  ]);
  S('psy_water_bead','떨어지지 않는 물방울','psychic_shapes','afternoon evening','ai eddie tea',[
    F('table','','water_glass water','drink carry'), F('hand','','water sparkles','float idle','sway reach'),
    F('hand','palm_trace:touch','water','idle idle','tap check'), F('table','','pour water_glass','idle carry','reach nod')
  ]);
  S('psy_ball_curve','휘어지는 공','psychic_shapes','morning afternoon','ai eddie',[
    F('floor','','ball','wave idle','toss -'), F('pair','','ball sparkles','float idle','sway reach'),
    F('hand','','ball','idle carry','peek catch'), F('hand','high_five:touch','','wave idle','clap reach')
  ]);
  S('psy_petals_circle','꽃잎의 작은 원','psychic_shapes','morning afternoon evening','ai eddie plant',[
    F('plant','','flowers leaf','idle carry'), F('pair','','leaf flowers sparkles','float idle','sway -'),
    F('hand','','flowers','idle offer','catch offer'), F('plant','','flowers','paper adjust','reach nod')
  ]);
  S('psy_puzzle_hover','조각을 띄워 맞추기','psychic_shapes','afternoon evening','ai eddie desk',[
    F('table','','puzzle','paper read'), F('table','','puzzle sparkles','float idle','sway reach'),
    F('hand','two_hand_hold:touch','puzzle','idle idle','press reach'), F('table','','puzzle stars','wave idle','clap nod')
  ]);
  S('psy_bed_mobile','잠자리 위의 별','psychic_shapes','evening bedtime','ai eddie bed',[
    F('table','','stars ribbon','paper adjust'), F('bed','','stars moon sparkles','float reach','sway reach'),
    F('bed','','ribbon stars','sit adjust','peek wrap'), F('bed','','moon stars','sleep sit','doze -')
  ]);

  // 129–136. Mischief moves into an interruption, then a visible resolution.
  S('psy_pen_sleeve','소매 안으로 도망간 펜','psychic_mischief','rounds afternoon','ai eddie desk hand',[
    F('desk','','pen chart','float write'), F('hand','','pen sparkles','idle idle','peek reach'),
    F('hand','sleeve_tug:touch:eddie','pen','idle idle','shake reach'), F('desk','','pen chart','idle write','sway nod')
  ]);
  S('psy_paper_hat','서류로 만든 모자','psychic_mischief','afternoon evening','ai eddie desk hug',[
    F('desk','','paper','paper read','wrap -'), F('close','','paper sparkles','float idle','sway -'),
    F('close','head_pat:touch','paper','idle idle','pat -'), F('hand','','paper','idle carry','giggle nod')
  ]);
  S('psy_spoon_stir','혼자 도는 숟가락','psychic_mischief','afternoon evening','ai eddie tea',[
    F('table','','tea spoon','drink carry'), F('table','','spoon steam sparkles','float listen','sway -'),
    F('hand','wrist:touch:eddie','spoon','idle idle','peek reach'), F('table','','tea spoon','drink carry','nod -')
  ]);
  S('psy_curtain_peek','커튼 뒤의 얼굴','psychic_mischief','morning afternoon','ai eddie window',[
    F('window','','curtain','float idle','sway -'), F('window','','curtain','blink turn','peek -'),
    F('window','sleeve_tug:touch:eddie','curtain','idle idle','- reach'), F('window','','curtain sunbeam','idle adjust','giggle nod')
  ]);
  S('psy_slippers_follow','따라오는 실내화','psychic_mischief','morning afternoon','ai eddie bed',[
    F('bed','','slippers','idle listen'), F('floor','','slippers sparkles','float idle','tiptoe -'),
    F('hand','balance_support:touch:eddie','slippers','idle idle','rock reach'), F('bed','','slippers','sit adjust','sigh nod')
  ]);
  S('psy_clock_tilt','기울어진 시계','psychic_mischief','afternoon evening','ai eddie clock',[
    F('desk','','clock','idle read','peek -'), F('pair','','clock sparkles','float reach','sway reach'),
    F('hand','','clock','idle carry','peek catch'), F('desk','','clock','idle adjust','nod press')
  ]);
  S('psy_blanket_tent','작은 천막','psychic_mischief','afternoon evening','ai eddie bed hug',[
    F('bed','','blanket','sit carry'), F('bed','','blanket sparkles','float reach','sway reach'),
    F('bedclose','side_hug:hold','blanket','sit sit','peek lean'), F('bed','blanket_tuck:hold:eddie','blanket','sit idle','- wrap')
  ]);
  S('psy_page_rush','넘어가는 책장들','psychic_mischief','rounds afternoon','ai eddie books hand',[
    F('books','','book','read read'), F('books','','page sparkles','float read','sway -'),
    F('hand','wrist:touch:eddie','page','idle idle','peek reach'), F('books','','book bookmark','read adjust','nod press')
  ]);

  // 137–144. Handcrafts leave a different completed object in every scene.
  S('craft_ribbon_bow','리본의 두 고리','paper_craft','afternoon evening','ai eddie desk hand',[
    F('table','','ribbon','paper listen','wrap -'), F('hand','two_hand_hold:touch','ribbon','idle idle','reach reach'),
    F('hand','pinky:hold','ribbon','idle idle','wrap press'), F('table','','ribbon gift','paper adjust','nod nod')
  ]);
  S('craft_twin_cranes','날개를 나란히','paper_craft','lunch afternoon evening','ai eddie desk',[
    F('table','','paper','paper write','wrap wrap'), F('table','','paper crane','paper adjust','press press'),
    F('hand','two_hand_hold:touch','crane','idle idle','offer reach'), F('window','','crane','idle carry','sway nod')
  ]);
  S('craft_leaf_bookmark','책갈피 속의 잎','paper_craft','afternoon evening','ai eddie plant books',[
    F('plant','','leaf','paper carry'), F('table','','leaf paper','paper adjust','press press'),
    F('books','','bookmark leaf book','read adjust','reach reach'), F('books','','book bookmark','idle read','nod nod')
  ]);
  S('craft_paper_chain','한 고리씩 연결','paper_craft','afternoon evening','ai eddie desk',[
    F('table','','paper ribbon','paper listen','wrap -'), F('hand','pinky:touch','ribbon','idle idle','wrap reach'),
    F('table','','ribbon','paper adjust','press press'), F('window','','ribbon','wave reach','reach reach')
  ]);
  S('craft_lantern','접힌 종이의 빛','paper_craft','afternoon evening bedtime','ai eddie desk',[
    F('table','','paper','paper adjust','wrap wrap'), F('table','','paper lantern','paper adjust','press press'),
    F('hand','two_hand_hold:touch','lantern','idle idle','offer reach'), F('bed','','lantern','sit sit','peek -')
  ]);
  S('craft_photo_envelope','사진을 넣는 봉투','paper_craft','afternoon evening','ai eddie desk',[
    F('table','','paper photo','paper read'), F('table','','photo paper','paper adjust','wrap reach'),
    F('hand','palm_trace:touch','sticker','idle idle','press -'), F('table','','gift sticker','paper carry','nod nod')
  ]);
  S('craft_popup_card','펼치면 일어나는 종이','paper_craft','afternoon evening','ai eddie desk',[
    F('table','','paper cards','paper write','wrap -'), F('table','','paper','paper adjust','press press'),
    F('hand','two_hand_hold:touch','cards stars','idle idle','reach reach'), F('table','','cards gift','idle listen','clap nod')
  ]);
  S('craft_gift_wrap','묶음의 마지막 매듭','paper_craft','afternoon evening','ai eddie desk',[
    F('table','','gift paper','paper carry'), F('table','','paper gift','paper adjust','wrap wrap'),
    F('hand','two_hand_hold:touch','ribbon','idle idle','reach reach'), F('table','','gift ribbon','paper adjust','press nod')
  ]);

  // 145–152. Drawing and correspondence use sustained, directed hand motion.
  S('art_profile_sketch','옆모습을 그리다','art_letters','afternoon evening','ai eddie desk',[
    F('table','','paper pen','paper listen','peek -'), F('table','','paper pen','paper idle','draw -'),
    F('hand','','photo paper','paper listen','offer lean'), F('table','','paper pen','paper adjust','draw tap')
  ]);
  S('art_hand_outline','손 모양을 따라서','art_letters','afternoon evening','ai eddie hand desk',[
    F('table','','paper pen','paper carry'), F('hand','palm_trace:touch','paper','idle idle','offer reach'),
    F('hand','palm_trace:hold','pen','idle idle','draw -'), F('table','','paper','paper listen','peek nod')
  ]);
  S('art_sticker_seal','작은 봉인','art_letters','afternoon evening','ai eddie desk hand',[
    F('table','','paper','paper write'), F('table','','sticker paper','paper offer','peek offer'),
    F('hand','two_hand_hold:touch','sticker','idle idle','press press'), F('table','','gift sticker','paper carry','nod nod')
  ]);
  S('art_photo_layout','어느 사진을 앞에','art_letters','lunch afternoon evening','ai eddie desk books',[
    F('table','','photo book','paper read'), F('table','','photo','paper check','tap check'),
    F('hand','wrist:touch','photo','idle idle','reach reach'), F('table','','photo book','read adjust','press nod')
  ]);
  S('art_name_practice','같은 글씨 한 줄','art_letters','rounds afternoon','ai eddie desk hand',[
    F('desk','','paper pen','paper write'), F('hand','wrist:hold:eddie','pen','idle idle','draw check'),
    F('desk','','paper pen','paper listen','draw -'), F('desk','','paper','paper read','peek nod')
  ]);
  S('art_doodle_erase','마음에 안 드는 선','art_letters','afternoon evening','ai eddie desk',[
    F('table','','paper pen','paper listen','draw -'), F('table','','paper clean','paper adjust','wipe -'),
    F('table','','pen paper','paper write','draw draw'), F('table','','photo paper','paper listen','clap nod')
  ]);
  S('art_postcard','창밖을 옮겨 적기','art_letters','morning afternoon evening','ai eddie window desk',[
    F('window','','paper','paper listen','peek -'), F('table','','paper pen','paper write','draw -'),
    F('table','','cards','paper read','offer lean'), F('table','','cards sticker','paper adjust','press nod')
  ]);
  S('art_mirror_faces','거울 속 두 사람','art_letters','afternoon evening','ai eddie hug',[
    F('hand','','mirror','idle carry','peek -'), F('close','side_hug:touch','mirror','idle idle','lean -'),
    F('close','cheek_touch:touch','mirror','idle idle','tap -'), F('hand','side_hug:release','mirror','idle listen','giggle nod')
  ]);

  // 153–160. Music changes the rhythm, direction, and contact of the pair.
  S('music_palm_rhythm','손바닥으로 박자','music_motion','afternoon evening','ai eddie hand radio',[
    F('hand','palm_trace:touch','music','idle idle','tap tap'), F('hand','high_five:touch','notes','wave idle','clap reach'),
    F('hand','two_hand_hold:sway','notes','idle idle','sway sway'), F('hand','hand_hold:release','music','idle listen','nod nod')
  ]);
  S('music_slow_dance','느린 첫 걸음','music_motion','evening bedtime','ai eddie hug radio',[
    F('hand','dance_pair:reach','music','idle idle','offer reach'), F('close','dance_pair:touch','notes','idle idle','lean -'),
    F('close','dance_pair:sway','notes','idle idle','sway sway'), F('hand','dance_pair:release','music','idle idle','bow nod')
  ]);
  S('music_box_step','발을 밟지 않게','music_motion','afternoon evening','ai eddie hand radio',[
    F('hand','dance_pair:touch','music'), F('floor','dance_pair:hold','footsteps notes','idle idle','rock rock'),
    F('pair','balance_support:hold:eddie','notes','idle idle','tiptoe reach'), F('hand','dance_pair:release','','idle idle','giggle nod')
  ]);
  S('music_hand_turn','잡은 손 아래로','music_motion','afternoon evening','ai eddie hand radio',[
    F('hand','dance_pair:reach','notes','idle idle','reach reach'), F('close','dance_pair:touch','music','idle idle','tiptoe reach'),
    F('side','dance_pair:sway','notes','idle idle','sway -'), F('hand','dance_pair:release','','wave idle','clap nod')
  ]);
  S('music_station_search','맞는 주파수','music_motion','morning afternoon evening','ai eddie radio desk',[
    F('desk','','music','idle adjust','peek tap'), F('desk','','notes','idle listen','tap -'),
    F('chair','','music notes','sit sit','sway tap'), F('chair','hand_hold:touch','music','sit listen','reach reach')
  ]);
  S('music_conductor','펜 끝의 지휘','music_motion','afternoon evening','ai eddie radio desk',[
    F('desk','','pen music','paper listen'), F('pair','','pen notes','wave idle','sway -'),
    F('hand','wrist:touch:eddie','pen','idle idle','peek check'), F('pair','','notes','dance idle','sway tap')
  ]);
  S('music_duet_hum','한 소절씩','music_motion','morning afternoon evening','ai eddie radio',[
    F('chair','','music','sit listen','sway -'), F('chair','','notes','idle listen','tap nod'),
    F('chair','shoulder_lean:touch','music','sit sit','lean -'), F('chair','','notes','sit listen','sway tap')
  ]);
  S('music_sleep_fade','노래가 작아지면','music_motion',L,'ai eddie radio bed',[
    F('desk','','music notes','idle adjust','- tap'), F('bed','hand_hold:touch','music','sit listen'),
    F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap'), F('bed','','moon zzz','sleep sit')
  ]);

  // 161–168. Window light and small weather details change where they stand.
  S('window_rain_race','두 물방울의 경주','window_weather','rounds afternoon evening','ai eddie window',[
    F('window','','rain water','idle idle','peek -'), F('window','','rain','wave check','tap check'),
    F('window','pinky:touch','rain','idle idle','tap reach'), F('window','','rain','idle listen','clap nod')
  ]);
  S('window_umbrella','창가의 작은 우산','window_weather','afternoon evening','ai eddie window hug',[
    F('door','','umbrella','idle carry'), F('window','','umbrella rain','idle offer','reach offer'),
    F('windowclose','side_hug:hold','umbrella rain','idle idle','lean -'), F('window','','umbrella','idle adjust','nod wrap')
  ]);
  S('window_leaf_shadow','잎사귀 그림자를 따라','window_weather','morning afternoon','ai eddie window plant',[
    F('plant','','leaf flowers','idle carry'), F('window','','leaf sunbeam','wave idle','reach -'),
    F('window','palm_trace:hold','sunbeam','idle idle','tap -'), F('plant','','flowers leaf','paper adjust','reach nod')
  ]);
  S('window_dust_dance','빛 속의 한 점','window_weather','morning rounds afternoon','ai eddie window',[
    F('window','','sunbeam dust','idle idle','peek -'), F('window','','dust','wave reach','catch reach'),
    F('window','high_five:touch','dust sparkles','wave idle','clap reach'), F('window','','sunbeam','idle listen','sway -')
  ]);
  S('window_moon_glass','유리에 겹친 달','window_weather',L,'ai eddie window hand',[
    F('window','','moon stars','idle idle','peek -'), F('window','hand_hold:touch','moon','idle idle','reach reach'),
    F('windowclose','shoulder_lean:hold','moon','idle listen','lean -'), F('window','hand_hold:hold','stars','idle listen','doze -')
  ]);
  S('window_condensation','닦인 자리만 동그랗게','window_weather','dawn morning evening','ai eddie window',[
    F('window','','water','idle idle','peek -'), F('window','','towel water','paper offer','reach offer'),
    F('window','','towel clean','paper adjust','wipe wipe'), F('window','','sunbeam','idle listen','nod nod')
  ]);
  S('window_ribbon_tie','커튼을 묶는 매듭','window_weather','morning afternoon','ai eddie window hand',[
    F('window','','curtain ribbon','paper carry'), F('window','two_hand_hold:touch','ribbon','idle idle','wrap reach'),
    F('window','','ribbon curtain','paper adjust','press wrap'), F('window','','sunbeam curtain','idle listen','nod nod')
  ]);
  S('window_glass_doodle','김 서린 유리의 그림','window_weather','dawn evening bedtime','ai eddie window',[
    F('window','','water','idle idle','peek -'), F('window','','water photo','paper listen','draw -'),
    F('window','wrist:touch:eddie','water','idle idle','tap reach'), F('window','','clean towel','paper adjust','wipe wipe')
  ]);

  // 169–176. Bed care uses fabric, pillows, feet, and two-person lifting.
  S('bed_sheet_smooth','주름을 밖으로','bed_housework','dawn morning evening','ai eddie bed',[
    F('bed','','blanket','sit carry'), F('bed','blanket_tuck:reach:eddie','blanket','idle idle','reach reach'),
    F('bed','blanket_tuck:hold:eddie','blanket','idle idle','brush press'), F('bed','','pillow blanket','sit adjust','nod nod')
  ]);
  S('bed_fold_blanket','반씩 접는 이불','bed_housework','morning lunch evening','ai eddie bed hand',[
    F('hand','two_hand_hold:touch','blanket','idle idle','reach reach'), F('hand','two_hand_hold:hold','blanket','idle idle','wrap wrap'),
    F('bed','','blanket','paper adjust','press press'), F('bed','','pillow','sit carry','sway nod')
  ]);
  S('bed_pillow_cover','베개 모서리를 맞춰','bed_housework','morning evening bedtime','ai eddie bed',[
    F('bed','','pillow','paper carry'), F('bed','pillow_adjust:touch:eddie','pillow','sit idle','reach reach'),
    F('bed','pillow_adjust:hold:eddie','pillow','sit idle','wrap press'), F('bed','pillow_adjust:release:eddie','pillow','sit listen','lean nod')
  ]);
  S('bed_slipper_search','침대 아래 한 짝','bed_housework','dawn morning bedtime','ai eddie bed',[
    F('bed','','slippers','sit idle','peek lean'), F('bed','','slippers dust','idle reach','lean reach'),
    F('hand','balance_support:touch:eddie','slippers','idle idle','kick reach'), F('bed','','slippers','sit listen','tap nod')
  ]);
  S('bed_towel_fold','수건을 네모나게','bed_housework','morning evening','ai eddie bed desk',[
    F('table','','towel','paper carry'), F('hand','two_hand_hold:touch','towel','idle idle','wrap reach'),
    F('table','','towel','paper adjust','press press'), F('bed','','towel clean','sit carry','nod nod')
  ]);
  S('bedside_arrange','손 닿는 곳에','bed_housework','morning evening bedtime','ai eddie bed',[
    F('bed','','book water_glass','sit carry'), F('bed','','book bookmark','paper adjust','reach reach'),
    F('bed','','water_glass','idle offer','offer reach'), F('bed','','pillow lantern','sit adjust','peek nod')
  ]);
  S('bed_corner_tuck','들뜬 이불 모서리','bed_housework','morning bedtime night','ai eddie bed',[
    F('bed','','blanket','sit idle','peek -'), F('bed','blanket_tuck:reach:eddie','blanket','idle idle','reach reach'),
    F('bed','blanket_tuck:hold:eddie','blanket','sit idle','press wrap'), F('bed','','blanket','sleep sit','doze -')
  ]);
  S('bed_chair_close','의자가 너무 멀어서','bed_housework','lunch evening bedtime','ai eddie bed hand',[
    F('bed','','','sit idle','reach -'), F('bed','support:touch:eddie','','sit idle','offer reach'),
    F('bedclose','hand_hold:touch','','sit sit','reach reach'), F('bedclose','shoulder_lean:hold','','sit listen','lean -')
  ]);

  // 177–184. Reorganizing work objects involves swapping roles and anchors.
  S('desk_pen_line','길이 순서대로','desk_housework','morning rounds afternoon','ai eddie desk',[
    F('desk','','pen paper','paper read'), F('desk','','pen','paper adjust','tap reach'),
    F('hand','wrist:touch','pen','idle idle','reach check'), F('desk','','pen chart','idle write','nod -')
  ]);
  S('desk_page_clip','흩어지지 않게 묶기','desk_housework','rounds afternoon evening','ai eddie desk',[
    F('desk','','paper page','paper read'), F('desk','','paper','paper adjust','tap press'),
    F('hand','two_hand_hold:touch','ribbon paper','idle idle','wrap reach'), F('desk','','chart ribbon','paper carry','nod nod')
  ]);
  S('desk_book_stack','높이를 맞춘 책 더미','desk_housework','rounds afternoon evening','ai eddie books',[
    F('books','','book','read carry'), F('table','','book','paper adjust','reach reach'),
    F('hand','support:touch:eddie','book','idle idle','lean reach'), F('books','','book','idle adjust','nod press')
  ]);
  S('desk_photo_stand','책상에 세운 사진','desk_housework','afternoon evening','ai eddie desk',[
    F('table','','photo paper','paper read'), F('table','','paper photo','paper adjust','wrap press'),
    F('desk','','photo','paper adjust','reach reach'), F('desk','','photo','idle listen','peek nod')
  ]);
  S('desk_clock_position','잘 보이는 시계','desk_housework','morning evening','ai eddie desk clock',[
    F('desk','','clock','idle carry'), F('table','','clock','idle adjust','peek reach'),
    F('hand','two_hand_hold:touch','clock','idle idle','reach reach'), F('desk','','clock','idle adjust','nod press')
  ]);
  S('desk_water_rescue','종이부터 들어 올려','desk_housework','morning rounds afternoon','ai eddie desk tea',[
    F('desk','','water paper','paper carry','peek -'), F('hand','two_hand_hold:touch','paper','idle idle','reach reach'),
    F('desk','','towel clean','paper adjust','wipe wipe'), F('desk','','paper pen','paper write','nod -')
  ]);
  S('desk_chair_dust','앉기 전에 한 번','desk_housework','morning afternoon evening','ai eddie desk',[
    F('chair','','dust','idle idle','peek -'), F('chair','','towel clean','paper adjust','wipe wipe'),
    F('chair','support:touch:eddie','','sit idle','lean reach'), F('chair','','book','read sit','nod nod')
  ]);
  S('desk_hidden_gift','서류 밑의 작은 상자','desk_housework','afternoon evening','ai eddie desk',[
    F('desk','','paper chart','paper read','peek -'), F('desk','','gift','paper carry','reach -'),
    F('hand','two_hand_hold:touch','gift','idle idle','offer reach'), F('table','','gift ribbon','paper adjust','wrap press')
  ]);

  // 185–192. Gentle movement uses supported weight and distinct limb rhythms.
  S('move_matched_stretch','두 팔을 같이','gentle_exercise','dawn morning afternoon','ai eddie hand',[
    F('hand','stretch_together:reach','','idle idle','reach reach'), F('hand','stretch_together:hold','','stretch idle','stretch stretch'),
    F('hand','stretch_together:sway','','idle idle','sway sway'), F('hand','stretch_together:release','','idle listen','sigh nod')
  ]);
  S('move_wrist_circle','손목을 작게 돌려','gentle_exercise','morning rounds afternoon','ai eddie hand',[
    F('hand','wrist:touch:eddie','','idle idle','offer reach'), F('hand','wrist:hold:eddie','','idle idle','rock check'),
    F('hand','palm_trace:hold:eddie','','idle idle','stretch -'), F('hand','wrist:release:eddie','','wave idle','sway nod')
  ]);
  S('move_ankle_swing','침대 끝의 발목','gentle_exercise','morning lunch afternoon','ai eddie bed',[
    F('bed','','slippers','sit listen'), F('bed','support:touch:eddie','','sit idle','swing reach'),
    F('bed','support:hold:eddie','','sit idle','kick -'), F('bed','support:release:eddie','slippers','sit listen','nod nod')
  ]);
  S('move_shoulder_roll','굳은 어깨를 풀고','gentle_exercise','morning rounds afternoon','ai eddie hug',[
    F('hand','shoulder_pat:reach:eddie','','idle idle','- reach'), F('close','shoulder_pat:touch:eddie','','idle idle','rock pat'),
    F('hand','stretch_together:hold','','stretch idle','stretch stretch'), F('hand','stretch_together:release','','idle listen','sigh nod')
  ]);
  S('move_tiptoe','발끝으로 잠깐','gentle_exercise','morning afternoon','ai eddie hand',[
    F('hand','balance_support:reach:eddie','','idle idle','offer reach'), F('hand','balance_support:hold:eddie','','idle idle','tiptoe reach'),
    F('hand','balance_support:hold:eddie','','idle idle','rock -'), F('hand','hand_hold:release','','idle listen','nod nod')
  ]);
  S('move_palm_press','손바닥끼리 밀기','gentle_exercise','morning afternoon','ai eddie hand',[
    F('hand','two_hand_hold:reach','','idle idle','reach reach'), F('hand','two_hand_hold:touch','','idle idle','press press'),
    F('hand','two_hand_hold:squeeze','','idle idle','squeeze squeeze'), F('hand','two_hand_hold:release','','idle listen','shake nod')
  ]);
  S('move_window_reach','창틀 위까지 손을','gentle_exercise','morning afternoon','ai eddie window hand',[
    F('window','','sunbeam','idle idle','reach -'), F('window','balance_support:touch:eddie','','stretch idle','tiptoe reach'),
    F('window','stretch_together:hold','','stretch idle','stretch stretch'), F('window','support:release:eddie','','idle listen','sigh nod')
  ]);
  S('move_backward_step','뒤로 한 발씩','gentle_exercise','morning afternoon','ai eddie hand',[
    F('hand','two_hand_hold:touch','','idle idle','reach reach'), F('floor','balance_support:hold:eddie','footsteps','idle idle','rock reach'),
    F('pair','hand_hold:hold','footsteps','idle idle','tiptoe -'), F('hand','high_five:touch','','wave idle','clap reach')
  ]);

  // 193–200. Night settling keeps gestures small and lets poses remain still.
  S('quiet_shared_pause','아무 말 없는 잠깐','night_settling',Q,'ai eddie hand bed',[
    F('hand','hand_hold:touch','','sit sit'), F('hand','thumb_rub:hold:eddie','','blink listen','- rub'),
    F('chair','shoulder_lean:hold','','sit listen','lean -'), F('chair','hand_hold:hold','','blink sit','doze -')
  ]);
  S('sleep_hair_clear','베개에 눌린 머리','night_settling',L,'ai eddie hug bed',[
    F('bed','','pillow','sit listen','peek -'), F('bedclose','hair_tuck:touch:eddie','','blink idle','- brush'),
    F('bed','pillow_adjust:hold:eddie','pillow','sit idle','- reach'), F('bed','','blanket zzz','sleep sit')
  ]);
  S('sleep_pillow_pass','껴안던 베개를 건네','night_settling','lunch bedtime night','ai eddie bed hand',[
    F('bed','','pillow','sit idle','cuddle -'), F('bed','two_hand_hold:touch','pillow','sit idle','offer reach'),
    F('bed','pillow_adjust:hold:eddie','pillow','sit idle','lean press'), F('bed','','pillow blanket','sleep sit')
  ]);
  S('sleep_shoulder_blanket','어깨까지 덮고','night_settling',L,'ai eddie bed hug',[
    F('bed','','blanket','sit carry','shiver -'), F('bedclose','side_hug:touch:eddie','blanket','sit idle','lean reach'),
    F('bed','blanket_tuck:hold:eddie','blanket','sit idle','- wrap'), F('bed','','blanket moon','sleep sit')
  ]);
  S('sleep_fingers_release','잠든 손에서 천천히','night_settling',L,'ai eddie hand bed',[
    F('bed','hand_hold:touch','','sit listen','reach reach'), F('bed','hand_hold:hold','','blink listen','doze -'),
    F('bed','pinky:hold','','sleep idle','- rub'), F('bed','hand_hold:release:eddie','blanket','sleep sit')
  ]);
  S('sleep_book_close','읽다 멈춘 한 줄','night_settling',L,'ai eddie books bed',[
    F('bed','','book','read read'), F('bed','','book page','blink read','doze -'),
    F('bed','','bookmark book','sleep adjust','- press'), F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap')
  ]);
  S('sleep_lantern_shade','빛을 가리는 손','night_settling',L,'ai eddie bed clock',[
    F('bed','','lantern','sit carry','peek -'), F('bed','palm_trace:touch:eddie','lantern','blink idle','- reach'),
    F('bed','','lantern moon','sit adjust','doze tap'), F('bed','','moon blanket','sleep sit')
  ]);
  S('sleep_turn_support','편한 쪽으로 돌아','night_settling','lunch bedtime night','ai eddie bed',[
    F('bed','support:reach:eddie','pillow','sit idle'), F('bed','support:hold:eddie','pillow','sit idle','rock reach'),
    F('bed','pillow_adjust:hold:eddie','pillow','sleep idle','- press'), F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap')
  ]);

  // 201–208. Quiet night interruptions resolve back into rest.
  S('night_water_return','깨었다가 다시','night_watch','night dawn','ai eddie tea bed',[
    F('bed','','moon','sit listen','yawn -'), F('bed','support:touch:eddie','water_glass','sit idle','lean reach'),
    F('bed','','water_glass','drink offer'), F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap')
  ]);
  S('night_wrist_quiet','잠든 손목을 살피며','night_watch','night dawn','ai eddie hand bed',[
    F('bed','wrist:reach:eddie','','sleep idle','- reach'), F('bed','wrist:hold:eddie','pulse','sleep idle','- check'),
    F('bed','wrist:release:eddie','chart','sleep read'), F('bed','','chart pen','sleep write')
  ]);
  S('night_forehead_hand','이마 위에 잠시','night_watch',L,'ai eddie bed hug',[
    F('bed','forehead_check:reach:eddie','','sleep idle','- reach'), F('bedclose','forehead_check:touch:eddie','','sleep idle','- check'),
    F('bedclose','hair_tuck:hold:eddie','','sleep idle','- brush'), F('bed','','blanket moon','sleep sit')
  ]);
  S('night_small_record','불빛 아래 한 줄','night_watch',L,'ai eddie desk clock',[
    F('bed','','pulse','sleep check','- check'), F('edDesk','','chart pen lantern','sleep write'),
    F('edDesk','','chart','sleep read','- nod'), F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap')
  ]);
  S('night_window_close','커튼 틈을 막고','night_watch',L,'ai eddie window bed',[
    F('edWindow','','curtain moon','sleep reach','- reach'), F('edWindow','','curtain ribbon','sleep adjust','- wrap'),
    F('bed','pillow_adjust:hold:eddie','pillow','sleep idle','- press'), F('bed','','moon zzz','sleep sit')
  ]);
  S('night_cold_fingers','차가워진 손끝','night_watch','night dawn','ai eddie hand bed',[
    F('bed','hand_warm:reach:eddie','','sit idle','shiver reach'), F('bed','hand_warm:hold:eddie','towel','sit idle','- rub'),
    F('bed','hand_hold:hold','','blink listen','doze -'), F('bed','hand_hold:release:eddie','blanket','sleep sit')
  ]);
  S('night_tissue','눈가에 닿은 휴지','night_watch','bedtime night dawn','ai eddie bed hug',[
    F('bed','','tissue','sit carry','yawn -'), F('bedclose','face_wipe:reach:eddie','tissue','blink idle'),
    F('bedclose','face_wipe:hold:eddie','tissue','blink idle','- wipe'), F('bed','blanket_tuck:hold:eddie','blanket','sleep idle','- wrap')
  ]);
  S('night_eddie_blanket','에디에게도 이불을','night_watch',L,'ai eddie hug bed',[
    F('chair','','','sit sit','peek doze'), F('chair','shoulder_pat:touch','','idle sit','pat -'),
    F('chair','blanket_tuck:hold','blanket','idle sit','wrap doze'), F('chair','shoulder_lean:hold','blanket','sit sit','doze -')
  ]);

  // 209–216. Ai's longer independent routines; Eddie stays with his own work.
  S('solo_ai_teeth','거울 앞의 칫솔','ai_extended','dawn morning bedtime','ai tea',[
    F('aiTable','','toothbrush water_glass','idle read'), F('aiTable','','toothbrush','idle write','brush -'),
    F('aiTable','','water_glass','drink read'), F('aiTable','','mirror towel','idle write','wipe -')
  ]);
  S('solo_ai_face','따뜻한 수건 한 장','ai_extended','dawn morning evening','ai tea',[
    F('aiTable','','towel water','paper read'), F('aiTable','','towel','idle write','wipe -'),
    F('aiTable','','mirror','idle read','peek -'), F('aiTable','','towel','paper write','wrap -')
  ]);
  S('solo_ai_comb','혼자 빗어 보는 머리','ai_extended','morning afternoon evening','ai',[
    F('aiTable','','comb mirror','idle read','peek -'), F('aiTable','','comb','idle write','brush -'),
    F('aiTable','','hairclip','idle read','tap -'), F('aiTable','','mirror','idle write','nod -')
  ]);
  S('solo_ai_star_thread','별을 꿰는 리본','ai_extended','afternoon evening','ai desk',[
    F('aiTable','','stars ribbon','paper read','wrap -'), F('aiTable','','ribbon stars','paper write','tap -'),
    F('aiFloor','','stars sparkles','float read','sway -'), F('aiTable','','stars ribbon','paper write','press -')
  ]);
  S('solo_ai_slippers','좌우를 맞추고','ai_extended','dawn morning bedtime','ai bed',[
    F('aiBed','','slippers','sit read','peek -'), F('aiBed','','slippers','sit write','kick -'),
    F('aiFloor','','footsteps slippers','idle read','tiptoe -'), F('aiBed','','slippers','sit write','swing -')
  ]);
  S('solo_ai_bookmark','읽던 곳은 여기','ai_extended','rounds afternoon evening bedtime','ai books',[
    F('aiTable','','book','read read'), F('aiTable','','page','read write','tap -'),
    F('aiTable','','bookmark book','paper read','press -'), F('aiBed','','book','sit write','sway -')
  ]);
  S('solo_ai_dance_steps','혼자 익히는 스텝','ai_extended','morning afternoon evening','ai radio',[
    F('aiFloor','','music','idle read','tap -'), F('aiFloor','','notes footsteps','dance write','rock -'),
    F('aiTable','','notes','dance read','tiptoe -'), F('aiFloor','','music','idle write','bow -')
  ]);
  S('solo_ai_mirror','거울 속 얼굴 확인','ai_extended','morning afternoon evening','ai',[
    F('aiTable','','mirror','idle read','peek -'), F('aiTable','','mirror','blink write','peek -'),
    F('aiTable','','tissue','idle read','wipe -'), F('aiTable','','mirror','idle write','nod -')
  ]);

  // 217–224. Edwin's hands stay busy without an exaggerated expression.
  S('solo_edwin_gloves','장갑을 준비하며','edwin_extended','morning rounds afternoon','eddie desk',[
    F('edDesk','','gloves','sit carry'), F('edDesk','','gloves','sit adjust','- wrap'),
    F('edDesk','','clean gloves','sit check','- check'), F('edTable','','medical_tray gloves','sit carry')
  ]);
  S('solo_edwin_envelope','접어 넣는 기록','edwin_extended','rounds afternoon evening','eddie desk',[
    F('edDesk','','paper pen','sit write'), F('edDesk','','paper','sit adjust','- wrap'),
    F('edDesk','','sticker paper','sit adjust','- press'), F('edDesk','','chart','sit read','- nod')
  ]);
  S('solo_edwin_clocknote','시각을 적어 두고','edwin_extended',A,'eddie clock desk',[
    F('edDesk','','clock','sit turn','- lean'), F('edDesk','','chart pen','sit write'),
    F('edDesk','','book','sit read'), F('edDesk','','bookmark book','sit adjust','- press')
  ]);
  S('solo_edwin_stethoscope','청진기를 거두며','edwin_extended','morning rounds evening','eddie desk',[
    F('edDesk','','stethoscope','sit carry'), F('edDesk','','stethoscope clean','sit adjust','- wipe'),
    F('edDesk','','stethoscope','sit adjust','- wrap'), F('edDesk','','medical_tray','sit carry')
  ]);
  S('solo_edwin_wash','손을 닦는 짧은 틈','edwin_extended','morning rounds lunch evening','eddie tea',[
    F('edTable','','water clean','sit carry'), F('edTable','','clean','sit adjust','- rub'),
    F('edTable','','towel','sit adjust','- wipe'), F('edDesk','','chart','sit read')
  ]);
  S('solo_edwin_shoulder','기록 사이의 기지개','edwin_extended','rounds afternoon evening bedtime','eddie desk',[
    F('edDesk','','chart pen','sit write'), F('edDesk','','','sit adjust','- stretch'),
    F('edDesk','','','sit idle','- rock'), F('edDesk','','chart','sit read','- nod')
  ]);
  S('solo_edwin_watch','책에서 병상으로','edwin_extended','bedtime night dawn','eddie bed desk',[
    F('edDesk','','book','sleep read'), F('edDesk','','bookmark','sleep adjust','- press'),
    F('bed','','moon','sleep listen','- lean'), F('bed','','blanket','sleep sit','- doze')
  ]);
  S('solo_edwin_dawn','아침빛이 들어오면','edwin_extended','dawn morning','eddie window bed',[
    F('edWindow','','curtain','sleep reach','- reach'), F('edWindow','','curtain sunbeam','sleep adjust','- wrap'),
    F('bed','','sunbeam water_glass','sit offer','yawn offer'), F('bed','','sunbeam','sit listen','stretch nod')
  ]);

  const known = new Set(ward.stories.map(function (s) { return s.id; }));
  extra.forEach(function (s) { if (!known.has(s.id)) { ward.stories.push(s); known.add(s.id); } });
  ward.revision = 2;
}());
