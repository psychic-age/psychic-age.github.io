/* Authored prose expansion. Pure presentation: never advances time, rolls RNG or applies choices. */
(function(){
'use strict';
const revision=1;
const text=(v,s,c)=>typeof v==='function'?String(v(s,c)||''):String(v||'');
function source(s,id){
 if(s.scenario==='one')return window.CityLifeAi?.legacyOverrides?.[id]||(window.CityLifeAi?.episodes||[]).find(e=>e.id===id);
 if(s.scenario==='omega')return [...(window.CityLifeOmega?.chapters||[]),...(window.CityLifeOmega?.encounters||[])].find(e=>e.id===id);
 return (window.CityLifeData?.events||[]).find(e=>e.id===id);
}
function detail(s,id){
 const data=s.scenario==='one'?window.CityLifeAiDetail:s.scenario==='omega'?window.CityLifeOmegaDetail:window.CityLifeOrdinaryDetail;
 return data?.scenes?.[id]||(!['one','omega'].includes(s.scenario)?window.CityLifeHistoryDetail?.scenes?.[id]:null)||null;
}
function enrich(s,event,context={},baseBody=''){
 if(!s||!event||event.narrativeRev===revision)return event;
 if(event.id==='career_board'&&window.CityLifeCareerDetail)return window.CityLifeCareerDetail.enrich(s,event);
 const authored=detail(s,event.id);if(!authored)return event;
 const original=source(s,event.id),extra=text(authored.body,s,context);
 if(extra){
  const body=String(event.body||'');
  const anchor=baseBody||(typeof original?.body==='string'?original.body:'');
  event.body=anchor&&body.includes(anchor)?body.replace(anchor,anchor+'\n\n'+extra):[body,extra].filter(Boolean).join('\n\n');
 }
 event.options=(event.options||[]).map((option,index)=>{
  let at=Number.isInteger(option._narrativeChoice)?option._narrativeChoice:Number.isInteger(option._ordinaryChoice)?option._ordinaryChoice:-1;
  if(at<0&&original?.options){
   at=original.options.findIndex(o=>option.id&&o.id===option.id);
   if(at<0)at=original.options.findIndex(o=>typeof o.text==='string'&&o.text===option.text);
  }
  if(at<0)at=index;
  const addition=authored.options?.[at];
  if(!addition)return {...option,_narrativeChoice:at};
  return {...option,_narrativeChoice:at,outcome:[text(addition.lead,s,context),option.outcome,text(addition.tail,s,context)].filter(Boolean).join('\n\n')};
 });
 event.narrativeRev=revision;return event;
}
function refresh(s){
 if(!s)return s;
 if(s.last&&!s.last.eventId){
  const record=s.journal?.at(-1);
  if(record?.eventId&&record.title===s.last.title&&record.choice===s.last.choice&&(record.body===s.last.body||record.outcome===s.last.body))s.last.eventId=record.eventId;
 }
 const lastScene=s.scenario==='one'&&s.last?.eventId?window.CityLifeAi?.legacyOverrides?.[s.last.eventId]?.scene:null;
 if(lastScene)s.last.scene=lastScene;
 if(!s.pending)return s;
 const current=s.pending;
 current.body=String(current.body||'').split(/\n{2,}/).filter(p=>!/^앞서 .+ 쪽을 택했던 일은 아직 기억에 남아 있다\.$/.test(p.trim())&&!/^지난번 .+ 쪽을 택했던 일이 이번 판단에도 남아 있다\.$/.test(p.trim())).join('\n\n');
 const correctedScene=s.scenario==='one'?window.CityLifeAi?.legacyOverrides?.[current.id]?.scene:null;
 if(correctedScene)current.scene=correctedScene;
 enrich(s,current,{visit:s.story?.visits?.[current.id]?.count||1,restored:true});
 if(s.last?.title===current.title&&!s.last.choice){s.last.body=current.body;s.last.scene=current.scene;}
 return s;
}
window.CityLifeNarrative={revision,enrich,refresh};
})();
