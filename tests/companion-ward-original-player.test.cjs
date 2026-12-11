const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, 'assets', file), 'utf8');
function harness() {
  const loads = [];
  class Image {
    set src(url) {
      this.url = url; loads.push(url);
      const file = path.join(root, new URL(url).pathname);
      try {
        const data = fs.readFileSync(file);
        this.width = this.naturalWidth = data.readUInt32BE(16);
        this.height = this.naturalHeight = data.readUInt32BE(20);
        queueMicrotask(() => this.onload?.());
      } catch (_) { queueMicrotask(() => this.onerror?.()); }
    }
  }
  const s = {window: {}, Image, URL, console, document: {baseURI: 'https://psychic-age.test/index.html', currentScript: {src: ''}}};
  vm.createContext(s);
  const run = file => {s.document.currentScript.src = 'https://psychic-age.test/assets/' + file; vm.runInContext(read(file), s);};
  run('companion-actor-sprite-frames.js');
  run('companion-ward-original-frames.js');
  run('companion-actor-sprite-player.js');
  return {s, loads, run, player: s.window.CityActorSpritePlayer, source: s.window.CityWardOriginalFrames};
}
function context() {
  const calls = [];
  return {calls, save(){}, restore(){}, clearRect(){}, fillRect(){}, beginPath(){}, rect(){}, clip(){},
    translate(...args){calls.push(['translate', ...args]);}, scale(...args){calls.push(['scale', ...args]);},
    drawImage(...args){calls.push(['image', ...args]);}};
}
const state = extra => ({x:350, y:400, pose:'idle', facing:1, frame:0, motion:null, gaze:{direction:'forward'}, ...extra});

test('the original ward loads ten shared source sheets and never loads legacy paired art', async () => {
  const h = harness();
  h.s.window.CityWardSpritePlayer = {load(){throw Error('Legacy paired art must not load');}, ready:()=>false, draw(){throw Error('Legacy pair must not draw');}};
  h.run('companion-room-art.js');
  await h.s.window.CityCompanionArt.load('one');
  assert.equal(h.s.window.CityCompanionArt.ready('one'), true);
  assert.equal(h.loads.length, 10);
  assert.ok(h.loads.every(url => url.includes('/ward-originals/source/')));
  const ctx = context();
  h.s.window.CityCompanionArt.draw(ctx, 'one', {}, 0, null, {...state(), eddie:state({x:535})});
  assert.equal(ctx.calls.filter(c => c[0] === 'image' && c[1].url).length, 2);
});

test('every authored source rectangle draws once at its unchanged aspect ratio, even near room edges', async () => {
  const h = harness(); await h.player.load();
  for (const [kind, actor] of Object.entries(h.source)) {
    const poseEntries = Object.entries(actor.base.poseMap);
    for (const [key, clip] of Object.entries({base:actor.base, ...actor.clips})) {
      for (let index = 0; index < clip.frames.length; index++) {
        const name = poseEntries.find(([,i])=>i===index)?.[0];
        let s = key === 'base' ? state({pose:name==='sleep'?'sleep':name?.startsWith('sit')?'sit':name?.startsWith('walk')?'walk':'idle',
          frame:name?.startsWith('walk')?index-4:0, gaze:{direction:name?.split('_')[1]||'forward', blink:name?.endsWith('blink')}})
          : state({motion:{type:key, phase:'perform', frame:index}});
        for (const x of [90,710]) {
          s.x=x; const ctx=context(); assert.equal(h.player.draw(ctx,kind,s,1,{room:'one'}),true);
          const call=ctx.calls.find(c=>c[0]==='image'), f=clip.frames[index];
          assert.deepEqual(call.slice(2,6),[f.x,f.y,f.w,f.h]);
          assert.ok(Math.abs(call[8]/f.w-clip.sourceScale)<1e-12);
          assert.ok(Math.abs(call[9]/f.h-clip.sourceScale)<1e-12);
          assert.equal(ctx.imageSmoothingEnabled,false);
          const b=h.player.actorBounds(kind,s,1,{room:'one'}); assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=800&&b.y+b.height<=464);
        }
      }
    }
  }
});

test('source gaze preserves Ai hair asymmetry and source sleep includes her entire head', () => {
  const h=harness();
  for(const [direction,frame] of [['forward',0],['left',1],['right',2],['closed',3]]) {
    const selected=h.player.selection('one',state({facing:-1,gaze:{direction}}));
    assert.equal(selected.frame,frame); assert.equal(selected.flip,1);
  }
  const sleep=h.source.one.base.frames[15],seated=h.source.one.base.frames[14];
  assert.ok(sleep.x<=886 && sleep.x+sleep.w>=1231 && sleep.y<=1066 && sleep.y+sleep.h>=1219);
  assert.ok(seated.x+seated.w<886);
});

test('four source motion frames are authoritative and supplied transitions do not replay on shared blends', async () => {
  const h=harness(); h.run('companion-human-behavior.js');
  assert.equal(h.s.window.CityHumanBehavior.frameCount('ai_book_turn'),4);
  const a=state(); h.s.window.CityHumanBehavior.setMotion(a,'ai_book_turn',4);
  for(let i=0;i<40;i++)h.s.window.CityHumanBehavior.motion(a,.1);
  assert.equal(a.motion.frame,3); assert.equal(h.player.selection('one',a,0).frame,3);
  assert.equal(h.player.selection('one',a,100).frame,3);
  for(const kind of ['one','eddie']) {
    const t=state({pose:'sit',transition:{fromPose:'idle',elapsed:.3,duration:.55,progress:.55}});
    assert.equal(h.player.selection(kind,t,1).name,'sit_down');
    assert.equal(h.player.selection(kind,t,100).frame,h.player.selection(kind,t,1).frame);
    assert.equal(h.player.selection(kind,{...t,moving:true}).name,'walk1');
    assert.equal(h.player.selection(kind,{...t,transition:{progress:.2,duration:.6}}).name,'sit_forward');
    assert.equal(h.player.selection(kind,{...t,transition:{fromPose:'sit',elapsed:.1,duration:.55,progress:.2}}).name,'sit_forward');
  }
});

test('Omega keeps its preexisting small Ai source and size when the original ward is enabled', async () => {
  const h=harness();
  await h.player.load('one',{baseOnly:true,room:'omega'});
  assert.equal(h.loads.length,1); assert.ok(h.loads[0].includes('/actors-v8/ai-base.png'));
  const ctx=context(); h.player.draw(ctx,'one',state(),0,{room:'omega'});
  const draw=ctx.calls.find(c=>c[0]==='image'); assert.equal(draw[8],draw[4]); assert.equal(draw[9],draw[5]);
  assert.equal(h.player.ready('one',{room:'one'}),false);
});

test('a missing original catalogue reports failure instead of bringing back the old ward faces', async () => {
  const h=harness(); delete h.s.window.CityWardOriginalFrames;
  h.s.window.CityWardStories={originalSourceRevision:1}; h.run('companion-room-art.js');
  await assert.rejects(h.s.window.CityCompanionArt.load('one'),/Missing complete/);
  assert.equal(h.player.draw(context(),'one',state()),false); assert.equal(h.loads.length,0);
  await h.player.load('one',{baseOnly:true,room:'omega'});
  assert.equal(h.player.ready('one',{baseOnly:true,room:'omega'}),true);
});
