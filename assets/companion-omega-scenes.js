/* Omega's complete-body motion catalogue. Each beat names a real illustrated
   raster animation; scene variations change motion order and actual travel. */
(function(){
'use strict';
const soloTypes=['idle_breathe','sniff','listen','roar','claw_scrape','tail_sweep','shake','stretch','eat','drink','curl_sleep','wake','pounce','stalk','climb','swim','yawn','scratch_side','dig_debris','listen_wall','roll_recover','pipe_inspect','drag_crate','tail_catch'];
const pairTypes=['feed_offer','feed_toss','feed_guard','feed_tease','ai_push','ai_burst','omega_dodge','standoff','chase','chase_reverse','corner_escape','leap_evade','scent_ai','inspect_claw','sit_near','farewell','ai_float_food','ai_shield','ai_redirect','splash_duel'];
const places={middle:[430,398],left:[235,404],right:[575,401],pipe:[220,362],arch:[400,365],ladder:[620,360],pool:[190,418],food:[315,402],ledge:[590,394]};
const p=v=>Array.isArray(v)?v.slice():places[v].slice();
function solo(type,at='middle',duration=2.6,extra={}){return {type,omega:p(at),duration,loop:['idle_breathe','stalk','swim'].includes(type),...extra};}
function pair(type,omega=[455,402],ai=[295,402],duration=3.2,extra={}){return {type,omega:p(omega),ai:p(ai),duration,loop:['chase','chase_reverse'].includes(type),...extra};}
function route(...points){return points.map(v=>({omega:p(v[0]),...(v[1]?{ai:p(v[1])}:{})}));}
const speech=text=>({who:'ai',text});
const sound=text=>({who:'omega',text});
const scenes=[];
function add(id,label,family,primary,triggers,steps,focus){
 const paired=steps.some(step=>pairTypes.includes(step.type));
 scenes.push({id,label,family,primary,triggers,paired,weight:1,focus:focus===undefined?Math.max(0,steps.findIndex(s=>s.type===primary)):focus,steps});
}

// Thirty-two solitary sequences: the same room produces different complete
// actions at the water, pipe, ladder, feeding place and dry ledge.
add('breath_waterline','물가에서 숨을 고르기','rest','idle_breathe',['quiet'],[
 solo('stalk','pool',2.1),solo('idle_breathe','pool',3.6),solo('listen','pool',2.2)]);
add('breath_dry_ledge','마른 턱에 몸을 낮추기','rest','idle_breathe',['quiet'],[
 solo('stretch','ledge',2.4),solo('idle_breathe','ledge',4.3),solo('sniff','ledge',2.2)]);
add('sniff_ripple','잔물결의 냄새','scent','sniff',['scent','pool'],[
 solo('sniff','pool',3.2),solo('drink','pool',3),solo('shake','left',2.5)]);
add('sniff_empty_dish','빈 먹이 자리 확인','scent','sniff',['scent','feeding'],[
 solo('stalk','food',2),solo('sniff','food',3.4),solo('claw_scrape','food',2.8),solo('listen','arch',2.2)]);
add('listen_pipe','배관 속 울림 따라가기','echo','listen',['echo','pipe'],[
 solo('listen','pipe',3.4),solo('stalk','pipe',3,{path:route(['arch'],['pipe'])}),solo('listen','pipe',2.4)]);
add('listen_footfall','먼 발소리에 멈추기','echo','listen',['call','echo','arch'],[
 solo('stalk','left',2,{path:route(['arch'])}),solo('listen','arch',3.7),solo('tail_sweep','arch',2.5)]);
add('roar_returning_echo','울림을 되돌려 보내기','territory','roar',['echo','guard'],[
 solo('listen','pipe',2),solo('roar','pipe',3.3,{bubble:sound('그르르르…')}),solo('listen','pipe',2.8)]);
add('roar_archway','아치 아래 경계','territory','roar',['guard','arch'],[
 solo('stalk','arch',2.3),solo('roar','arch',3.2),solo('claw_scrape','arch',3),solo('idle_breathe','arch',2.8)]);
add('claw_dry_mark','마른 바닥에 발톱 긋기','claw','claw_scrape',['dig','resting'],[
 solo('sniff','ledge',2),solo('claw_scrape','ledge',3.7),solo('stretch','ledge',2.8)]);
add('claw_water_edge','물가의 작은 긁힘','claw','claw_scrape',['dig','pool'],[
 solo('claw_scrape','pool',3.4),solo('pounce','pool',2.4),solo('shake','left',2.5)]);
add('tail_clear_ledge','꼬리로 턱 쓸기','tail','tail_sweep',['guard','resting'],[
 solo('tail_sweep','ledge',3.5),solo('sniff','ledge',2.7),solo('curl_sleep','ledge',4)]);
add('tail_water_arc','꼬리 끝으로 물길 가르기','tail','tail_sweep',['pool','play'],[
 solo('drink','pool',2.6),solo('tail_sweep','pool',3.6),solo('stalk','pool',3,{path:route(['left'])})]);
add('shake_after_swim','물기를 털어 내기','shake','shake',['shake','pool'],[
 solo('swim','pool',3.8,{path:route([[245,418]])}),solo('shake','left',3.2),solo('stretch','left',2.3)]);
add('shake_after_echo','울림 끝의 몸 떨기','shake','shake',['shake','echo'],[
 solo('listen','pipe',2.6),solo('shake','pipe',3.3),solo('roar','arch',2.8)]);
add('stretch_long_back','등과 긴 앞다리 펴기','stretch','stretch',['stretch','resting'],[
 solo('wake','ledge',2.8),solo('stretch','ledge',3.8),solo('idle_breathe','ledge',2.7)]);
add('stretch_wall','벽에 기대 길게 펴기','stretch','stretch',['stretch','ladder'],[
 solo('climb','ladder',3.1),solo('stretch','ladder',3.4),solo('stalk','right',2.5)]);
add('eat_leftovers','남아 있던 먹이 먹기','food','eat',['feeding','eat'],[
 solo('sniff','food',2.7),solo('eat','food',4),solo('idle_breathe','food',3.2)]);
add('eat_guarded_cache','숨겨 둔 조각을 꺼내기','food','eat',['feeding','eat'],[
 solo('claw_scrape','right',2.4),solo('sniff','right',2.2),solo('eat','right',4.2),solo('tail_sweep','right',2.5)]);
add('drink_low_pool','낮은 웅덩이에서 마시기','water','drink',['pool','drink'],[
 solo('stalk','pool',2),solo('drink','pool',4.1),solo('listen','pool',2.4)]);
add('drink_after_pounce','뛰고 나서 물 마시기','water','drink',['pool','drink'],[
 solo('pounce','left',2.6,{path:route(['food'])}),solo('drink','pool',3.8),solo('shake','pool',2.6)]);
add('sleep_inner_ledge','안쪽 턱에서 웅크리기','sleep','curl_sleep',['rest','quiet','resting'],[
 solo('tail_sweep','ledge',2.5),solo('curl_sleep','ledge',7),solo('idle_breathe','ledge',2.8)]);
add('sleep_pipe_warmth','따뜻한 관 아래 낮잠','sleep','curl_sleep',['rest','quiet','pipe'],[
 solo('sniff','pipe',2.4),solo('stretch','pipe',2.8),solo('curl_sleep','pipe',7.6)]);
add('wake_distant_tap','먼 진동에 일어나기','wake','wake',['call','wake'],[
 solo('curl_sleep','ledge',3.2),solo('wake','ledge',3.1),solo('listen','ledge',3.3),solo('stalk','arch',2.4)]);
add('wake_water_drop','떨어진 물방울에 깨기','wake','wake',['call','wake','pool'],[
 solo('wake','pool',3),solo('shake','pool',2.5),solo('claw_scrape','left',2.8)]);
add('pounce_small_ripple','작은 파문으로 도약','pounce','pounce',['pounce','play','pool'],[
 solo('listen','left',2.4),solo('pounce','left',3.2,{path:route(['pool'])}),solo('swim','pool',2.8)]);
add('pounce_pipe_drop','낙수의 진동을 덮치기','pounce','pounce',['pounce','play','pipe'],[
 solo('sniff','pipe',2.2),solo('stalk','pipe',2.8,{path:route(['arch'])}),solo('pounce','arch',2.7,{path:route(['food'])}),solo('listen','food',2.6)]);
add('stalk_outer_curve','바깥 통로 순찰','patrol','stalk',['explore','walk','arch'],[
 solo('stalk','left',4.5,{path:route(['arch'],['right'])}),solo('sniff','right',2.5),solo('tail_sweep','right',2.4)]);
add('stalk_pipe_route','배관을 따라 천천히','patrol','stalk',['explore','walk','pipe'],[
 solo('listen','arch',2.3),solo('stalk','arch',4.6,{path:route(['pipe'],['left'])}),solo('claw_scrape','left',2.7)]);
add('climb_ladder_base','사다리 아래 기어오르기','climb','climb',['climb','ladder'],[
 solo('sniff','right',2.5),solo('climb','ladder',4.3,{path:route([[620,338]],['ladder'])}),solo('stretch','right',2.8)]);
add('climb_arch_wall','아치 벽을 붙잡기','climb','climb',['climb','arch'],[
 solo('stalk','arch',2.4),solo('climb','arch',4,{path:route([[425,338]],['arch'])}),solo('shake','arch',2.6)]);
add('swim_shallow_cross','얕은 물길 건너기','swim','swim',['swim','pool'],[
 solo('drink','pool',2.2),solo('swim','pool',4.8,{path:route([[330,420]],[[205,418]])}),solo('shake','left',2.8)]);
add('swim_slow_turn','물속에서 몸 돌리기','swim','swim',['swim','pool'],[
 solo('swim','pool',5.6,{path:route([[290,412]],[[170,420]],[[250,418]])}),solo('tail_sweep','pool',3),solo('idle_breathe','left',2.6)]);

// Forty-eight visits. Ai's remarks remain short; Omega communicates with its
// whole body, scent, heat and vibration rather than speech or eye contact.
add('offer_at_dish','먹이 그릇 옆의 손','feeding','feed_offer',['feed'],[
 pair('scent_ai',[455,402],[295,402],2.5),pair('feed_offer',[455,402],[295,402],4,{bubble:speech('손은 물지 마.')}),solo('eat',[455,402],3.5)]);
add('offer_after_warning','낮은 경고 뒤의 먹이','feeding','feed_offer',['feed'],[
 pair('standoff',[490,402],[320,402],2.7),pair('feed_offer',[490,402],[320,402],3.7),pair('feed_guard',[490,402],[320,402],3.2)]);
add('offer_near_pool','물가에 내미는 먹이','feeding','feed_offer',['feed'],[
 pair('feed_offer',[350,414],[190,414],4.2,{bubble:speech('여기까지만 와.')}),solo('eat',[350,414],3.2),pair('scent_ai',[350,414],[190,414],2.8)]);
add('toss_into_open_space','빈 바닥으로 먹이 던지기','feeding','feed_toss',['feed'],[
 pair('feed_toss',[455,402],[295,402],3.4),solo('pounce',[455,402],2.8,{path:route([[555,402]])}),solo('eat',[555,402],3.4)]);
add('toss_two_distances','한 번 더 멀리 던지기','feeding','feed_toss',['feed'],[
 pair('feed_offer',[470,402],[300,402],2.6),pair('feed_toss',[470,402],[300,402],3.5,{bubble:speech('거기서 받아.')}),pair('chase',[470,402],[300,402],3.8,{path:route([[570,402],[400,402]])})]);
add('toss_from_ledge','턱 앞에 먹이 내려놓기','feeding','feed_toss',['feed'],[
 pair('scent_ai',[550,394],[380,394],2.5),pair('feed_toss',[550,394],[380,394],3.8),pair('feed_guard',[550,394],[380,394],3.2)]);
add('guard_first_bite','첫 입을 삼킬 때까지','feeding','feed_guard',['feed'],[
 pair('feed_offer',[455,402],[295,402],3.1),pair('feed_guard',[455,402],[295,402],4.3),pair('sit_near',[455,402],[295,402],3.2,{bubble:speech('안 가져가.')} )]);
add('guard_stolen_space','먹이 앞에서 버티기','feeding','feed_guard',['feed'],[
 pair('feed_guard',[390,405],[550,405],4),pair('standoff',[390,405],[550,405],2.8),solo('eat',[390,405],3.5)]);
add('guard_then_withdraw','먹이를 두고 한 걸음 물러나기','feeding','feed_guard',['feed'],[
 pair('feed_toss',[500,402],[330,402],2.8),pair('feed_guard',[500,402],[330,402],3.7),pair('farewell',[500,402],[330,402],3.3,{path:route([[500,402],[270,402]])})]);
add('tease_pull_back','먹이를 한 번 거두기','provocation','feed_tease',['feed'],[
 pair('feed_tease',[455,402],[295,402],3.5),pair('omega_dodge',[455,402],[295,402],3),pair('feed_offer',[455,402],[295,402],3.5,{bubble:speech('됐어. 가져가.')} )]);
add('tease_then_toss','낚아채기 전에 던지기','provocation','feed_tease',['feed'],[
 pair('scent_ai',[500,402],[335,402],2.4),pair('feed_tease',[500,402],[335,402],3.2),pair('feed_toss',[500,402],[335,402],3.1),solo('pounce',[500,402],2.5,{path:route([[590,402]])})]);
add('tease_becomes_chase','먹이를 따라 쫓아오기','provocation','feed_tease',['feed','chase'],[
 pair('feed_tease',[455,402],[295,402],3.2),pair('chase',[455,402],[295,402],5,{path:route([[595,402],[435,402]],[[390,402],[230,402]])}),pair('feed_guard',[390,402],[230,402],3.1)]);
add('push_from_path','다가오는 몸을 밀어내기','psychic','ai_push',['attack'],[
 pair('standoff',[455,402],[295,402],2.7),pair('ai_push',[455,402],[295,402],3.5,{effects:['psychic_push'],bubble:speech('그만 와.')}),pair('omega_dodge',[455,402],[295,402],3)]);
add('push_after_sniff','냄새를 좇다 밀려나기','psychic','ai_push',['attack'],[
 pair('scent_ai',[500,402],[340,402],2.8),pair('ai_push',[500,402],[340,402],3.4,{effects:['psychic_push']}),solo('roar',[500,402],3),pair('standoff',[500,402],[340,402],2.8)]);
add('push_waterline','물가로 향하는 압력','psychic','ai_push',['attack'],[
 pair('ai_push',[375,412],[215,412],3.8,{effects:['psychic_push']}),pair('omega_dodge',[375,412],[215,412],3.1),pair('chase_reverse',[375,412],[215,412],3.8,{path:route([[500,402],[340,402]])})]);
add('burst_at_arch','아치 아래 염동 충격','psychic','ai_burst',['attack'],[
 pair('standoff',[470,372],[310,372],3.1),pair('ai_burst',[470,372],[310,372],3.8,{effects:['psychic_burst'],bubble:speech('거기 있어.')}),pair('omega_dodge',[470,372],[310,372],3)]);
add('burst_after_feint','피한 방향으로 번지는 힘','psychic','ai_burst',['attack'],[
 pair('omega_dodge',[470,402],[305,402],2.8),pair('ai_burst',[470,402],[305,402],3.8,{effects:['psychic_burst']}),pair('leap_evade',[470,402],[305,402],3.4)]);
add('burst_then_still','충격 뒤의 정적','psychic','ai_burst',['attack'],[
 pair('ai_push',[455,402],[295,402],3,{effects:['psychic_push']}),pair('ai_burst',[455,402],[295,402],3.6,{effects:['psychic_burst']}),pair('standoff',[455,402],[295,402],4.4)]);
add('dodge_side_step','몸을 틀어 비켜가기','evasion','omega_dodge',['attack','together'],[
 pair('ai_push',[455,402],[295,402],3.1,{effects:['psychic_push']}),pair('omega_dodge',[455,402],[295,402],3.8),pair('scent_ai',[455,402],[295,402],2.8)]);
add('dodge_and_circle','피하고 옆으로 돌기','evasion','omega_dodge',['attack','chase'],[
 pair('omega_dodge',[500,402],[340,402],3.2),pair('chase_reverse',[500,402],[340,402],4.8,{path:route([[365,402],[205,402]],[[470,402],[310,402]])}),pair('standoff',[470,402],[310,402],3)]);
add('dodge_tail_warning','피한 뒤 꼬리 경고','evasion','omega_dodge',['attack'],[
 pair('ai_burst',[420,402],[260,402],3.1,{effects:['psychic_burst']}),pair('omega_dodge',[420,402],[260,402],3.5),solo('tail_sweep',[420,402],3.3),pair('standoff',[420,402],[260,402],2.8)]);
add('standoff_low_growl','낮은 으르렁거림','standoff','standoff',['together','attack'],[
 pair('scent_ai',[455,402],[295,402],2.7),pair('standoff',[455,402],[295,402],4.5,{bubble:sound('그르르…')}),pair('farewell',[455,402],[295,402],3)]);
add('standoff_waiting_step','먼저 움직이기를 기다리기','standoff','standoff',['together','attack'],[
 pair('standoff',[380,402],[540,402],4.2),pair('omega_dodge',[380,402],[540,402],3),pair('standoff',[380,402],[540,402],3.5,{bubble:speech('아직 안 갔어.')} )]);
add('standoff_food_between','먹이를 사이에 둔 대치','standoff','standoff',['together','feed'],[
 pair('feed_toss',[490,402],[325,402],3),pair('standoff',[490,402],[325,402],4),pair('feed_guard',[490,402],[325,402],3.5)]);
add('chase_long_passage','긴 통로 추격','pursuit','chase',['chase'],[
 pair('standoff',[420,402],[260,402],2.7),pair('chase',[420,402],[260,402],6,{path:route([[600,402],[440,402]],[[350,402],[190,402]])}),pair('corner_escape',[350,402],[190,402],3.1)]);
add('chase_food_hand','먹이 든 손을 따라가기','pursuit','chase',['chase','feed'],[
 pair('feed_tease',[440,402],[280,402],3),pair('chase',[440,402],[280,402],5.4,{path:route([[570,410],[410,410]],[[440,390],[280,390]])}),pair('feed_toss',[440,390],[280,390],3.2)]);
add('chase_returning_path','돌아오는 발소리 추격','pursuit','chase',['chase'],[
 pair('chase',[565,402],[405,402],6.4,{path:route([[345,402],[185,402]],[[590,402],[430,402]],[[440,402],[280,402]])}),pair('leap_evade',[440,402],[280,402],3.2),pair('standoff',[440,402],[280,402],3)]);
add('reverse_turnabout','추격 방향 뒤집기','counter_pursuit','chase_reverse',['chase'],[
 pair('chase',[460,402],[300,402],3.5,{path:route([[560,402],[400,402]])}),pair('chase_reverse',[560,402],[400,402],5,{path:route([[350,402],[190,402]])}),pair('omega_dodge',[350,402],[190,402],3)]);
add('reverse_pressure','염동력에 떠밀린 추격','counter_pursuit','chase_reverse',['chase','attack'],[
 pair('ai_push',[430,402],[270,402],3.3,{effects:['psychic_push']}),pair('chase_reverse',[430,402],[270,402],5.5,{path:route([[600,402],[440,402]],[[440,402],[280,402]])}),pair('standoff',[440,402],[280,402],3.2)]);
add('reverse_near_wall','벽 앞에서 돌아서기','counter_pursuit','chase_reverse',['chase'],[
 pair('corner_escape',[565,402],[405,402],3.2),pair('chase_reverse',[565,402],[405,402],5.6,{path:route([[345,398],[185,398]],[[470,410],[310,410]])}),pair('scent_ai',[470,410],[310,410],2.8)]);
add('corner_left_exit','왼쪽 모서리 벗어나기','escape','corner_escape',['chase'],[
 pair('chase',[500,402],[340,402],4.5,{path:route([[345,402],[185,402]])}),pair('corner_escape',[345,402],[185,402],3.8),pair('chase_reverse',[345,402],[185,402],3.8,{path:route([[480,402],[320,402]])})]);
add('corner_water_exit','물가에서 방향 바꾸기','escape','corner_escape',['chase'],[
 pair('corner_escape',[350,414],[190,414],3.8),pair('leap_evade',[350,414],[190,414],3.2),pair('chase',[350,414],[190,414],4.2,{path:route([[530,402],[370,402]])})]);
add('corner_after_burst','충격을 피해 모서리로','escape','corner_escape',['chase','attack'],[
 pair('ai_burst',[545,402],[385,402],3.5,{effects:['psychic_burst']}),pair('corner_escape',[545,402],[385,402],3.5),pair('omega_dodge',[545,402],[385,402],3),pair('standoff',[545,402],[385,402],2.8)]);
add('leap_over_rush','돌진 위로 피하기','leap','leap_evade',['chase'],[
 pair('chase',[440,402],[280,402],4,{path:route([[570,402],[410,402]])}),pair('leap_evade',[570,402],[410,402],3.6),pair('chase_reverse',[570,402],[410,402],4.2,{path:route([[400,402],[240,402]])})]);
add('leap_psychic_gap','염동력 사이로 뛰기','leap','leap_evade',['chase','attack'],[
 pair('ai_push',[455,402],[295,402],3.2,{effects:['psychic_push']}),pair('leap_evade',[455,402],[295,402],3.8),pair('ai_burst',[455,402],[295,402],3.3,{effects:['psychic_burst']})]);
add('leap_shallow_water','얕은 물을 건너 피하기','leap','leap_evade',['chase'],[
 pair('corner_escape',[355,414],[195,414],3.1),pair('leap_evade',[355,414],[195,414],3.7),pair('chase',[355,414],[195,414],4.5,{path:route([[530,402],[370,402]])}),pair('standoff',[530,402],[370,402],3)]);
add('scent_wary_arrival','익숙한 열기를 감지하기','recognition','scent_ai',['together','arrival'],[
 pair('scent_ai',[455,402],[295,402],4.2),pair('standoff',[455,402],[295,402],3.2,{bubble:speech('나야.')}),pair('sit_near',[455,402],[295,402],3.5)]);
add('scent_coat_edge','옷자락의 냄새 따라가기','recognition','scent_ai',['together'],[
 pair('sit_near',[500,402],[340,402],2.7),pair('scent_ai',[500,402],[340,402],4.1),pair('omega_dodge',[500,402],[340,402],3)]);
add('scent_then_refuse','냄새를 맡고 몸 돌리기','recognition','scent_ai',['together'],[
 pair('scent_ai',[375,405],[535,405],3.9),solo('tail_sweep',[375,405],3),pair('farewell',[375,405],[535,405],3.6)]);
add('claw_careful_check','발톱 가까이 손 내밀기','inspection','inspect_claw',['together'],[
 pair('standoff',[455,402],[295,402],2.8),pair('inspect_claw',[455,402],[295,402],4.3,{bubble:speech('움직이지 마.')}),pair('omega_dodge',[455,402],[295,402],2.7)]);
add('claw_after_scrape','바닥을 긁은 발톱 확인','inspection','inspect_claw',['together'],[
 solo('claw_scrape',[500,402],3.1),pair('inspect_claw',[500,402],[340,402],4.1),pair('scent_ai',[500,402],[340,402],3)]);
add('claw_pull_away','빼내는 앞발','inspection','inspect_claw',['together'],[
 pair('scent_ai',[390,402],[550,402],2.7),pair('inspect_claw',[390,402],[550,402],3.8),pair('standoff',[390,402],[550,402],3.7)]);
add('sit_keep_distance','거리를 두고 앉기','quiet_visit','sit_near',['together','quiet'],[
 pair('standoff',[455,402],[295,402],2.8),pair('sit_near',[455,402],[295,402],5.5),pair('scent_ai',[455,402],[295,402],2.9)]);
add('sit_pipe_echo','함께 듣는 배관 소리','quiet_visit','sit_near',['together','echo'],[
 solo('listen',[410,372],2.8),pair('sit_near',[410,372],[250,372],5.1),pair('standoff',[410,372],[250,372],3)]);
add('sit_after_food','먹고 난 뒤의 침묵','quiet_visit','sit_near',['together','feed'],[
 pair('feed_guard',[500,402],[340,402],3.6),pair('sit_near',[500,402],[340,402],5.3,{bubble:speech('조금만 있다 갈게.')}),solo('idle_breathe',[500,402],3)]);
add('farewell_one_step','한 걸음 물러서기','departure','farewell',['together'],[
 pair('scent_ai',[455,402],[295,402],2.8),pair('farewell',[455,402],[295,402],3.9),solo('listen',[455,402],3.2)]);
add('farewell_after_warning','경고를 남기고 돌아서기','departure','farewell',['together'],[
 pair('standoff',[390,402],[550,402],3.5),pair('farewell',[390,402],[550,402],4,{bubble:speech('따라오지 마.')}),solo('roar',[390,402],2.9)]);
add('farewell_last_food','마지막 조각을 놓고 가기','departure','farewell',['together','feed'],[
 pair('feed_toss',[500,402],[340,402],3.1),pair('farewell',[500,402],[340,402],4),solo('eat',[500,402],3.8)]);

// Twenty-four additional sequences built around eight newly drawn motions.
add('yawn_after_waking','깨어나 크게 입 벌리기','wake','yawn',['wake','quiet'],[
 solo('wake','ledge',2.8),solo('yawn','ledge',3.8),solo('stretch','ledge',3.1)]);
add('yawn_before_curl','웅크리기 전 하품','sleep','yawn',['rest','quiet'],[
 solo('tail_sweep','ledge',2.7),solo('yawn','ledge',3.7),solo('curl_sleep','ledge',6.8)]);
add('yawn_pipe_pause','배관 아래 긴 하품','rest','yawn',['echo','pipe'],[
 solo('listen_wall','pipe',3.1),solo('yawn','pipe',3.8),solo('idle_breathe','pipe',3.8)]);
add('scratch_after_water','물가에서 옆구리 긁기','groom','scratch_side',['shake','pool'],[
 solo('swim','pool',4,{path:route([[265,418]])}),solo('scratch_side','left',4.1),solo('shake','left',2.9)]);
add('scratch_dry_ledge','마른 턱에서 비늘 손질','groom','scratch_side',['quiet','resting'],[
 solo('scratch_side','ledge',4.4),solo('stretch','ledge',3.1),solo('curl_sleep','ledge',5.8)]);
add('scratch_after_climb','벽에서 내려와 몸 손질','groom','scratch_side',['climb','ladder'],[
 solo('climb','ladder',3.6,{path:route([[620,338]],['ladder'])}),solo('scratch_side','right',4.1),solo('sniff','right',3)]);
add('debris_under_arch','아치 밑 잔해 파헤치기','debris','dig_debris',['dig','explore'],[
 solo('sniff','arch',2.7),solo('dig_debris','arch',4.7),solo('claw_scrape','arch',3.1),solo('listen_wall','arch',3.2)]);
add('debris_cached_food','잔해 사이 먹이 찾기','debris','dig_debris',['dig','eat','feeding'],[
 solo('dig_debris','right',4.5),solo('sniff','right',2.8),solo('eat','right',4.1)]);
add('debris_water_edge','물길에 쌓인 잔해 밀기','debris','dig_debris',['dig','pool'],[
 solo('tail_sweep','pool',3),solo('dig_debris','pool',4.4),solo('swim','pool',4.2,{path:route([[280,418]])})]);
add('wall_distant_steps','벽 너머 발소리 짚기','wall_echo','listen_wall',['listen','echo','pipe'],[
 solo('listen_wall','pipe',4.5),solo('stalk','pipe',3.7,{path:route(['arch'])}),solo('listen','arch',3.4)]);
add('wall_after_roar','울음이 벽을 돌아오기','wall_echo','listen_wall',['listen','echo','guard'],[
 solo('roar','arch',3.2),solo('listen_wall','arch',4.5),solo('tail_sweep','arch',3)]);
add('wall_ladder_vibration','사다리와 벽의 진동','wall_echo','listen_wall',['listen','echo','ladder'],[
 solo('climb','ladder',3.4),solo('listen_wall','ladder',4.5),solo('stalk','right',3),solo('yawn','right',3.3)]);
add('float_food_level','손 위로 먹이 띄우기','feeding','ai_float_food',['feed'],[
 pair('scent_ai',[455,402],[295,402],2.8),pair('ai_float_food',[455,402],[295,402],4.8,{bubble:speech('손까지 덮치진 마.')}),pair('feed_toss',[455,402],[295,402],3.2),solo('eat',[455,402],3.7)]);
add('float_food_follow','떠 있는 먹이를 따라가기','feeding','ai_float_food',['feed','chase'],[
 pair('ai_float_food',[430,402],[270,402],4.5),pair('chase',[430,402],[270,402],5.3,{path:route([[580,402],[420,402]],[[430,402],[270,402]])}),pair('feed_guard',[430,402],[270,402],3.6)]);
add('float_food_lower','먹이를 천천히 내려놓기','feeding','ai_float_food',['feed'],[
 pair('standoff',[500,402],[340,402],3.1),pair('ai_float_food',[500,402],[340,402],4.9),pair('feed_offer',[500,402],[340,402],3.6)]);
add('shield_meet_rush','돌진을 염동 방벽으로 받기','psychic','ai_shield',['attack'],[
 pair('chase',[440,402],[280,402],3.9,{path:route([[530,402],[370,402]])}),pair('ai_shield',[530,402],[370,402],4.3),pair('ai_push',[530,402],[370,402],3.3,{effects:['psychic_push']})]);
add('shield_then_redirect','막은 힘을 옆으로 돌리기','psychic','ai_shield',['attack'],[
 pair('ai_shield',[455,402],[295,402],4.2),pair('ai_redirect',[455,402],[295,402],4),pair('omega_dodge',[455,402],[295,402],3.4)]);
add('shield_hold_ground','방벽 너머에서 버티기','psychic','ai_shield',['attack'],[
 pair('standoff',[390,402],[550,402],3.5),pair('ai_shield',[390,402],[550,402],4.6,{bubble:speech('여기까지.')}),pair('ai_burst',[390,402],[550,402],3.5,{effects:['psychic_burst']}),pair('standoff',[390,402],[550,402],3.5)]);
add('redirect_after_dodge','피하는 몸을 옆으로 밀기','psychic','ai_redirect',['attack'],[
 pair('omega_dodge',[455,402],[295,402],3.1),pair('ai_redirect',[455,402],[295,402],4.5),pair('ai_push',[455,402],[295,402],3.3,{effects:['psychic_push']})]);
add('redirect_break_chase','추격 경로를 비틀기','psychic','ai_redirect',['attack','chase'],[
 pair('chase',[430,402],[270,402],4.8,{path:route([[570,402],[410,402]])}),pair('ai_redirect',[570,402],[410,402],4.2),pair('corner_escape',[570,402],[410,402],3.6)]);
add('redirect_return_wave','돌아오는 힘을 흘려보내기','psychic','ai_redirect',['attack'],[
 pair('ai_shield',[470,402],[310,402],3.6),pair('ai_redirect',[470,402],[310,402],4.5),pair('ai_burst',[470,402],[310,402],3.7,{effects:['psychic_burst']})]);
add('splash_low_pool','얕은 물길에서 맞부딪치기','water_duel','splash_duel',['chase','attack'],[
 pair('chase',[370,414],[210,414],4.3,{path:route([[480,414],[320,414]])}),pair('splash_duel',[480,414],[320,414],4.8),pair('ai_push',[480,414],[320,414],3.4,{effects:['psychic_push']})]);
add('splash_after_shield','막아 낸 힘과 물보라','water_duel','splash_duel',['attack'],[
 pair('ai_shield',[390,414],[550,414],3.6),pair('splash_duel',[390,414],[550,414],4.9),pair('ai_redirect',[390,414],[550,414],4),pair('standoff',[390,414],[550,414],3.3)]);
add('splash_turnabout','물보라 사이에서 방향 바꾸기','water_duel','splash_duel',['chase'],[
 pair('splash_duel',[380,414],[220,414],4.7),pair('chase_reverse',[380,414],[220,414],5.4,{path:route([[560,402],[400,402]],[[420,402],[260,402]])}),pair('leap_evade',[420,402],[260,402],3.5)]);

// Four additional complete-body drawings each: rolling recovery, a raised
// inspection, hauling by body weight, and a curled-tail catch.
add('roll_after_water','물길에서 나와 몸 굴리기','body_recovery','roll_recover',['pool','explore'],[
 solo('swim','pool',3.2),solo('roll_recover','left',4.5),solo('shake','left',3)]);
add('roll_ledge_awake','마른 턱에서 굴러 일어나기','wake','roll_recover',['wake','rest'],[
 solo('wake','ledge',3),solo('roll_recover','middle',4.5),solo('stretch','middle',3.2)]);
add('roll_after_pounce','낮게 뛰고 몸을 되돌리기','body_recovery','roll_recover',['explore'],[
 solo('pounce','left',3.2),solo('roll_recover','middle',4.6),solo('listen','middle',3)]);
add('roll_before_sleep','몸을 한 번 굴리고 웅크리기','sleep','roll_recover',['rest','quiet'],[
 solo('tail_sweep','ledge',3),solo('roll_recover','ledge',4.4),solo('curl_sleep','ledge',6.5)]);
add('pipe_upper_coupling','몸을 세워 배관 이음새 살피기','pipe_inspection','pipe_inspect',['echo','pipe'],[
 solo('listen_wall','pipe',3.2),solo('pipe_inspect','pipe',4.8),solo('listen','pipe',3.1)]);
add('pipe_ladder_joint','사다리 곁의 관 확인','pipe_inspection','pipe_inspect',['climb','explore'],[
 solo('climb','ladder',3.5),solo('pipe_inspect','ladder',4.7),solo('stalk','right',3)]);
add('pipe_food_echo','먹이 자리에서 들린 관의 울림','pipe_inspection','pipe_inspect',['echo','sniff'],[
 solo('sniff','food',2.8),solo('listen','pipe',3),solo('pipe_inspect','pipe',4.7),solo('stalk','food',3.1)]);
add('pipe_after_water','젖은 몸을 털고 관 살피기','pipe_inspection','pipe_inspect',['pool','echo'],[
 solo('swim','pool',3.3),solo('shake','left',2.8),solo('pipe_inspect','pipe',4.8)]);
add('crate_to_arch','상자를 아치 아래로 끌기','hauling','drag_crate',['explore','arch'],[
 solo('sniff','right',3),solo('drag_crate','right',5,{path:route([[430,401]])}),solo('listen','arch',3.1)]);
add('crate_clear_ledge','마른 자리에 놓인 상자 치우기','hauling','drag_crate',['rest','explore'],[
 solo('sniff','ledge',2.8),solo('drag_crate','ledge',4.8,{path:route([[460,394]])}),solo('curl_sleep','ledge',6.2)]);
add('crate_from_water','물가의 상자를 끌어 올리기','hauling','drag_crate',['pool','explore'],[
 solo('sniff','pool',3),solo('drag_crate','left',5.4,{path:route([[430,402]],[[575,401]])}),solo('shake','right',3.1)]);
add('crate_test_grip','상자를 당긴 뒤 발톱 고르기','hauling','drag_crate',['arch','explore'],[
 solo('listen','arch',2.9),solo('drag_crate','arch',4.8,{path:route([[480,398]])}),solo('claw_scrape','middle',3.4)]);
add('tail_catch_pause','말린 꼬리 끝 붙잡기','tail_attention','tail_catch',['quiet'],[
 solo('tail_sweep','middle',2.8),solo('tail_catch','middle',4.8),solo('idle_breathe','middle',4)]);
add('tail_catch_after_shake','물을 턴 뒤 꼬리 살피기','tail_attention','tail_catch',['pool','quiet'],[
 solo('shake','pool',3.1),solo('tail_catch','left',4.7),solo('stretch','left',3.2)]);
add('tail_catch_listening','배관 곁에서 꼬리 말기','tail_attention','tail_catch',['pipe','echo'],[
 solo('listen','pipe',3),solo('tail_catch','pipe',4.6),solo('listen_wall','pipe',3.8)]);
add('tail_catch_before_curl','꼬리를 놓고 잠자리 잡기','tail_attention','tail_catch',['rest','quiet'],[
 solo('yawn','ledge',3.3),solo('tail_catch','ledge',4.7),solo('curl_sleep','ledge',6.4)]);
const motionFrameCounts=Object.fromEntries([...soloTypes,...pairTypes].map(type=>[type,pairTypes.includes(type)&&!['scent_ai','inspect_claw','sit_near','farewell'].includes(type)?8:4]));
window.CityOmegaScenes={revision:3,soloTypes,pairTypes,scenes,motionFrameCounts,selection:{recentScenes:18,recentFamilies:3}};
})();
