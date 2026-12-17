/* Keep reviewed pairs alongside the restored individual drawings. */
(function(){
'use strict';
const data=window.CityWardStories;if(!data?.nativeMotionRevision)return;
const medical=new Set(['blood_draw','bandage','forehead_check','stethoscope','wrist','face_wipe']);
const lively=new Set(['high_five','dance_pair','stretch_together','balance_support','cup_clink']);
const quiet=new Set(['forehead_rest','shoulder_lean','back_to_back','listen_together','secret_whisper','hand_warm','support']);
const themes={books:new Set(['share_book','paper_pass']),tea:new Set(['serve_tea','shared_cake','cup_clink']),radio:new Set(['dance_pair','listen_together']),plant:quiet,bed:quiet};
const scenes=data.stories.filter(scene=>/^native_pair_/.test(scene.id)).map(scene=>{
 const type=scene.steps.find(step=>step.contact)?.contact?.type;
 const trigger=['window','clock'];
 for(const [name,types]of Object.entries(themes))if(types.has(type))trigger.push(name);
 if(medical.has(type))trigger.push('medical','desk');
 const routines=scene.routines.slice();
 if(!medical.has(type)&&!lively.has(type)&&routines.includes('night'))routines.push('dawn');
 const steps=scene.steps.map(step=>{
  if(step.contact)return step;
  // Neutral complete-pair artwork is used between contacts. Remove prose and
  // separate-actor motions that would describe objects absent from that frame.
  const clean=actor=>{const result={...actor,pose:'idle'};delete result.motion;delete result.gesture;return result;};
  const result={...step,ai:clean(step.ai),eddie:clean(step.eddie),effects:[]};delete result.bubble;delete result.bubbles;return result;
 });
 return {...scene,trigger,routines,steps};
});
const types=new Set(scenes.flatMap(scene=>scene.steps.map(step=>step.contact?.type).filter(Boolean)));
if(scenes.length!==160||types.size!==40)throw new Error('The reviewed ward needs every paired action and its four contexts.');
const solos=data.stories.filter(s=>!s.steps.some(step=>step.contact)).map(s=>{
 const actor=/^(daily|native_solo)_ai_/.test(s.id)?'ai':'eddie';
 const other=actor==='ai'?'eddie':'ai';
 const steps=s.steps.map(beat=>({...beat,[other]:{}}));
 return {...s,soloActor:actor,steps,trigger:[actor,...s.trigger.filter(t=>t!=='ai'&&t!=='eddie')]};
});
data.stories=[...solos,...scenes];
data.reviewedPairOnly=false;data.reviewedStoryCount=scenes.length;
})();
