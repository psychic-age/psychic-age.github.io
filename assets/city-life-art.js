/* CITYNET character art. Editable, integer-grid SVG sprites matching the supplied references. */
(function(){
'use strict';
const W=240,H=126;
const paint=()=>{
 const a=[];
 const rect=(x,y,w,h,c)=>{if(w>0&&h>0)a.push('<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+Math.round(w)+'" height="'+Math.round(h)+'" fill="'+c+'"/>');};
 const path=(d,c)=>a.push('<path d="'+d+'" fill="'+c+'"/>');
 const group=(transform)=>a.push('<g transform="'+transform+'">');
 const end=()=>a.push('</g>');
 return {a,rect,path,group,end};
};
function svg(a,view='0 0 240 126',portrait=false){
 const box=view.split(' ').map(Number),width=box[2]*4,height=box[3]*4;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="'+view+'" shape-rendering="crispEdges">'+a.join('')+'</svg>');
}
function ward(p,scene){
 const {rect:r,path:q}=p;
 // The quiet grey-green ward, bed, city window and pulse monitor follow the user's Ai reference.
 r(0,0,W,H,'#c9cfcd');r(0,92,W,34,'#929e9b');
 r(8,8,86,76,'#8b9da5');r(12,13,78,66,'#d5e0e2');
 const buildings=[[14,60,7,19],[23,46,7,33],[32,59,7,20],[40,45,7,34],[49,58,7,21],[57,44,7,35],[66,57,7,22],[74,43,7,36],[83,56,7,23]];
 for(const b of buildings)r(...b,'#9caeb4');r(48,13,3,66,'#8b9da5');
 r(20,98,4,22,'#64777a');r(96,98,4,22,'#64777a');r(18,84,86,14,'#e9ece2');
 r(198,61,3,33,'#6e7b7d');r(183,32,33,31,'#414f56');r(186,36,27,23,'#839f99');
 q('M188 47h5l3-7 4 12 3-7h9v2h-8l-4 9-4-11-2 4h-6z','#e3e9da');
 if(scene==='awakening'){
  // Restrained floating bedside objects; no change to the fixed face or clothing.
  r(28,76,13,3,'#b0bab7');r(44,70,4,5,'#e9ece2');r(47,70,3,2,'#e9ece2');
 }else if(scene==='media'){
  r(167,80,4,33,'#7e8c8e');r(161,76,16,11,'#647378');r(166,79,6,5,'#aabbbb');
 }else if(scene==='memory'){
  r(28,79,18,5,'#d9cebd');r(32,77,11,2,'#efe5d0');
 }
}
function aiCharacter(p,s,portrait){
 const {rect:r,group:g,end}=p;
 const age=s.flags&&s.flags.immortal?20:Math.max(0,Number(s.age)||0);
 const scale=portrait?1:age<3?.57:age<6?.65:age<13?.78:age<18?.9:1;
 // A single integer-grid adult model is scaled uniformly for childhood. The reference silhouette is preserved.
 if(scale!==1)g('translate('+(128*(1-scale)).toFixed(2)+' '+(117*(1-scale)).toFixed(2)+') scale('+scale+')');
 const hair='#eee5ca',skin='#efd1b6',cloth='#f1f2ec';
 r(115,26,23,4,hair);r(111,28,28,6,hair);r(109,34,35,42,hair);
 r(114,41,25,27,skin);r(114,40,13,3,skin);r(135,37,4,4,skin);
 // Broad side fringe falls over the image-right eye, as in the attached sprite.
 r(127,34,8,19,hair);r(127,39,8,14,hair);
 r(117,47,4,5,'#51975b');r(123,59,8,3,'#a37b70');
 r(116,69,20,5,cloth);r(120,71,13,3,'#959d9f');
 r(104,79,4,24,hair);r(144,79,3,24,hair);
 r(108,75,36,28,cloth);r(119,100,17,18,cloth);
 r(109,79,34,4,'#a5abad');
 if(scale!==1)end();
}
function ai(s,scene){
 const p=paint(),portrait=scene==='portrait';ward(p,scene);aiCharacter(p,s,portrait);
 return svg(p.a,portrait?'100 23 51 99':'0 0 240 126',portrait);
}
function humanRoom(p,scene){
 const {rect:r,path:q}=p;
 if(scene==='casino'){
  r(0,0,W,H,'#30343d');r(0,0,W,9,'#45404c');r(0,85,W,41,'#615255');
  for(let x=11;x<231;x+=42){r(x,18,29,58,'#212e35');r(x+2,20,25,3,'#9c697c');r(x+3,25,23,26,'#607b76');for(let y=29;y<47;y+=7)r(x+6,y,16,2,'#b4ba98');r(x+3,56,23,11,'#505b64');r(x+7,59,5,5,'#aa8571');r(x+15,59,6,5,'#b8b9a0');}
  r(23,91,69,4,'#ac9076');r(24,95,68,7,'#293d36');r(27,102,5,17,'#34393a');r(83,102,5,17,'#34393a');
  q('M39 88h26v-3h9v3h7v7H39z','#81958a');r(53,88,13,4,'#5f5551');
 }else if(scene==='motel'){
  r(0,0,W,H,'#b3b6ae');r(0,91,W,35,'#8c8b7e');r(13,11,75,58,'#75898e');r(17,15,67,50,'#59676c');r(48,15,3,50,'#9faba7');
  r(0,0,12,88,'#9a9b8f');r(88,0,12,88,'#9a9b8f');r(23,91,69,12,'#dedbd0');r(24,87,21,5,'#e9e5d9');r(28,103,4,15,'#626b69');r(83,103,4,15,'#626b69');
  r(169,79,57,5,'#7a7769');r(173,84,4,33,'#626b69');r(218,84,4,33,'#626b69');r(179,48,34,25,'#48575b');r(182,51,28,19,'#879f99');r(195,73,3,6,'#48575b');r(184,76,25,3,'#48575b');for(let y=55;y<65;y+=4)r(186,y,18,1,'#dbe4d5');
 }else{
  r(0,0,W,H,'#c2cccb');r(0,90,W,36,'#869a9a');r(9,9,91,64,'#738b95');r(13,13,83,56,'#d2dee0');
  for(let x=17;x<94;x+=11){let h=17+(x*7)%22;r(x,69-h,8,h,'#95aeb4');}r(52,13,3,56,'#738b95');
  r(169,20,52,31,'#637a81');r(172,23,46,25,'#e1e6df');r(177,40,5,5,'#a6b5ac');r(186,34,5,11,'#96a99f');r(195,29,5,16,'#879b94');r(204,26,5,19,'#6d8e89');
  r(158,82,70,5,'#7b8984');r(165,87,4,29,'#556f72');r(221,87,4,29,'#556f72');r(174,55,29,21,'#475e64');r(177,58,23,14,'#91b0aa');r(187,76,3,6,'#475e64');r(171,80,33,2,'#c0ccc2');
 }
}
function julian(p,scene){
 const {rect:r,path:q}=p;
 const ill=scene==='motel',clinical=scene==='containment';
 r(105,119,40,3,'#596967');r(115,42,19,6,'#333b3d');r(112,46,25,8,'#333b3d');r(115,50,19,22,'#d7b79b');r(113,55,3,9,'#d7b79b');r(133,55,3,9,'#d7b79b');
 r(119,57,3,2,'#5c6460');r(129,57,3,2,'#5c6460');r(123,66,6,2,'#967c6b');r(121,72,8,5,'#d7b79b');
 if(ill){r(115,67,3,5,'#6e7067');r(118,70,15,3,'#6e7067');r(132,65,2,6,'#6e7067');}
 const jacket=clinical?'#b6c3b9':ill?'#858984':'#455964';
 r(111,76,26,30,jacket);r(107,79,5,26,jacket);r(137,79,5,26,jacket);r(107,105,5,4,'#d7b79b');r(137,105,5,4,'#d7b79b');
 if(clinical){r(118,76,14,3,'#dbe1d4');r(122,83,5,3,'#8a9d95');}
 else{r(121,76,8,23,'#e2e5d9');q('M121 76h-5l5 12 3-8 3 8 5-12h-5l-3 4z','#aab6b3');r(123,82,3,15,ill?'#89968b':'#79616a');}
 r(113,106,10,12,'#354b54');r(127,106,9,12,'#354b54');r(111,118,12,3,'#2c3a41');r(127,118,12,3,'#2c3a41');
}
function sewer(p,scene,s){
 const {rect:r,path:q}=p;
 const captive=['containment','lab','hospital'].includes(scene)||['change','captive'].includes(s.omega&&s.omega.phase);
 if(captive){
  r(0,0,W,H,'#7a8c8d');r(0,0,W,8,'#56696d');r(0,9,W,78,'#a8b6b2');r(0,87,W,39,'#6e8583');
  r(11,19,219,62,'#839d99');for(let x=14;x<227;x+=28){r(x,22,2,56,'#66817f');r(x+2,22,1,56,'#cad4c7');}
  r(10,78,220,4,'#4e696b');r(188,25,30,19,'#456469');r(191,28,24,13,'#c3d1bf');r(195,31,6,2,'#839c8a');r(195,35,17,2,'#839c8a');
  r(24,13,36,3,'#dae0cf');r(176,13,36,3,'#dae0cf');r(0,92,W,2,'#b0beb1');
  for(let x=0;x<240;x+=25)r(x,109,14,1,'#7f9690');
 }else{
  r(0,0,W,H,'#3d5759');r(0,0,W,12,'#233d42');r(0,12,W,4,'#718b83');r(0,16,W,70,'#607b73');
  for(let y=22;y<86;y+=14){r(0,y,W,1,'#48665f');for(let x=(y%28?8:20);x<240;x+=31)r(x,y,1,14,'#48665f');}
  q('M63 90V43h4V34h6V26h12V21h24v5h13v8h6v9h4v47z','#2c4747');
  q('M70 89V45h4V37h7V31h11v-3h12v4h10v7h7v8h3v42z','#183439');
  r(0,87,W,10,'#759184');r(0,97,W,29,'#344f51');r(0,99,W,2,'#98ada0');
  for(let x=5;x<240;x+=27){r(x,115,17,1,'#729287');r(x+8,119,7,1,'#597e76');}
  // Pipe silhouette and inspection ladder establish underground scale without obscuring the body.
  r(0,26,49,8,'#324e51');r(0,27,49,2,'#8ca29a');r(44,26,7,39,'#324e51');r(45,28,2,35,'#8ca29a');r(42,57,11,4,'#496b67');
  r(210,18,3,63,'#344f52');r(225,18,3,63,'#344f52');for(let y=23;y<78;y+=11)r(213,y,12,2,'#425f5c');
  if(scene==='outer'){r(3,6,31,12,'#b0bba7');r(6,9,25,5,'#d8dcc5');}
  if(s.flags&&s.flags.omegaLightRed){r(181,17,8,3,'#976b67');r(183,20,4,2,'#c6967a');}
 }
}
function manEater(p,s){
 const {rect:r,path:q,group:g,end}=p,f=s.flags||{};
 const unscaled=!(f.omegaScales||f.omegaSpines||f.omegaEscaped||f.omegaSewer)&&['change','captive'].includes(s.omega&&s.omega.phase);
 const dark=unscaled?'#555f5e':'#101a1d',plate=unscaled?'#697570':'#1b2a2e',rim=unscaled?'#849087':'#35494b',black='#081316',light='#4b6260';
 const spines=f.omegaSpines||f.omegaEscaped||f.omegaSewer||!s.omega||s.omega.phase==='sewer'||s.omega.phase==='escape';
 // Head-to-tail silhouette spans almost the entire scene. Its normal gait is quadrupedal.
 r(24,110,180,4,'#284445');r(33,114,152,2,'#345151');
 // Far hind leg and forearm.
 q('M128 72h25v14h-7v14h14v7h-27v-8h-4v-13h-7z',black);
 q('M83 65h15v19h-9v13h-7v10H62v-6h11v-9h5V77z',black);
 // Long counterbalancing tail turns upward behind the body.
 q('M141 66h19v6h13v5h15v2h12v-4h9v-5h7v-8h5V51h4V40h5v18h-3v12h-5v9h-7v8h-10v7h-15v1h-18v-4h-14v-6h-16z',dark);
 q('M153 73h8v5h13v5h16v3h12v-4h10v-6h7v-7h4v-7h2v10h-5v9h-7v7h-11v4h-17v-2h-13v-4h-14z',plate);
 if(spines){
  // Tail ridges taper into small teeth. These are body spines, not horns on the forehead.
  q('M159 75l4-10 4 12 10-8-1 13 11-9-2 13 13-8-3 12 13-8-4 9h-19l-22-8z',black);
 }
 // Torso, lowered head and powerful haunch.
 q('M74 55h13v-8h24v5h16v8h15v7h15v15h-7v11h-23v-7h-15v-8H91v-6H78z',dark);
 q('M85 57h23v1h13v7h14v6h11v12h-11v-5h-17v-6H99v-7H87z',plate);
 q('M111 70h19v5h14v8h-7v9h-17v-7h-10z',plate);
 // Fanned dorsal quills follow the reference's very long swept-back neck spines.
 if(spines){
  q('M74 58l9-24 2 16 15-30-4 28 24-35-14 38 31-38-22 41 37-31-27 37 40-25-28 33 40-16-34 25 42-6-35 16 31 6-37 3-13-11-16-9-13-4z',black);
  q('M87 49l13-29-8 30zM99 48l21-35-16 37zM111 52l26-39-20 41zM122 57l30-34-24 36zM134 65l31-30-26 33zM144 71l33-20-26 23z',rim);
  // Repaint foreground shoulder plates over quill bases.
  q('M81 56h16v-3h13v6h12v6h12v7h11v11h-8v-7h-13v-6h-14v-6H93v4H80z',plate);
 }
 // The near arm is deliberately long and muscular, ending in low planted claws.
 q('M83 63h18v9h-3v16h-9v10h-8v10H55v-5h9v-7h11V85h4V71z',dark);
 q('M84 69h9v13h-6v12h-9v7H67v-3h9V86h5z',plate);
 q('M58 104h5v7h-7v-3h-4v-3zM66 104h5v7h-7v-3h-3zM74 103h5v7h-7v-3h-3z','#344d4d');
 r(54,110,7,2,'#a3ada0');r(63,110,7,2,'#a3ada0');r(72,109,7,2,'#a3ada0');
 // Near hind leg crouches below the shoulder line, counterbalanced by the tail.
 q('M134 77h18v7h6v13h-7v7h17v7h-33v-8h7v-9h-10z',dark);
 q('M138 80h10v7h5v7h-7v10h-7v-3h4V89h-6z',plate);
 r(153,108,6,3,'#a3ada0');r(162,108,7,3,'#a3ada0');
 // Swept, elongated dome with no normal eyeball or luminous pupil.
 q('M43 51h10v-5h18v4h11v7h7v15h-6v11H69v7H55v-6H43v-8h-7V62h3V55h4z',dark);
 q('M45 53h9v-4h16v4h9v5h5v9H43V61h-3v-4h5z',plate);
 r(49,51,18,2,rim);r(43,56,5,2,rim);r(68,53,8,2,rim);r(76,58,4,2,rim);
 // A narrow mouth below the heavy skull; the dark red interior is not an eye or glowing light.
 q('M43 73h12v4h11v-3h12v6H66v5H54v-4H43z',black);
 r(47,76,8,2,'#623f43');r(56,79,9,2,'#6e4246');r(67,77,7,2,'#684347');
 for(const [x,y] of [[48,75],[52,77],[56,78],[61,78],[66,77],[70,76]])r(x,y,1,2,'#b8c1ad');r(58,82,2,1,'#929f93');
 // Sparse plate edges: black remains the dominant colour and the outline stays readable at mobile size.
 const scales=[[77,65,4],[84,59,5],[94,61,7],[101,67,5],[114,69,6],[124,77,7],[131,73,4],[138,82,6],[91,75,4],[83,85,3],[76,96,3],[148,88,3],[166,82,4],[184,88,5],[202,84,4]];
 for(const [x,y,w] of scales){r(x,y,w,1,rim);r(x+w,y+1,1,2,rim);}
 if(unscaled&&f.omegaScalesEmerging){for(const [x,y] of [[74,61],[87,70],[103,62],[116,71],[141,80],[78,91]]){r(x,y,7,3,'#17262a');r(x+2,y+3,5,2,'#17262a');}}
 if(f.omegaTelekinesis&&Number(s.stress)>78){r(27,101,5,3,'#b1baab');r(177,95,4,3,'#839b8b');r(186,97,2,2,'#b1baab');}
}
function omega(s,scene){
 const p=paint(),phase=s.omega&&s.omega.phase,portrait=scene==='portrait';
 if(phase==='human'||phase==='change'&&!(s.flags&&s.flags.omegaLargeBody)){
  const humanScene=phase==='change'?'containment':portrait?'finance':scene;
  if(humanScene==='containment')sewer(p,humanScene,s);else humanRoom(p,humanScene);julian(p,humanScene);
  return svg(p.a,portrait?'101 37 47 87':'0 0 240 126',portrait);
 }
 const chosen=portrait?(phase==='change'||phase==='captive'?'containment':'under'):scene;
 sewer(p,chosen,s);manEater(p,s);
 // Unlike the old human portrait crop, this view keeps the complete tail, claws and dorsal fan.
 return svg(p.a,portrait?'19 8 214 111':'0 0 240 126',portrait);
}
function render(s,scene){
 if(!s||s.scenario!=='one'&&s.scenario!=='omega')return null;
 return s.scenario==='one'?ai(s,scene||'hospital'):omega(s,scene||'under');
}
window.CityLifeArt={render,revision:3};
})();
