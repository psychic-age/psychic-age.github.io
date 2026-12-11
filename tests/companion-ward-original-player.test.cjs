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
  return {calls, save(){}, restore(){}, clearRect(){}, fillRect(...args){calls.push(['fill', ...args]);}, beginPath(){}, rect(){}, clip(){},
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

function enableNative(h) {
  const nativeClip = (clip, name) => ({...JSON.parse(JSON.stringify(clip)), src:clip.src+'?native-test='+name});
  h.s.window.CityWardNativeSoloFrames = {
    sourceRevision:'ward-originals-2026-12-12',
    one:{clips:{ai_wave:nativeClip(h.source.one.clips.ai_brush_hair,'ai_wave')}},
    eddie:{clips:{ed_nod:nativeClip(h.source.eddie.clips.ed_coat_adjust,'ed_nod')}}
  };
  h.s.window.CityWardStories = {originalSourceRevision:1,nativeMotionRevision:1};
}

test('native solo extensions retain the canonical bases, original actions and all four new motion frames', async () => {
  const h=harness();enableNative(h);await h.player.load();
  assert.equal(h.player.frameCount('one','ai_wave'),4);
  assert.equal(h.player.frameCount('eddie','ed_nod'),4);
  assert.equal(h.player.frameCount('one','ai_book_turn'),4);
  assert.equal(h.player.frameCount('eddie','ed_tray_carry'),4);
  assert.equal(h.player.frameCount('eddie','ed_tidy_bed'),0);
  for(const [kind,type] of [['one','ai_wave'],['eddie','ed_nod']]) {
    const native=h.s.window.CityWardNativeSoloFrames[kind].clips[type];
    for(let frame=0;frame<4;frame++) {
      const actor=state({motion:{type,phase:'perform',frame}}),ctx=context();
      assert.equal(h.player.selection(kind,actor).name,type);
      assert.equal(h.player.draw(ctx,kind,actor,400),true);
      const image=ctx.calls.find(c=>c[0]==='image'),source=native.frames[frame];
      assert.ok(image[1].url.endsWith('?native-test='+type));
      assert.deepEqual(image.slice(2,6),[source.x,source.y,source.w,source.h]);
      assert.ok(Math.abs(image[8]/source.w-native.sourceScale)<1e-12);
      assert.ok(Math.abs(image[9]/source.h-native.sourceScale)<1e-12);
    }
    const ctx=context();h.player.draw(ctx,kind,state());
    const idle=ctx.calls.find(c=>c[0]==='image');
    assert.ok(idle[1].url.endsWith(h.source[kind].base.sourceFile));
  }
  assert.equal(h.player.selection('one',state({motion:{type:'ai_unavailable_native',phase:'perform',frame:0}})),null);
});

test('new manifests alone do not change the original-only ward until its native scene revision is enabled', async () => {
  const h=harness();enableNative(h);delete h.s.window.CityWardStories.nativeMotionRevision;
  await h.player.load();
  assert.equal(h.player.frameCount('one','ai_wave'),0);
  assert.equal(h.player.frameCount('eddie','ed_tidy_bed'),4);
  assert.equal(h.loads.length,10);
  assert.ok(h.loads.every(url=>!url.includes('?native-test=')));
});

test('missing or malformed native solo metadata cannot leak legacy faces or disable Omega', async () => {
  for(const absent of [true,false]) {
    const h=harness();enableNative(h);
    if(absent)delete h.s.window.CityWardNativeSoloFrames;
    else delete h.s.window.CityWardNativeSoloFrames.one.clips.ai_wave.sourceScale;
    await assert.rejects(h.player.load('one'),absent?/Native solo sprite metadata/:/calibrated source scale/);
    assert.equal(h.player.draw(context(),'one',state()),false);
    assert.equal(h.player.ready('one'),false);
    await h.player.load('one',{baseOnly:true,room:'omega'});
    assert.equal(h.player.ready('one',{baseOnly:true,room:'omega'}),true);
    const ctx=context();h.player.draw(ctx,'one',state(),0,{room:'omega'});
    const image=ctx.calls.find(c=>c[0]==='image');
    assert.ok(image[1].url.includes('/actors-v8/ai-base.png'));
    assert.equal(image[8],image[4]);assert.equal(image[9],image[5]);
    assert.equal(h.player.frameCount('one','ai_wave',{room:'omega'}),0);
  }
});

test('native room loading requires the native pair catalogue and never calls a legacy fallback player', async () => {
  const h=harness();enableNative(h);let legacyLoads=0,legacyDraws=0;
  h.s.window.CityWardSpritePlayer={load(){legacyLoads++;return Promise.resolve(true);},ready:()=>true,nativeSource:()=>false,draw(){legacyDraws++;return true;},status:()=>({status:'ready'})};
  h.run('companion-room-art.js');const art=h.s.window.CityCompanionArt;
  await assert.rejects(art.load('one'),/source-style paired sprite metadata or player/);
  assert.equal(art.ready('one'),false);
  assert.equal(art.status('one').pairs.status,'error');
  art.draw(context(),'one',{},0,null,{...state(),eddie:state({x:535}),story:{phase:'perform'},contact:{type:'hug',phase:'hold'}});
  assert.equal(legacyLoads,0);assert.equal(legacyDraws,0);
});

test('native room draws one whole pair, uses its hit areas and does not duplicate its baked effects', async () => {
  const h=harness();enableNative(h);h.run('companion-ward-native-pair-frames.js');
  const type=Object.keys(h.s.window.CityWardNativePairFrames.types)[0];assert.ok(type);
  const definition=h.s.window.CityWardNativePairFrames.types[type];
  definition.ownedEffects=[...(definition.ownedEffects||[]),'music','notes'];
  h.run('companion-ward-sprite-player.js');h.run('companion-room-art.js');
  const art=h.s.window.CityCompanionArt,pairs=h.s.window.CityWardSpritePlayer;
  await art.load('one');assert.equal(art.ready('one'),true);
  assert.equal(art.status('one').pairs.source,'native');
  assert.ok(h.loads.some(url=>url.includes('/ward-native/source/')));
  assert.ok(h.loads.every(url=>!url.includes('/actors-v8/')&&!url.includes('/ward-v')));
  const layout=pairs.layout(type,{x:400,y:400}),w={...state(layout.one),eddie:state(layout.eddie),story:{phase:'perform'},
    contact:{type,phase:'hold',progress:.5,pairAnchor:layout.pairAnchor}};
  const ctx=context();art.draw(ctx,'one',{},0,null,w);
  const images=ctx.calls.filter(c=>c[0]==='image'&&c[1].url);assert.equal(images.length,1);
  assert.ok(images[0][1].url.endsWith(definition.sourceFile));
  assert.deepEqual(art.actorBounds('one',w),pairs.actorBounds(w));
  assert.deepEqual(art.wardInteractionPoints(w),pairs.interactionPoints(w));
  const withEffects=context();art.draw(withEffects,'one',{},0,null,{...w,effects:['music','notes'],effectTime:1,effectProgress:.5});
  assert.equal(withEffects.calls.filter(c=>c[0]==='fill').length,ctx.calls.filter(c=>c[0]==='fill').length);
});
