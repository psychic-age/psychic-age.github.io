/* The supplied ward sheets contain complete individual actors, not contact pairs.
   Keep only scenes whose visible actions are present in that source collection.
   Load after companion-ward-daily-scenes.js and before companion-ward-world.js. */
(function(){
'use strict';
const data=window.CityWardStories;
if(!data||!Array.isArray(data.stories)||data.originalSourceRevision)return;
const aiTypes=['ai_book_turn','ai_drink','ai_cake_bite','ai_paper_fold','ai_brush_hair','ai_stretch','ai_water_plant','ai_float_object','ai_draw_sketch','ai_hug_pillow','ai_tidy_books','ai_roll_ball'];
const edTypes=['ed_chart_write','ed_book_turn','ed_make_tea','ed_coat_adjust','ed_tray_carry','ed_tidy_bed','ed_wash_hands','ed_seated_rest','ed_check_watch','ed_pick_up_pen','ed_polish_stethoscope','ed_adjust_lamp'];
const supported=new Set([...aiTypes,...edTypes]),basePoses=new Set(['idle','blink','walk','sit','seated','sleep']);
const motionType=actor=>typeof actor?.motion==='string'?actor.motion:actor?.motion?.type;
function drawnActor(actor){
 if(!actor)return true;
 const type=motionType(actor);
 return type?supported.has(type):basePoses.has(actor.pose||'idle');
}
const sourceStories=data.stories.filter(scene=>/^daily_(?:ai|ed)_/.test(scene.id||'')&&
 Array.isArray(scene.steps)&&scene.steps.length&&scene.steps.every(step=>!step.contact&&drawnActor(step.ai)&&drawnActor(step.eddie)));
if(!sourceStories.length)return;
data.stories=sourceStories.map(scene=>{
 const trigger=new Set(scene.trigger||[]);
 if(scene.steps.some(step=>step.ai?.x===235&&step.eddie?.x===400))trigger.add('window');
 if(scene.steps.some(step=>motionType(step.eddie)==='ed_check_watch'))trigger.add('clock');
 return {...scene,trigger:[...trigger],steps:scene.steps.map(step=>({...step,ai:{...step.ai},eddie:{...step.eddie},effects:[]}))};
});
data.originalSourceRevision=1;
data.originalSourceStats={stories:data.stories.length,actorMotionTypes:supported.size,contactScenes:0};
data.actorMotionTypes={ai:aiTypes,eddie:edTypes};
data.actorMotionFrameCounts=Object.fromEntries([...supported].map(type=>[type,4]));
data.legacyIllustratedBeats=0;
data.legacyPairUpgrades=0;
})();
