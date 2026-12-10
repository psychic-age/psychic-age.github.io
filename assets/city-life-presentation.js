/* Motion and reading pace are presentation preferences, independent of story state. */
(function(){
'use strict';
const css=`
.cl-game .cl-pixel{position:relative}
.cl-game[data-motion="on"] .cl-top,.cl-game[data-motion="on"] .cl-story{animation:cl-scene-enter .32s ease-out both}
.cl-game[data-motion="on"] .cl-choice{transition:background .15s,transform .15s,box-shadow .15s}
.cl-game[data-motion="on"] .cl-choice:hover,.cl-game[data-motion="on"] .cl-choice:focus-visible{transform:translateY(-2px);box-shadow:3px 4px #b3c1b6}
.cl-game[data-motion="on"] .cl-choice:active{transform:translate(1px,1px);box-shadow:0 0 #b3c1b6}
.cl-game .cl-reading-options{display:flex;flex-wrap:wrap;gap:9px 18px;align-items:center}
.cl-game .cl-reading-option{display:flex;gap:7px;align-items:center;font-size:12px;cursor:pointer}
.cl-game .cl-reading-option input{width:16px;height:16px;accent-color:#526f66;flex:0 0 auto}
.cl-game .cl-progress-track{height:4px;background:#c9d4c8;overflow:hidden}
.cl-game .cl-progress-fill{display:block;height:100%;width:100%;background:#637f6c;transform-origin:left center;animation:cl-reading-progress var(--cl-reading-ms,8s) linear forwards}
.cl-game .cl-playback-status{margin:0;line-height:1.7}
.cl-game .cl-story{white-space:pre-line;line-height:2.08!important;letter-spacing:.01em}
.cl-game .cl-scene-air{position:absolute;inset:0 0 24px;overflow:hidden;pointer-events:none}
.cl-game .cl-air-pixel{position:absolute;width:3px;height:3px;left:13%;top:26%;background:#eff5de;opacity:.38;animation:cl-air-drift 9s ease-in-out infinite}
.cl-game .cl-air-pixel:nth-child(2){left:65%;top:17%;animation-delay:-4s;width:2px;height:2px}
.cl-game .cl-air-pixel:nth-child(3){left:83%;top:44%;animation-delay:-7s}
.cl-game .cl-air-pixel:nth-child(4){left:36%;top:63%;animation-delay:-2s;width:2px;height:2px}
.cl-game .cl-scene-air.is-under .cl-air-pixel{top:78%;width:21px;height:2px;background:#7faaa8;animation:cl-water-drift 6s ease-in-out infinite}
.cl-game .cl-scene-air.is-awakening .cl-air-pixel{background:#e7d9ff;width:5px;height:5px;animation:cl-psychic-drift 5s ease-in-out infinite}
.cl-game[data-motion="off"] .cl-scene-air{display:none}
.cl-game[data-motion="off"] .cl-top,.cl-game[data-motion="off"] .cl-story,.cl-game[data-motion="off"] .cl-progress-fill{animation:none}
@keyframes cl-scene-enter{from{opacity:.5;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes cl-reading-progress{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes cl-air-drift{0%,100%{transform:translate(0,0);opacity:.12}50%{transform:translate(12px,-8px);opacity:.42}}
@keyframes cl-water-drift{0%,100%{transform:translateX(0) scaleX(.8);opacity:.22}50%{transform:translateX(15px) scaleX(1.3);opacity:.5}}
@keyframes cl-psychic-drift{0%,100%{transform:translateY(0);opacity:.25}50%{transform:translateY(-9px);opacity:.65}}
@media(prefers-reduced-motion:reduce){.cl-game .cl-top,.cl-game .cl-story,.cl-game .cl-choice,.cl-game .cl-progress-fill,.cl-game .cl-air-pixel{animation:none!important;transition:none!important;transform:none!important}.cl-game .cl-scene-air{display:none}}
@media(max-width:680px){.cl-game .cl-story{font-size:14px!important}.cl-game .cl-reading-options{align-items:flex-start;flex-direction:column;gap:8px}.cl-game .cl-reading-option{min-height:28px}}
`;
const spriteCSS=`
.cl-citizen-breathe{animation:citizen-breathe 5.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.cl-citizen-eye{animation:citizen-blink 6.9s linear infinite;transform-box:fill-box;transform-origin:center center}
.cl-citizen-screen{animation:citizen-screen 7s ease-in-out infinite}
@keyframes citizen-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-.4px)}}
@keyframes citizen-blink{0%,85%,90%,100%{transform:scaleY(1)}87%,88%{transform:scaleY(.1)}}
@keyframes citizen-screen{0%,100%{opacity:.7}50%{opacity:1}}
.motion-off *{animation:none!important}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
`;
function readingDelay(s,speed=8000,adaptive=true){
 if(!adaptive||!s)return speed;
 const event=s.pending||s.last||{};
 const chars=String(event.title||'').length+String(event.body||'').length+(s.pending?(event.options||[]).reduce((n,o)=>n+String(o.text||'').length,0):0);
 const perSecond=speed>=18000?11:speed<=2500?40:20;
 return Math.max(speed,Math.min(90000,Math.ceil(chars/perSecond)*1000+1500));
}
function decorateFigure(figure,s,scene){
 if(['one','omega'].includes(s.scenario))return;
 if(!['city','capital','park','outer','under','awakening','velvet','station','memory'].includes(scene))return;
 const air=document.createElement('span');air.className='cl-scene-air is-'+scene;air.setAttribute('aria-hidden','true');
 for(let i=0;i<4;i++){const pixel=document.createElement('i');pixel.className='cl-air-pixel';air.append(pixel);}
 figure.append(air);
}
window.CityLifePresentation={revision:1,css,spriteCSS,readingDelay,decorateFigure};
})();
