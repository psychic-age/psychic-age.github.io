/* Keep Omega's existing actions and dialogue, with the authored pair sides. */
(function(){
'use strict';
const data=window.CityOmegaScenes;
if(!data||!Array.isArray(data.scenes)||data.nativePairRevision)return;
const pairs=new Set(data.pairTypes);
function sides(omega,ai,right){
 if(!Array.isArray(omega)||!Array.isArray(ai))return {omega,ai};
 const left=Math.min(omega[0],ai[0]),high=Math.max(omega[0],ai[0]);
 return {omega:[right?left:high,omega[1]],ai:[right?high:left,ai[1]]};
}
data.scenes=data.scenes.map(scene=>({...scene,steps:scene.steps.map(beat=>{
 if(!pairs.has(beat.type))return beat;
 const right=beat.type==='chase_reverse',out={...beat,...sides(beat.omega,beat.ai,right)};
 if(beat.path)out.path=beat.path.map(point=>({...point,...sides(point.omega,point.ai,right)}));
 return out;
})}));
data.nativePairRevision=1;
})();
