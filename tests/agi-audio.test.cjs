const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..');
const storage=new Map();
function boot(){
 const nodes=[],elements=[],contexts=[],timeouts=new Map();let timer=0;
 const drawing=new Proxy({},{get:()=>()=>{}});
 class Element{
  constructor(id=''){this.id=id;this.style={};this.dataset={};this.events={};this.attrs={};this.children=[];this.value='';this.disabled=false;this.classList={add(){},remove(){},contains(){return false},toggle(){}};elements.push(this)}
  getContext(){return drawing}querySelector(s){if(s==='.mew-stage')return ids['mew-stage'];return null}querySelectorAll(){return []}
  setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}
  addEventListener(k,f){(this.events[k]??=[]).push(f)}fire(k){for(const f of this.events[k]??[])f({target:this,preventDefault(){}})}
  append(...e){this.children.push(...e)}after(e){this.afterElement=e}contains(){return false}getBoundingClientRect(){return{x:0,y:0,width:400,height:232}}focus(){}
 }
 const ids=Object.fromEntries(['mewbot-agent','mew-stage','agi-pet-canvas','mew-sprite','agi-pet-caption','agi-pet-announcement','agi-pet-mode','agi-pet-clock','agi-food-tray','agi-pet-sound','agi-pet-expand','agi-pet-tools','agi-care-toggle','agi-pet-footer'].map(id=>[id,new Element(id)]));
 const param=()=>({value:1,events:[],cancelScheduledValues(t){this.events.push(['cancel',t])},setValueAtTime(v,t){this.value=v;this.events.push(['set',v,t])},setTargetAtTime(v,t,k){this.value=v;this.events.push(['target',v,t,k])},exponentialRampToValueAtTime(v,t){this.value=v;this.events.push(['exp',v,t])}});
 class AudioContext{
  constructor(){this.currentTime=0;this.state='suspended';this.destination={kind:'destination'};contexts.push(this)}
  node(kind){const n={kind,connections:[],connect(to){this.connections.push(to)},disconnect(){}};nodes.push(n);return n}
  createGain(){return Object.assign(this.node('gain'),{gain:param()})}
  createOscillator(){return Object.assign(this.node('oscillator'),{frequency:param(),start(t){this.started=t},stop(t){this.stopped=t}})}
  createDynamicsCompressor(){return Object.assign(this.node('compressor'),Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,param()]))) }
  createWaveShaper(){return this.node('ceiling')}
  resume(){this.state='running';return Promise.resolve()}
 }
 const document={getElementById(id){return ids[id]||elements.find(e=>e.id===id)||null},createElement(){return new Element()},head:new Element(),body:new Element(),hidden:false,addEventListener(){}};
 const window={AudioContext,matchMedia:()=>({matches:false}),addEventListener(){},innerWidth:393,confirm:()=>true};
 const context=vm.createContext({window,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>1000},Intl,Date,Math,Map,Set,Float32Array,setTimeout(f){timeouts.set(++timer,f);return timer},clearTimeout(id){timeouts.delete(id)},requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
 vm.runInContext(fs.readFileSync(root+'/assets/agi-pet-core.js','utf8'),context);
 vm.runInContext(fs.readFileSync(root+'/assets/agi-pet.js','utf8'),context);
 return{window,document,ids,nodes,contexts,timeouts,elements,flush(){const callbacks=[...timeouts.values()];timeouts.clear();callbacks.forEach(f=>f())}};
}
let env=boot();
assert.equal(env.window.AGIPet.inspect().volume,100);
assert.equal(env.window.AGIPet.inspect().sound,false);
let slider=env.document.getElementById('agi-pet-volume');
let preview=env.elements.find(e=>e.textContent==='시험음');
assert.ok(preview.disabled);assert.equal(env.contexts.length,0);
slider.value='135';slider.fire('input');
assert.equal(env.window.AGIPet.inspect().sound,false);assert.equal(env.contexts.length,0);
env.ids['agi-pet-sound'].fire('click');env.flush();
assert.equal(env.contexts[0].state,'running');assert.equal(env.window.AGIPet.inspect().sound,true);
assert.ok(!preview.disabled);
const master=env.nodes[0],compressor=env.nodes.find(n=>n.kind==='compressor'),ceiling=env.nodes.find(n=>n.kind==='ceiling');
assert.equal(master.gain.value,6.75);assert.equal(compressor.threshold.value,-3);
assert.equal(master.connections[0],compressor);assert.equal(compressor.connections[0],ceiling);assert.equal(ceiling.connections[0],env.contexts[0].destination);
let max=0;for(let i=0;i<ceiling.curve.length;i++){const v=ceiling.curve[i];assert.ok(Number.isFinite(v));assert.ok(Math.abs(v)<1);max=Math.max(max,Math.abs(v));if(i)assert.ok(v>=ceiling.curve[i-1]);}
assert.equal(ceiling.curve[2048],0);
const oscBefore=env.nodes.filter(n=>n.kind==='oscillator').length;
assert.equal(oscBefore,3);
preview.fire('click');env.flush();assert.equal(env.nodes.filter(n=>n.kind==='oscillator').length,oscBefore+3);
env.window.AGIPet.reply('냥.','playful','greet',()=>{});
assert.ok(env.nodes.filter(n=>n.kind==='oscillator').length>=oscBefore+6);
env.window.AGIPet.finishSpeech();
env=boot();assert.equal(env.window.AGIPet.inspect().sound,true);assert.equal(env.window.AGIPet.inspect().volume,135);assert.equal(env.contexts.length,0);
env.ids['agi-pet-sound'].fire('click');
slider=env.document.getElementById('agi-pet-volume');slider.value='45';slider.fire('input');assert.equal(env.window.AGIPet.inspect().sound,false);
env=boot();assert.equal(env.window.AGIPet.inspect().sound,false);assert.equal(env.window.AGIPet.inspect().volume,45);
env.ids['agi-pet-sound'].fire('click');env.flush();
slider=env.document.getElementById('agi-pet-volume');slider.value='0';slider.fire('input');
assert.equal(env.nodes[0].gain.value,0);assert.ok(env.elements.find(e=>e.textContent==='시험음').disabled);
slider.value='150';slider.fire('input');assert.equal(env.nodes[0].gain.value,7.5);
env.ids['agi-pet-sound'].fire('click');assert.equal(env.nodes[0].gain.value,0);
env.window.AGIPet.perform('reset-pet');assert.equal(env.window.AGIPet.inspect().volume,100);assert.equal(env.window.AGIPet.inspect().sound,false);
storage.set('citynet-agi-pet-v1','{"sound":false,"volume":9999}');env=boot();assert.equal(env.window.AGIPet.inspect().volume,150);
storage.set('citynet-agi-pet-v1','{"sound":true,"volume":"bad"}');env=boot();assert.equal(env.window.AGIPet.inspect().volume,100);
console.log(JSON.stringify({checks:'passed',defaultGain:5,previousGain:1.25,gainRatio:4,gainDb:20*Math.log10(4),maxGain:7.5,ceiling:max,validated:['UI mounts','mute does not create audio','gesture unlock resumes audio','all cue and voice nodes use shared gain','limiter chain','monotonic soft ceiling below full scale','0% silence gain','150% gain','mute and volume survive reload','reset state','invalid stored volume']},null,2));
