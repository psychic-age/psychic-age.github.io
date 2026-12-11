/* Source-backed ward choreography. Every contact type and solo action names
   complete drawings; native availability is checked by the world at action time. */
(function(){
'use strict';
const data=window.CityWardStories;
if(!data||!Array.isArray(data.stories)||data.nativeMotionRevision)return;
const originalStories=data.stories;
const aiTypes=['ai_book_turn','ai_drink','ai_cake_bite','ai_paper_fold','ai_brush_hair','ai_stretch','ai_water_plant','ai_float_object','ai_draw_sketch','ai_hug_pillow','ai_tidy_books','ai_roll_ball'];
const edTypes=['ed_chart_write','ed_book_turn','ed_make_tea','ed_coat_adjust','ed_tray_carry','ed_wash_hands','ed_seated_rest','ed_check_watch','ed_pick_up_pen','ed_polish_stethoscope','ed_adjust_lamp'];
const newAi=['ai_wave','ai_head_tilt','ai_yawn','ai_sleeve_fidget','ai_listen','ai_look_window','ai_shoe_tap','ai_telekinesis'];
const newEd=['ed_wave','ed_nod','ed_rub_eyes','ed_think','ed_adjust_cuffs','ed_clipboard_read','ed_pen_tap','ed_listen'];
const pairTypes=['hug','side_hug','hand_hold','pinky','back_hug','shoulder_lean','two_hand_hold','hand_warm','thumb_rub','palm_trace','high_five','arm_link','head_pat','hair_tuck','hair_brush','cheek_touch','coat_tug','sleeve_tug','button_fix','shoulder_pat','blood_draw','bandage','forehead_check','stethoscope','wrist','support','face_wipe','help_up','dance_pair','stretch_together','balance_support','forehead_rest','share_book','serve_tea','shared_cake','paper_pass','back_to_back','cup_clink','listen_together','secret_whisper'];
const supported=new Set([...aiTypes,...edTypes,...newAi,...newEd]),pairs=new Set(pairTypes),basePoses=new Set(['idle','blink','walk','sit','seated','sleep']);
const clinical=new Set(['blood_draw','bandage','forehead_check','stethoscope','wrist','face_wipe']);
const energetic=new Set(['high_five','dance_pair','stretch_together','balance_support','cup_clink']);
const daytime=['morning','rounds','lunch','afternoon','evening'],quiet=['dawn','lunch','evening','bedtime','night'];
const places={middle:[470,400,330,400],window:[365,395,230,395],books:[660,400,515,400],tea:[570,400,425,400],desk:[590,400,445,400],bed:[260,380,380,400]};
const motionType=actor=>typeof actor?.motion==='string'?actor.motion:actor?.motion?.type;
const cloneActor=actor=>({...actor,...(actor?.motion&&typeof actor.motion==='object'?{motion:{...actor.motion}}:{})});
const poseFor=type=>type==='ed_seated_rest'||type==='ai_draw_sketch'||type==='ai_roll_ball'?'sit':'idle';
function cleanActor(raw,who,scene){
 const actor=cloneActor(raw||{});let type=motionType(actor);
 if(type==='ed_tidy_bed'){
  type=(scene.routines||[]).some(t=>t==='bedtime'||t==='night')?'ed_adjust_lamp':scene.id.includes('chart')?'ed_chart_write':'ed_coat_adjust';
  actor.motion=type;actor.pose=poseFor(type);
 }
 if(type&&!supported.has(type)){delete actor.motion;type=null;}
 if(!type&&!basePoses.has(actor.pose||'idle')){
  const replacement=who==='ai'?{read:'ai_book_turn',drink:'ai_drink',cake:'ai_cake_bite',paper:'ai_paper_fold',float:'ai_float_object',stretch:'ai_stretch'}[actor.pose]:{read:'ed_book_turn',write:'ed_chart_write',carry:'ed_tray_carry',adjust:'ed_coat_adjust'}[actor.pose];
  if(replacement){actor.motion=replacement;actor.pose=poseFor(replacement);}else actor.pose='idle';
 }
 delete actor.gesture;delete actor.lift;return actor;
}
function cleanStep(step,scene){return {...step,ai:cleanActor(step.ai,'ai',scene),eddie:cleanActor(step.eddie,'eddie',scene),effects:[]};}
function soloBeat(place,ai,ed,duration=2.8){const p=places[place]||places.middle;return {duration,ai:{x:p[0],y:p[1],pose:ai?poseFor(ai):'idle',...(ai?{motion:ai}:{})},eddie:{x:p[2],y:p[3],pose:ed?poseFor(ed):'idle',...(ed?{motion:ed}:{})},effects:[]};}
function addTriggers(scene){
 const trigger=new Set(scene.trigger||[]);
 if(scene.steps.some(step=>step.ai?.x===235||step.ai?.x===365&&step.eddie?.x===230))trigger.add('window');
 if(scene.steps.some(step=>motionType(step.eddie)==='ed_check_watch'))trigger.add('clock');
 return {...scene,trigger:[...trigger]};
}
const catalogue=[];
for(const original of originalStories){
 if(!/^daily_(?:ai|ed)_/.test(original.id)||original.id.startsWith('daily_ed_tidy_bed_')||original.steps.some(b=>b.contact))continue;
 const scene={...original,steps:original.steps.map(step=>cleanStep(step,original))};
 if(scene.id==='daily_ed_chart_write_3')scene.label='기지개를 켠 뒤의 기록';
 if(scene.id==='daily_ed_coat_adjust_4')scene.label='책을 내려놓고 옷깃 펴기';
 catalogue.push(addTriggers(scene));
}
const baselineCount=catalogue.length;
const soloSpecs={
 ai_wave:['손 흔들기',daytime,'ed_wave','ai_book_turn'],ai_head_tilt:['고개 기울이기',daytime,'ed_listen','ai_paper_fold'],
 ai_yawn:['하품하기',['dawn','morning','bedtime','night'],'ed_seated_rest','ai_hug_pillow'],ai_sleeve_fidget:['소매 만지작거리기',quiet,'ed_book_turn','ai_brush_hair'],
 ai_listen:['에디의 말 듣기',[...daytime,'bedtime'],'ed_nod','ai_drink'],ai_look_window:['창밖 바라보기',['dawn','morning','afternoon','evening'],'ed_book_turn','ai_stretch'],
 ai_shoe_tap:['발끝 까딱이기',['morning','lunch','afternoon','evening'],'ed_check_watch','ai_roll_ball'],ai_telekinesis:['작은 물건 띄우기',['morning','afternoon','evening'],'ed_listen','ai_paper_fold'],
 ed_wave:['짧게 손 흔들기',daytime,'ai_wave','ed_coat_adjust'],ed_nod:['고개 끄덕이기',[...daytime,'bedtime'],'ai_listen','ed_book_turn'],
 ed_rub_eyes:['눈가 문지르기',['dawn','evening','bedtime','night'],'ai_hug_pillow','ed_seated_rest'],ed_think:['잠시 생각하기',['rounds','afternoon','evening'],'ai_head_tilt','ed_chart_write'],
 ed_adjust_cuffs:['소맷단 고치기',['morning','rounds','evening'],'ai_brush_hair','ed_check_watch'],ed_clipboard_read:['차트 읽기',['morning','rounds','afternoon'],'ai_listen','ed_chart_write'],
 ed_pen_tap:['펜 끝으로 가리키기',['rounds','afternoon','evening'],'ai_draw_sketch','ed_chart_write'],ed_listen:['아이의 말 듣기',[...quiet,'afternoon'],'ai_head_tilt','ed_book_turn']
};
const contexts=['middle','window','books','tea'];
for(const [type,[label,times,partner,after]] of Object.entries(soloSpecs))for(let i=0;i<4;i++){
 const ai=type.startsWith('ai_'),place=type==='ai_look_window'?'window':type==='ed_clipboard_read'||type==='ed_pen_tap'?'desk':times.includes('night')&&i===3?'bed':contexts[i];
 const routines=i===3&&times.includes('night')?['night']:times.filter((_,n)=>n%2===i%2);
 const hours=routines.length?routines:times;
 const prep=soloBeat(place,ai?'ai_book_turn':partner,ai?partner:'ed_coat_adjust',1.8);
 const action=soloBeat(place,ai?type:partner,ai?partner:type,3.2+i*.2);
 const recovery=soloBeat(place,ai?after:partner,ai?partner:after,2.5);
 // The authored solo drawings face Ai rightward and Edwin leftward. Keep their
 // partners on those sides without changing paired artwork's captured layout.
 for(const beat of [prep,action,recovery]){
  const left=Math.min(beat.ai.x,beat.eddie.x),right=Math.max(beat.ai.x,beat.eddie.x);
  beat.ai.x=left;beat.eddie.x=right;
  if(type==='ai_look_window'){
   Object.assign(beat.ai,{x:160,y:395,gaze:'window'});Object.assign(beat.eddie,{x:335,y:400});
  }
 }
 if(hours.length===1&&hours[0]==='night'&&!ai){for(const beat of [prep,action,recovery]){delete beat.ai.motion;beat.ai.pose='sleep';beat.ai.gaze='rest';}}
 catalogue.push(addTriggers({id:'native_solo_'+type+'_'+(i+1),label:['잠깐 ','창가에서 ','책을 덮고 ','쉬는 사이 '][i]+label,family:'native_solo_'+type,routines:hours,
  trigger:[ai?'ai':'eddie',place==='books'?'books':place==='tea'?'tea':place==='bed'?'bed':place==='window'?'window':'desk'],weight:1.15,cooldown:130,
  steps:[prep,action,recovery]}));
}
function contactRun(type,beats,scene){
 const first=beats[0],a=first.ai||{},ed=first.eddie||{},center=Math.max(230,Math.min(570,((a.x||400)+(ed.x||400))/2));
 const point={ai:{x:center+70,y:400,pose:'idle'},eddie:{x:center-70,y:400,pose:'idle'}};
 const medical=type==='blood_draw',phases=medical?[['prepare',.45],['support',.55],['clean',.5],['draw',2.2],['press',.55],['release',.9]]:[['reach',type==='help_up'?1:.55],['touch',.6],['hold',2.1],['release',clinical.has(type)?.9:1.05]];
 const line=beats.map(b=>b.bubble).find(b=>b?.text&&b.text.length<=34),lead=first.contact?.lead||'eddie';
 const steps=[{duration:.55,...point,ai:{...point.ai},eddie:{...point.eddie},effects:[]}];
 for(const [phase,duration] of phases)steps.push({duration,ai:{...point.ai},eddie:{...point.eddie},effects:[],contact:{type,phase,lead,strength:1,variant:first.contact?.variant||0},...(phase==='hold'&&line?{bubble:{...line}}:{})});
 // A visible release ends at independent, neutral poses before either actor walks.
 steps.push({duration:.65,ai:{...point.ai},eddie:{...point.eddie},effects:[],afterContact:true});
 return steps;
}
function normalizedPairScene(original){
 const types=[...new Set(original.steps.map(b=>b.contact?.type).filter(Boolean))];
 if(!types.length||types.some(type=>!pairs.has(type))||/blanket|pillow_adjust|pillow_trade|pillow_fluff/.test(original.id)||/담요|이불|침구/.test(original.label||''))return null;
 const scene={...original,id:'source_'+original.id,weight:types.some(type=>clinical.has(type))?.55:1,cooldown:Math.max(150,original.cooldown||180),steps:[]};
 scene.routines=(original.routines||daytime).filter(time=>!types.some(type=>energetic.has(type))||time!=='night'&&time!=='dawn');
 if(!scene.routines.length)return null;
 let i=0;
 while(i<original.steps.length){
  const beat=original.steps[i];
  if(!beat.contact){scene.steps.push(cleanStep(beat,scene));i++;continue;}
  const type=beat.contact.type,run=[];while(i<original.steps.length&&original.steps[i].contact?.type===type)run.push(original.steps[i++]);
  scene.steps.push(...contactRun(type,run,scene));
 }
 delete scene.followups;return addTriggers(scene);
}
let restoredCount=0;
for(const original of originalStories){const scene=normalizedPairScene(original);if(scene){catalogue.push(scene);restoredCount++;}}
const pairLabels={hug:'마주 안기',side_hug:'나란히 안기',hand_hold:'손잡기',pinky:'새끼손가락 걸기',back_hug:'뒤에서 안기',shoulder_lean:'어깨에 기대기',two_hand_hold:'두 손 맞잡기',hand_warm:'손을 감싸 쥐기',thumb_rub:'엄지로 손등 쓸기',palm_trace:'손바닥 살피기',high_five:'손바닥 마주치기',arm_link:'팔짱 끼기',head_pat:'머리 쓰다듬기',hair_tuck:'머리카락 정돈하기',hair_brush:'머리 빗어 주기',cheek_touch:'뺨에 손 대기',coat_tug:'옷자락 당기기',sleeve_tug:'소매 당기기',button_fix:'단추 고쳐 주기',shoulder_pat:'어깨 두드리기',blood_draw:'채혈',bandage:'붕대 살피기',forehead_check:'이마 짚기',stethoscope:'청진',wrist:'맥박 살피기',support:'잠깐 부축하기',face_wipe:'얼굴 닦아 주기',help_up:'일으켜 주기',dance_pair:'함께 발 맞추기',stretch_together:'함께 기지개 켜기',balance_support:'균형 잡아 주기',forehead_rest:'이마 맞대기',share_book:'책 함께 보기',serve_tea:'차 건네기',shared_cake:'케이크 나누기',paper_pass:'종이 건네기',back_to_back:'등 기대고 쉬기',cup_clink:'찻잔 맞대기',listen_together:'함께 귀 기울이기',secret_whisper:'가까이서 이야기하기'};
for(const type of pairTypes)for(let i=0;i<4;i++){
 const medical=clinical.has(type),lively=energetic.has(type),place=medical?'desk':['middle','window','books','tea'][i];
 const times=medical?[['rounds'],['morning','rounds'],['afternoon'],['evening']][i]:lively?[['morning','afternoon'],['afternoon'],['lunch','evening'],['afternoon','evening']][i]:[['morning','afternoon'],['evening'],['lunch','afternoon'],['bedtime','night']][i];
 const p=places[place],seed={ai:{x:p[0],y:400,pose:'idle'},eddie:{x:p[2],y:400,pose:'idle'},contact:{type,phase:'reach',lead:i%2?'ai':'eddie'}};
 const prep=i===0?soloBeat(place,null,null,.6):soloBeat(place,i===1?'ai_stretch':i===2?'ai_book_turn':'ai_drink',medical?'ed_chart_write':i===2?'ed_book_turn':'ed_coat_adjust',2.2);
 const steps=[prep,...contactRun(type,[seed],{})];
 steps.push(soloBeat(i===0?'middle':place,i===0?null:i===2?'ai_book_turn':'ai_drink',i===0?null:medical?'ed_chart_write':'ed_seated_rest',2.4));
 if(lively)for(const beat of steps)if(beat.contact?.phase==='hold')beat.duration=2.6;
 catalogue.push(addTriggers({id:'native_pair_'+type+'_'+(i+1),label:pairLabels[type],family:medical?'clinical_native_'+type:'native_pair_'+type,routines:times,
  trigger:['ai','eddie',medical?'medical':place==='books'?'books':place==='tea'?'tea':place==='window'?'window':'bed',...(type==='dance_pair'||type==='listen_together'?['radio']:[])],weight:medical?.6:1.1,cooldown:medical?240:160,steps}));
}
data.stories=catalogue;
data.originalSourceRevision=1;data.nativeMotionRevision=1;
data.nativePairTypes=pairTypes.slice();data.excludedMotionTypes=['ed_tidy_bed','blanket_tuck','pillow_adjust'];
data.originalSourceStats={stories:catalogue.length,baselineStories:baselineCount,newSoloStories:64,restoredContactStories:restoredCount,newContactStories:160,
 actorMotionTypes:supported.size,contactTypes:pairTypes.length,contactScenes:catalogue.filter(scene=>scene.steps.some(b=>b.contact)).length};
data.actorMotionTypes={ai:[...aiTypes,...newAi],eddie:[...edTypes,...newEd]};
data.actorMotionFrameCounts=Object.fromEntries([...supported].map(type=>[type,4]));
data.legacyIllustratedBeats=0;data.legacyPairUpgrades=restoredCount;
})();
