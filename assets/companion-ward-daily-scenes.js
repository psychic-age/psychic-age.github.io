/* Complete, individually drawn everyday actions. These keys correspond to raster
   drawings; changing dialogue alone never creates another illustrated action. */
(function(){
'use strict';
const data=window.CityWardStories;if(!data||!Array.isArray(data.stories)||data.dailyRevision)return;
const aiTypes=['ai_book_turn','ai_drink','ai_cake_bite','ai_paper_fold','ai_brush_hair','ai_stretch','ai_water_plant','ai_float_object','ai_draw_sketch','ai_hug_pillow','ai_tidy_books','ai_roll_ball'];
const edTypes=['ed_chart_write','ed_book_turn','ed_make_tea','ed_coat_adjust','ed_tray_carry','ed_tidy_bed','ed_wash_hands','ed_seated_rest','ed_check_watch','ed_pick_up_pen','ed_polish_stethoscope','ed_adjust_lamp'];
const props={ai_book_turn:['book','page'],ai_drink:['tea','water_glass'],ai_cake_bite:['cake','fork','crumbs'],ai_paper_fold:['paper','crane'],ai_brush_hair:['comb'],ai_water_plant:['water','leaf'],ai_float_object:['paper'],ed_chart_write:['chart','pen'],ed_book_turn:['book','page'],ed_make_tea:['tea','pour','steam'],ed_tray_carry:['medical_tray'],ed_tidy_bed:['blanket','pillow'],ed_wash_hands:['water','towel']};
const pose={ai_book_turn:'read',ai_drink:'drink',ai_cake_bite:'cake',ai_paper_fold:'paper',ai_brush_hair:'wave',ai_stretch:'stretch',ai_water_plant:'wave',ai_float_object:'float',ed_chart_write:'write',ed_book_turn:'read',ed_make_tea:'offer',ed_coat_adjust:'adjust',ed_tray_carry:'carry',ed_tidy_bed:'adjust',ed_wash_hands:'adjust',ed_seated_rest:'sit'};
Object.assign(props,{ai_draw_sketch:['paper','pen'],ai_hug_pillow:['pillow'],ai_tidy_books:['book','page'],ai_roll_ball:['ball'],ed_check_watch:['clock'],ed_pick_up_pen:['pen'],ed_polish_stethoscope:['stethoscope','tissue'],ed_adjust_lamp:['lantern']});
Object.assign(pose,{ai_draw_sketch:'sit',ai_hug_pillow:'idle',ai_tidy_books:'read',ai_roll_ball:'sit',ed_check_watch:'check',ed_pick_up_pen:'reach',ed_polish_stethoscope:'adjust',ed_adjust_lamp:'reach'});
const legacyPairs={pulse_check:'wrist',forehead_check:'forehead_check',stethoscope_check:'stethoscope',sleeve_roll:'sleeve_tug',bandage_replace:'bandage',cake_share:'shared_cake',tea_pour:'serve_tea',cup_swap:'serve_tea',read_together:'share_book',page_turn:'share_book',note_show:'paper_pass',paper_fold:'paper_pass',sleeve_tug:'sleeve_tug',high_five:'high_five',hair_tidy:'hair_brush',coat_straighten:'button_fix',pillow_fluff:'pillow_adjust',shoulder_lean:'shoulder_lean',hand_hold:'hand_hold',warm_hands:'hand_warm',blanket_cover:'blanket_tuck',blanket_tug:'blanket_tuck',pillow_trade:'pillow_adjust',bedtime_book:'share_book'};
// Older paired narratives used still poses and floating props. Replace their
// approach/touch/hold/release with the already illustrated matching pair, while
// retaining the final solo cleanup/read/sleep beat from the original scene.
for(const scene of data.stories){
 const type=legacyPairs[scene.id];if(!type||scene.steps.some(b=>b.contact)||scene.steps.length!==3)continue;
 const [first,middle,last]=scene.steps,contact=phase=>({type,phase,lead:'eddie',strength:1,variant:0});
 const copyBeat=(source,phase,duration)=>({...source,duration:duration||source.duration,ai:{...source.ai},eddie:{...source.eddie},effects:[],bubble:undefined,contact:contact(phase)});
 scene.steps=[{...first,contact:contact('reach')},copyBeat(first,'touch',1),{...middle,contact:contact('hold')},copyBeat(middle,'release',.9),last];
}
// Upgrade only semantically matching legacy beats. A resting pose is not
// relabelled as an unrelated action simply to raise the animation count.
let upgradedBeats=0;
for(const scene of data.stories)for(const beat of scene.steps){
 if(beat.contact)continue;
 const a=beat.ai||{},e=beat.eddie||{},fx=beat.effects||[];let am=null,em=null;
 am={read:'ai_book_turn',drink:'ai_drink',cake:'ai_cake_bite',paper:'ai_paper_fold',stretch:'ai_stretch',float:'ai_float_object'}[a.pose]||null;
 if(/^(ai_hair|hair_tidy)$/.test(scene.id))am='ai_brush_hair';
 if(scene.id==='flower_water'&&['wave','paper'].includes(a.pose))am='ai_water_plant';
 em={read:'ed_book_turn',write:'ed_chart_write',sit:'ed_seated_rest'}[e.pose]||null;
 if(e.pose==='carry'&&fx.some(v=>['medical_tray','tea','cake','soup','water_glass'].includes(v)))em='ed_tray_carry';
 if(e.pose==='offer'&&fx.some(v=>['tea','pour','steam'].includes(v)))em='ed_make_tea';
  if(e.pose==='adjust'&&fx.some(v=>['tea','pour','steam'].includes(v)))em='ed_make_tea';
  if(e.pose==='check'&&fx.includes('chart'))em='ed_chart_write';
  if(e.pose==='carry'&&fx.includes('book'))em='ed_book_turn';
 if(e.pose==='adjust'&&/coat|sleeve|garment/.test(scene.id))em='ed_coat_adjust';
 if(e.pose==='adjust'&&/^bed_|blanket|pillow/.test(scene.id))em='ed_tidy_bed';
 if(scene.id==='solo_edwin_wash'&&e.pose!=='idle')em='ed_wash_hands';
  if(scene.id==='hand_sanitize'&&e.pose!=='idle')em='ed_wash_hands';
 if(am)a.motion=am;if(em)e.motion=em;if(am||em)upgradedBeats++;
}
const locations={middle:[355,400,520,400],books:[600,390,450,400],tea:[430,400,590,400],desk:[370,400,535,400],bed:[180,340,350,380],window:[235,380,400,400],plant:[640,390,485,400],wash:[380,400,580,400]};
const day=['morning','rounds','lunch','afternoon','evening'],quiet=['dawn','morning','afternoon','evening','bedtime','night'];
function beat(at,ai,ed,duration=3.2,extra={}){
 const p=locations[at];return {duration,ai:{x:p[0],y:p[1],pose:pose[ai]||(at==='bed'?'sit':'idle'),...(ai?{motion:ai}:{})},
  eddie:{x:p[2],y:p[3],pose:pose[ed]||'idle',...(ed?{motion:ed}:{})},effects:[],...extra};
}
const b=(at,ai,ed,duration)=>[at,ai,ed,duration];
const specs={
 ai_book_turn:[
  ['책갈피를 접어 끼우기',['morning','afternoon'],b('books','ai_book_turn','ed_book_turn'),b('books','ai_paper_fold','ed_book_turn'),b('books','ai_book_turn',null,4)],
  ['차를 놓고 다음 장 읽기',['afternoon','evening'],b('tea','ai_drink','ed_make_tea'),b('tea','ai_book_turn','ed_seated_rest',4),b('tea','ai_book_turn','ed_chart_write')],
  ['침대에서 끝 장까지',['bedtime','night'],b('bed','ai_book_turn','ed_book_turn',4.4),b('bed','ai_book_turn','ed_seated_rest',4.3),b('bed',null,'ed_tidy_bed')],
  ['창가에서 읽다 몸 펴기',['morning','afternoon'],b('window','ai_book_turn','ed_chart_write',4),b('window','ai_stretch','ed_coat_adjust'),b('window','ai_book_turn','ed_book_turn')]
 ],
 ai_drink:[
  ['잔을 받은 뒤 한 모금',['morning','lunch'],b('tea',null,'ed_make_tea'),b('tea','ai_drink','ed_tray_carry',3.8),b('tea','ai_cake_bite','ed_seated_rest')],
  ['밤에 물 마시기',['bedtime','night'],b('bed',null,'ed_tray_carry'),b('bed','ai_drink','ed_seated_rest',4),b('bed',null,'ed_tidy_bed')],
  ['식물에 물을 준 다음',['morning','afternoon'],b('plant','ai_water_plant','ed_coat_adjust'),b('tea','ai_drink','ed_make_tea',3.8),b('tea','ai_paper_fold','ed_chart_write')],
  ['종이를 접다가 차 마시기',['afternoon','evening'],b('desk','ai_paper_fold','ed_chart_write'),b('tea','ai_drink','ed_make_tea'),b('desk','ai_paper_fold','ed_book_turn',4)]
 ],
 ai_cake_bite:[
  ['작은 조각부터 먹기',['morning','lunch'],b('tea',null,'ed_tray_carry'),b('tea','ai_cake_bite','ed_make_tea',4.3),b('tea','ai_drink','ed_seated_rest')],
  ['책 옆에 케이크 놓기',['afternoon'],b('books','ai_book_turn','ed_book_turn'),b('tea','ai_cake_bite','ed_tray_carry',4),b('tea','ai_book_turn','ed_seated_rest')],
  ['손을 씻고 간식 먹기',['lunch','evening'],b('wash',null,'ed_wash_hands'),b('tea','ai_cake_bite','ed_make_tea',4.1),b('tea','ai_drink','ed_coat_adjust')],
  ['종이접기 사이의 간식',['afternoon','evening'],b('desk','ai_paper_fold','ed_chart_write'),b('tea','ai_cake_bite','ed_seated_rest',4.2),b('desk','ai_float_object','ed_book_turn')]
 ],
 ai_paper_fold:[
  ['모서리를 다시 맞추기',['morning','afternoon'],b('desk','ai_paper_fold','ed_chart_write',4),b('desk','ai_float_object','ed_book_turn'),b('desk','ai_paper_fold','ed_chart_write',3.8)],
  ['책갈피가 될 종이',['afternoon','evening'],b('books','ai_book_turn','ed_book_turn'),b('desk','ai_paper_fold','ed_chart_write',4.1),b('books','ai_book_turn','ed_seated_rest')],
  ['잠들기 전 마지막 접기',['bedtime'],b('bed','ai_paper_fold','ed_seated_rest',4),b('bed','ai_drink','ed_tray_carry'),b('bed','ai_paper_fold','ed_tidy_bed',3.6)],
  ['접은 종이를 창가로',['morning','afternoon'],b('desk','ai_paper_fold','ed_book_turn',3.8),b('window','ai_float_object','ed_coat_adjust'),b('window','ai_paper_fold','ed_chart_write')]
 ],
 ai_brush_hair:[
  ['일어나서 머리 빗기',['morning'],b('bed','ai_stretch','ed_tidy_bed'),b('middle','ai_brush_hair','ed_coat_adjust',4.2),b('tea','ai_drink','ed_make_tea')],
  ['책에 걸린 머리 정리',['afternoon'],b('books','ai_book_turn','ed_book_turn'),b('middle','ai_brush_hair','ed_seated_rest',3.8),b('books','ai_book_turn','ed_chart_write')],
  ['잠자리에 들기 전 빗질',['bedtime'],b('middle','ai_brush_hair','ed_tidy_bed',4.2),b('bed','ai_stretch','ed_seated_rest'),b('bed',null,'ed_book_turn',4)],
  ['창가에서 천천히 빗기',['morning','evening'],b('window','ai_brush_hair','ed_coat_adjust',4.4),b('window','ai_stretch','ed_book_turn'),b('tea','ai_drink','ed_make_tea')]
 ],
 ai_stretch:[
  ['아침의 긴 기지개',['dawn','morning'],b('bed','ai_stretch','ed_tidy_bed',4),b('middle','ai_stretch','ed_coat_adjust'),b('tea','ai_drink','ed_make_tea')],
  ['읽던 책을 덮고 펴기',['afternoon'],b('books','ai_book_turn','ed_book_turn',4),b('middle','ai_stretch','ed_seated_rest',3.8),b('window','ai_book_turn','ed_chart_write')],
  ['종이에서 손 떼고 펴기',['afternoon','evening'],b('desk','ai_paper_fold','ed_chart_write'),b('middle','ai_stretch','ed_coat_adjust',4.2),b('tea','ai_drink','ed_make_tea')],
  ['잠을 앞둔 느린 스트레칭',['bedtime'],b('middle','ai_stretch','ed_seated_rest',4.5),b('middle','ai_brush_hair','ed_tidy_bed'),b('bed',null,'ed_book_turn',4)]
 ],
 ai_water_plant:[
  ['아침에 잎 아래 물 주기',['morning'],b('plant','ai_water_plant','ed_tray_carry',4.3),b('plant','ai_stretch','ed_coat_adjust'),b('tea','ai_drink','ed_make_tea')],
  ['책을 읽고 화분 돌보기',['afternoon'],b('books','ai_book_turn','ed_book_turn'),b('plant','ai_water_plant','ed_chart_write',4.4),b('window','ai_book_turn','ed_seated_rest')],
  ['물을 나르고 잎 살피기',['morning','afternoon'],b('tea',null,'ed_tray_carry'),b('plant','ai_water_plant','ed_tray_carry',4.2),b('plant','ai_paper_fold','ed_chart_write')],
  ['창가 일을 마무리하기',['evening'],b('window','ai_stretch','ed_coat_adjust'),b('plant','ai_water_plant','ed_chart_write',4.2),b('tea','ai_drink','ed_make_tea')]
 ],
 ai_float_object:[
  ['접은 종이를 띄워 보기',['morning','afternoon'],b('desk','ai_paper_fold','ed_chart_write'),b('middle','ai_float_object','ed_book_turn',4.7),b('desk','ai_paper_fold','ed_chart_write')],
  ['읽던 페이지 위의 작은 비행',['afternoon'],b('books','ai_book_turn','ed_book_turn'),b('middle','ai_float_object','ed_seated_rest',4.5),b('tea','ai_drink','ed_make_tea')],
  ['창가로 물건 옮기기',['morning','evening'],b('desk','ai_float_object','ed_tray_carry',4.2),b('window','ai_float_object','ed_coat_adjust',4.1),b('window','ai_paper_fold','ed_book_turn')],
  ['작은 물건을 내려놓고 쉬기',['afternoon','evening'],b('middle','ai_float_object','ed_chart_write',4.5),b('middle','ai_stretch','ed_seated_rest'),b('tea','ai_cake_bite','ed_make_tea')]
 ],
 ed_chart_write:[
  ['회진 뒤 기록하기',['rounds'],b('desk','ai_book_turn','ed_chart_write',4.4),b('desk','ai_drink','ed_chart_write',3.8),b('middle',null,'ed_coat_adjust')],
  ['조용한 밤의 차트',['night'],b('bed',null,'ed_chart_write',4.6),b('bed',null,'ed_seated_rest',4),b('bed',null,'ed_chart_write',3.7)],
  ['정리한 침대 곁에서 메모',['morning','rounds'],b('bed','ai_stretch','ed_tidy_bed'),b('desk','ai_paper_fold','ed_chart_write',4.4),b('tea','ai_drink','ed_make_tea')],
  ['책과 기록을 번갈아',['afternoon','evening'],b('books','ai_book_turn','ed_book_turn'),b('desk','ai_paper_fold','ed_chart_write',4.3),b('desk','ai_float_object','ed_book_turn')]
 ],
 ed_book_turn:[
  ['각자의 책 넘기기',['morning','afternoon'],b('books','ai_book_turn','ed_book_turn',4.7),b('books','ai_paper_fold','ed_book_turn',3.8),b('tea','ai_drink','ed_make_tea')],
  ['밤에 작은 소리로 넘기기',['bedtime','night'],b('bed',null,'ed_book_turn',4.8),b('bed',null,'ed_seated_rest',3.6),b('bed',null,'ed_book_turn',4.2)],
  ['차가 식는 동안 읽기',['afternoon','evening'],b('tea','ai_drink','ed_make_tea'),b('tea','ai_cake_bite','ed_book_turn',4.4),b('tea','ai_paper_fold','ed_seated_rest')],
  ['기록을 덮고 책 펼치기',['rounds','afternoon'],b('desk','ai_paper_fold','ed_chart_write'),b('books','ai_book_turn','ed_book_turn',4.5),b('window','ai_stretch','ed_coat_adjust')]
 ],
 ed_make_tea:[
  ['아침 차 준비',['morning'],b('wash',null,'ed_wash_hands'),b('tea','ai_book_turn','ed_make_tea',4.5),b('tea','ai_drink','ed_tray_carry')],
  ['케이크에 곁들일 차',['lunch','afternoon'],b('tea','ai_cake_bite','ed_make_tea',4.5),b('tea','ai_drink','ed_seated_rest'),b('desk','ai_paper_fold','ed_chart_write')],
  ['방 안을 돌고 차 준비',['afternoon','evening'],b('plant','ai_water_plant','ed_tray_carry'),b('tea','ai_stretch','ed_make_tea',4.4),b('tea','ai_drink','ed_book_turn')],
  ['저녁 책과 찻잔',['evening','bedtime'],b('books','ai_book_turn','ed_book_turn'),b('tea',null,'ed_make_tea',4.2),b('tea','ai_drink','ed_seated_rest',4)]
 ],
 ed_coat_adjust:[
  ['회진 전에 옷깃 정리',['morning','rounds'],b('middle','ai_brush_hair','ed_coat_adjust',4),b('desk','ai_book_turn','ed_chart_write'),b('middle','ai_stretch','ed_coat_adjust')],
  ['트레이를 내려놓고 소매 정리',['lunch','afternoon'],b('tea','ai_cake_bite','ed_tray_carry'),b('middle','ai_drink','ed_coat_adjust',4.1),b('desk','ai_paper_fold','ed_chart_write')],
  ['창가에서 옷매무새 정리',['morning','evening'],b('window','ai_book_turn','ed_coat_adjust',4.2),b('window','ai_stretch','ed_book_turn'),b('tea','ai_drink','ed_make_tea')],
  ['침구를 정리한 뒤 옷깃 펴기',['bedtime'],b('bed','ai_brush_hair','ed_tidy_bed'),b('middle','ai_stretch','ed_coat_adjust',3.8),b('bed',null,'ed_seated_rest',4.2)]
 ],
 ed_tray_carry:[
  ['침대 곁으로 트레이 나르기',['morning','rounds'],b('tea',null,'ed_tray_carry'),b('bed','ai_drink','ed_tray_carry',4.2),b('desk','ai_book_turn','ed_chart_write')],
  ['간식 자리를 차리기',['lunch','afternoon'],b('wash',null,'ed_wash_hands'),b('tea','ai_cake_bite','ed_tray_carry',4.2),b('tea','ai_drink','ed_make_tea')],
  ['화분 옆 물건 정리',['morning','afternoon'],b('plant','ai_water_plant','ed_tray_carry',4),b('tea','ai_drink','ed_tray_carry',3.4),b('middle','ai_stretch','ed_coat_adjust')],
  ['밤에 조용히 잔 거두기',['bedtime','night'],b('bed','ai_drink','ed_tray_carry',4),b('tea',null,'ed_tray_carry',3.6),b('bed',null,'ed_seated_rest',4.3)]
 ],
 ed_tidy_bed:[
  ['기상 후 침대 정리',['morning'],b('bed','ai_stretch','ed_tidy_bed',4.5),b('window','ai_book_turn','ed_coat_adjust'),b('tea','ai_drink','ed_make_tea')],
  ['책을 치우고 이불 펴기',['afternoon','bedtime'],b('bed','ai_book_turn','ed_book_turn'),b('bed','ai_stretch','ed_tidy_bed',4.5),b('middle','ai_brush_hair','ed_seated_rest')],
  ['접힌 침구 모서리 바로잡기',['rounds','evening'],b('bed','ai_paper_fold','ed_tidy_bed',4.4),b('desk','ai_book_turn','ed_chart_write'),b('bed',null,'ed_tidy_bed',3.8)],
  ['밤에 베개와 이불 살피기',['bedtime','night'],b('bed',null,'ed_tidy_bed',4.6),b('bed',null,'ed_seated_rest',3.8),b('bed',null,'ed_book_turn',4)]
 ],
 ed_wash_hands:[
  ['돌봄 전 손 씻기',['morning','rounds'],b('wash','ai_book_turn','ed_wash_hands',4.5),b('middle','ai_stretch','ed_coat_adjust'),b('desk','ai_paper_fold','ed_chart_write')],
  ['차 준비 전에 손 씻기',['lunch','afternoon'],b('wash',null,'ed_wash_hands',4.4),b('tea','ai_cake_bite','ed_make_tea'),b('tea','ai_drink','ed_tray_carry')],
  ['화분을 돌본 뒤 손 정리',['morning','afternoon'],b('plant','ai_water_plant','ed_tray_carry'),b('wash','ai_stretch','ed_wash_hands',4.5),b('books','ai_book_turn','ed_book_turn')],
  ['저녁 일을 마치고 손 씻기',['evening','bedtime'],b('bed','ai_brush_hair','ed_tidy_bed'),b('wash',null,'ed_wash_hands',4.4),b('bed',null,'ed_seated_rest',4.2)]
 ],
 ed_seated_rest:[
  ['회진 사이 의자에 앉기',['rounds','afternoon'],b('desk','ai_book_turn','ed_chart_write'),b('middle','ai_paper_fold','ed_seated_rest',5),b('tea','ai_drink','ed_make_tea')],
  ['잠든 곁에서 쉬기',['night','dawn'],b('bed',null,'ed_seated_rest',5.4),b('bed',null,'ed_book_turn',4.2),b('bed',null,'ed_seated_rest',4.5)],
  ['창가에서 함께 조용히',['afternoon','evening'],b('window','ai_book_turn','ed_seated_rest',5),b('window','ai_brush_hair','ed_book_turn'),b('middle','ai_stretch','ed_seated_rest',4)],
  ['차를 마신 뒤 앉아 있기',['evening','bedtime'],b('tea','ai_drink','ed_make_tea'),b('tea','ai_paper_fold','ed_seated_rest',5),b('bed',null,'ed_tidy_bed')]
 ]
};
// These new clips change posture and objects, not just the line above a reused
// image. Each sequence places its action among a different physical task.
Object.assign(specs,{
 ai_draw_sketch:[
  ['화분을 보고 스케치하기',['morning','afternoon'],b('plant','ai_water_plant','ed_check_watch'),b('window','ai_draw_sketch','ed_book_turn',4.8),b('desk','ai_paper_fold','ed_chart_write')],
  ['읽던 장면 그려 보기',['afternoon','evening'],b('books','ai_book_turn','ed_book_turn'),b('desk','ai_draw_sketch','ed_seated_rest',4.6),b('desk','ai_float_object','ed_pick_up_pen')],
  ['차를 마시고 작은 그림',['morning','lunch'],b('tea','ai_drink','ed_make_tea'),b('tea','ai_draw_sketch','ed_check_watch',4.7),b('books','ai_tidy_books','ed_book_turn')],
  ['조명을 옮겨 그림 확인',['evening'],b('desk',null,'ed_adjust_lamp'),b('desk','ai_draw_sketch','ed_chart_write',5),b('tea','ai_cake_bite','ed_tray_carry')]
 ],
 ai_hug_pillow:[
  ['베개를 안고 아침 깨기',['dawn','morning'],b('bed','ai_hug_pillow','ed_tidy_bed',4.5),b('middle','ai_stretch','ed_coat_adjust'),b('tea','ai_drink','ed_make_tea')],
  ['잠들기 전 베개 고르기',['bedtime','night'],b('bed','ai_hug_pillow','ed_adjust_lamp',4.7),b('bed','ai_hug_pillow','ed_book_turn',4.1),b('bed',null,'ed_seated_rest',4)],
  ['읽던 책 대신 베개 끌어안기',['afternoon','evening'],b('bed','ai_book_turn','ed_book_turn'),b('bed','ai_hug_pillow','ed_seated_rest',5),b('middle','ai_brush_hair','ed_check_watch')],
  ['머리를 빗고 베개에 기대기',['evening','bedtime'],b('middle','ai_brush_hair','ed_coat_adjust'),b('bed','ai_hug_pillow','ed_tidy_bed',4.6),b('bed',null,'ed_adjust_lamp')]
 ],
 ai_tidy_books:[
  ['바닥의 책을 모아 정리',['morning','rounds'],b('books','ai_tidy_books','ed_coat_adjust',4.6),b('books','ai_book_turn','ed_check_watch'),b('desk','ai_paper_fold','ed_chart_write')],
  ['책을 골라 쌓아 놓기',['afternoon'],b('books','ai_book_turn','ed_book_turn'),b('books','ai_tidy_books','ed_pick_up_pen',4.5),b('tea','ai_drink','ed_make_tea')],
  ['그림을 넣고 책 정리',['afternoon','evening'],b('desk','ai_draw_sketch','ed_chart_write'),b('books','ai_tidy_books','ed_book_turn',4.7),b('window','ai_stretch','ed_seated_rest')],
  ['하루의 책을 돌려놓기',['evening','bedtime'],b('books','ai_tidy_books','ed_check_watch',4.8),b('bed','ai_hug_pillow','ed_tidy_bed'),b('bed',null,'ed_adjust_lamp')]
 ],
 ai_roll_ball:[
  ['바닥에서 공 굴려 보기',['morning','afternoon'],b('middle','ai_roll_ball','ed_seated_rest',4.8),b('middle','ai_stretch','ed_check_watch'),b('desk','ai_draw_sketch','ed_chart_write')],
  ['공을 멈춘 뒤 종이 띄우기',['afternoon'],b('middle','ai_roll_ball','ed_book_turn',4.5),b('middle','ai_float_object','ed_pick_up_pen',4.5),b('desk','ai_paper_fold','ed_chart_write')],
  ['책을 치우고 공놀이',['morning','evening'],b('books','ai_tidy_books','ed_book_turn'),b('middle','ai_roll_ball','ed_seated_rest',5),b('tea','ai_drink','ed_make_tea')],
  ['간식을 기다리는 공놀이',['lunch','afternoon'],b('middle','ai_roll_ball','ed_tray_carry',4.6),b('tea','ai_cake_bite','ed_make_tea'),b('books','ai_book_turn','ed_check_watch')]
 ],
 ed_check_watch:[
  ['회진 전에 시간 확인',['morning','rounds'],b('middle','ai_stretch','ed_check_watch',4.2),b('desk','ai_book_turn','ed_chart_write'),b('middle','ai_brush_hair','ed_coat_adjust')],
  ['찻물을 기다리며 시간 보기',['lunch','afternoon'],b('tea','ai_draw_sketch','ed_check_watch',4),b('tea','ai_drink','ed_make_tea'),b('desk','ai_paper_fold','ed_chart_write')],
  ['밤의 짧은 시간 확인',['night','dawn'],b('bed',null,'ed_check_watch',4.1),b('bed',null,'ed_adjust_lamp'),b('bed',null,'ed_seated_rest',5)],
  ['독서 사이에 시계 확인',['evening','bedtime'],b('books','ai_book_turn','ed_book_turn'),b('books','ai_tidy_books','ed_check_watch',4.3),b('bed','ai_hug_pillow','ed_tidy_bed')]
 ],
 ed_pick_up_pen:[
  ['기록하다 떨어진 펜 줍기',['rounds','afternoon'],b('desk','ai_paper_fold','ed_chart_write'),b('desk','ai_book_turn','ed_pick_up_pen',4.7),b('desk','ai_draw_sketch','ed_chart_write')],
  ['책 아래 굴러간 펜 찾기',['morning','afternoon'],b('books','ai_tidy_books','ed_book_turn'),b('books','ai_book_turn','ed_pick_up_pen',4.6),b('middle','ai_stretch','ed_coat_adjust')],
  ['그림 도구를 거두기',['afternoon','evening'],b('desk','ai_draw_sketch','ed_seated_rest'),b('desk','ai_paper_fold','ed_pick_up_pen',4.8),b('tea','ai_drink','ed_make_tea')],
  ['회진 도구를 챙기기',['morning','rounds'],b('wash','ai_book_turn','ed_wash_hands'),b('desk','ai_tidy_books','ed_pick_up_pen',4.5),b('middle','ai_stretch','ed_polish_stethoscope')]
 ],
 ed_polish_stethoscope:[
  ['회진 전에 청진기 닦기',['morning','rounds'],b('wash',null,'ed_wash_hands'),b('middle','ai_book_turn','ed_polish_stethoscope',4.7),b('desk','ai_paper_fold','ed_chart_write')],
  ['청진기를 점검하고 시간 보기',['rounds','afternoon'],b('middle','ai_stretch','ed_polish_stethoscope',4.6),b('middle','ai_brush_hair','ed_check_watch'),b('tea','ai_drink','ed_make_tea')],
  ['트레이를 정리하며 닦기',['lunch','afternoon'],b('tea','ai_cake_bite','ed_tray_carry'),b('desk','ai_draw_sketch','ed_polish_stethoscope',4.8),b('desk','ai_paper_fold','ed_pick_up_pen')],
  ['저녁 도구 손질',['evening'],b('desk','ai_tidy_books','ed_chart_write'),b('middle','ai_book_turn','ed_polish_stethoscope',4.5),b('wash','ai_stretch','ed_wash_hands')]
 ],
 ed_adjust_lamp:[
  ['독서등을 책 쪽으로',['afternoon','evening'],b('books','ai_book_turn','ed_adjust_lamp',4.4),b('books','ai_book_turn','ed_book_turn'),b('tea','ai_drink','ed_make_tea')],
  ['잠든 곁의 조명 낮추기',['bedtime','night'],b('bed',null,'ed_adjust_lamp',4.6),b('bed',null,'ed_book_turn',4.4),b('bed',null,'ed_seated_rest',5)],
  ['그림이 잘 보이게 조명 맞추기',['morning','afternoon'],b('desk','ai_draw_sketch','ed_adjust_lamp',4.5),b('desk','ai_draw_sketch','ed_chart_write'),b('desk','ai_paper_fold','ed_check_watch')],
  ['새벽 기록을 위한 불빛',['dawn'],b('desk',null,'ed_adjust_lamp',4.4),b('desk',null,'ed_chart_write',4.6),b('bed','ai_hug_pillow','ed_check_watch')]
 ]
});
const existing=new Set(data.stories.map(s=>s.id));
for(const [type,variants] of Object.entries(specs))variants.forEach((v,index)=>{
 const id='daily_'+type+'_'+(index+1);if(existing.has(id))return;
 const [label,routines,...steps]=v,who=type.startsWith('ai_')?'ai':'eddie';
 data.stories.push({id,label,family:'daily_'+type,routines,trigger:[who,...(/book/.test(type)?['books']:/tea|drink|cake|tray/.test(type)?['tea']:/bed|rest/.test(type)?['bed']:/plant/.test(type)?['plant']:['desk'])],weight:1.3,
  steps:steps.map(row=>{const step=beat(...row);if(routines.includes('night')&&row[0]==='bed'&&!row[1]){step.ai.pose='sleep';step.ai.gaze='rest';}return step;})});existing.add(id);
});
const paired={
 share_book:[['같은 페이지를 나란히',['morning','afternoon'],'books','ai_book_turn','ed_book_turn'],['잠들기 전 한 장 더',['bedtime'],'bed','ai_book_turn','ed_seated_rest'],['차 곁에서 책 함께 보기',['afternoon','evening'],'tea','ai_drink','ed_make_tea'],['기록과 책을 비교하기',['rounds','afternoon'],'desk','ai_paper_fold','ed_chart_write']],
 serve_tea:[['따른 차를 건네기',['morning','lunch'],'tea','ai_drink','ed_make_tea'],['침대 곁에 차 놓기',['rounds','bedtime'],'bed','ai_book_turn','ed_tray_carry'],['독서 중인 아이에게 차',['afternoon'],'books','ai_book_turn','ed_make_tea'],['저녁 일을 마치고 차',['evening'],'middle','ai_stretch','ed_wash_hands']],
 shared_cake:[['접시를 가운데 놓기',['morning','lunch'],'tea','ai_cake_bite','ed_tray_carry'],['독서 뒤 함께 간식',['afternoon'],'books','ai_book_turn','ed_book_turn'],['차와 함께 케이크 나누기',['afternoon','evening'],'tea','ai_drink','ed_make_tea'],['종이를 접고 간식 먹기',['evening'],'desk','ai_paper_fold','ed_seated_rest']],
 paper_pass:[['접은 종이를 건네기',['morning','afternoon'],'desk','ai_paper_fold','ed_chart_write'],['책갈피를 넘겨받기',['afternoon','evening'],'books','ai_book_turn','ed_book_turn'],['창가에서 종이 받기',['morning','afternoon'],'window','ai_float_object','ed_coat_adjust'],['회진 메모를 함께 펼치기',['rounds'],'desk','ai_paper_fold','ed_chart_write']]
};
Object.assign(paired,{
 forehead_rest:[['이마를 잠깐 맞대기',['morning','evening'],'middle','ai_stretch','ed_coat_adjust'],['베개를 놓고 가까이',['bedtime'],'bed','ai_hug_pillow','ed_seated_rest'],['책을 덮고 이마 기대기',['afternoon','evening'],'books','ai_book_turn','ed_book_turn'],['새벽의 짧은 기댐',['dawn','night'],'bed','ai_hug_pillow','ed_check_watch']],
 back_to_back:[['등을 맞대고 쉬기',['afternoon','evening'],'middle','ai_stretch','ed_seated_rest'],['정리 후 나란히 기대기',['morning','afternoon'],'books','ai_tidy_books','ed_book_turn'],['창가에서 등 맞대기',['evening'],'window','ai_draw_sketch','ed_coat_adjust'],['잠들기 전 등 기대기',['bedtime'],'bed','ai_hug_pillow','ed_adjust_lamp']],
 help_up:[['일어나는 손을 잡아 주기',['morning','rounds'],'bed','ai_hug_pillow','ed_check_watch'],['그림을 내려놓고 일어서기',['afternoon'],'desk','ai_draw_sketch','ed_chart_write'],['책을 읽다 함께 일어서기',['afternoon','evening'],'books','ai_book_turn','ed_book_turn'],['공놀이 뒤 일어나기',['morning','afternoon'],'middle','ai_roll_ball','ed_seated_rest']],
 cup_clink:[['아침 찻잔을 가볍게 맞대기',['morning'],'tea','ai_drink','ed_make_tea'],['간식 옆의 작은 건배',['lunch','afternoon'],'tea','ai_cake_bite','ed_tray_carry'],['그림을 마친 뒤 찻잔 들기',['afternoon','evening'],'desk','ai_draw_sketch','ed_make_tea'],['책 곁에서 잔을 맞대기',['evening'],'books','ai_book_turn','ed_book_turn']]
});
for(const [type,variants] of Object.entries(paired))variants.forEach((v,index)=>{
 const id='daily_pair_'+type+'_'+(index+1);if(existing.has(id))return;
 const [label,routines,at,am,em]=v,prep=beat(at,am,em),p=locations[at];
 const newer=['forehead_rest','back_to_back','help_up','cup_clink'].includes(type),gap=type==='forehead_rest'?80:type==='back_to_back'?75:130,center=(p[0]+p[2])/2;
 const ax=newer?center-gap/2:Math.min(p[0],p[2]),ex=newer?center+gap/2:Math.max(p[0],p[2]);
 const contact=phase=>({type,phase,lead:'eddie',strength:1,variant:index%4});
 const target=['share_book','paper_pass'].includes(type)?'book':['serve_tea','cup_clink'].includes(type)?'cup':type==='shared_cake'?'food':['forehead_rest','back_to_back'].includes(type)?'partner':'hands';
 const steps=[prep,...['reach','touch','hold','release'].map((phase,i)=>({duration:i===2?3.2:1.8,
  ai:{x:ax,y:400,pose:!newer||type==='help_up'&&i<2?'sit':'idle',gaze:newer&&i===2&&['forehead_rest','back_to_back'].includes(type)?{target:'partner',direction:'closed'}:target},
  eddie:{x:newer?ex:Math.min(710,Math.max(ax+130,ex)),y:400,pose:newer?'idle':'sit',gaze:newer&&i===2&&['forehead_rest','back_to_back'].includes(type)?{target:'partner',direction:'closed'}:target},effects:[],contact:contact(phase)})),beat(at,am,em,3.1)];
 data.stories.push({id,label,family:'daily_pair_'+type,routines,trigger:['ai','eddie',type==='share_book'?'books':type==='paper_pass'?'desk':newer&&type!=='cup_clink'?'bed':'tea'],weight:1.4,steps});existing.add(id);
});
// The new in-betweens cover short transitions. Keep the held pose calm, but do
// not leave a two-image reach or release frozen for the old three-second beat.
const eightFramePairs=new Set(['hug','side_hug','back_hug','shoulder_lean','hand_hold','pinky','two_hand_hold','hand_warm','head_pat','hair_tuck','hair_brush','cheek_touch','share_book','serve_tea','shared_cake','paper_pass','blanket_tuck','pillow_adjust','dance_pair','stretch_together']);
for(const scene of data.stories)for(const step of scene.steps)if(eightFramePairs.has(step.contact?.type)){
 const limit={reach:1.15,touch:1.15,release:1}[step.contact.phase];if(limit)step.duration=Math.min(step.duration,limit);
}
data.dailyRevision=2;data.actorMotionTypes={ai:aiTypes,eddie:edTypes};data.actorMotionFrameCounts=Object.fromEntries([...aiTypes,...edTypes].map(type=>[type,aiTypes.indexOf(type)>=8||edTypes.indexOf(type)>=8?4:8]));
data.actorMotionProps=props;data.legacyIllustratedBeats=upgradedBeats;data.legacyPairUpgrades=Object.keys(legacyPairs).length;
})();
