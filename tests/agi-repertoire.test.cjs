'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {test}=require('node:test');
const vm=require('node:vm');
const {createHarness,read,root}=require('./helpers/agi-harness.cjs');
const h=createHarness();

test('the remaining data loads before the social engine and UI',()=>{
  const html=read('index.html');
  const names=['agi-replies-social.js','agi-repertoire.js','agi-social-engine.js','mewbot.js'];
  let last=-1;
  for(const name of names){const at=html.indexOf('src="assets/'+name);assert.ok(at>last,name+' load order');last=at;}
});

test('topic menus offer conversation, city records and the character workshop',()=>{
  h.reset();h.run('세계관 퀴즈');assert.equal(h.run('대화 주제').agiIntent,'topics');
  const first=h.run('일상 대화 주제'),second=h.run('다른 일상 주제');
  assert.equal(first.agiIntent,'topics');assert.notEqual(first.text,second.text);
  assert.equal(first.suggestions.length,4);
  const choice=h.run(first.suggestions[0]);assert.ok(choice.agiPack);
  h.reset();assert.equal(h.run('창작 대화 주제').agiIntent,'workshop');
  h.reset();h.run('세계관 퀴즈');
  const cat=h.run('고양이 관리자 잡담');assert.equal(cat.agiIntent,'identity');
  assert.match(cat.text,/CITYNET/);
  assert.ok(!cat.agiPack);
  for(const q of ['대화 주제','잡담하자','캐릭터 창작실','고양이 관리자 잡담']){
    h.reset();assert.ok(!/랜덤 장면|고양이 관리자 잡담|다른 고양이 주제/.test((h.run(q).suggestions||[]).join(' ')),q);
  }
});

test('all menu prompts are reachable and are not mistaken for pet commands',()=>{
  const source=read('assets/agi-pet.js');
  const petCommand=vm.runInNewContext('const s={mode:"idle",food:null,caption:""};const perform=()=>{};'+source.slice(source.indexOf('const cnorm='),source.indexOf('window.AGIPet='))+';chatCommand');
  const failures=[];
  for(const pack of h.packs){
    const q=pack.examples[0];h.reset();
    const pet=petCommand(q),r=h.run(q);
    if(pet||r.agiPack!==pack.id)failures.push({id:pack.id,q,pet:pet?.agiIntent,actual:r.agiPack||r.agiIntent});
  }
  assert.deepEqual(failures,[]);
});

test('only the 64 ordinary conversation packs remain in the repertoire',()=>{
  const stats=h.repertoire.stats(),catalog=h.repertoire.catalog();
  assert.equal(stats.packs,64);
  assert.equal(new Set(catalog.map(p=>p.id)).size,64);
  assert.equal(stats.completeReplies,catalog.reduce((n,p)=>n+p.capacity,0));
  assert.equal(catalog.filter(p=>p.id.startsWith('social_')).length,64);
  assert.equal(catalog.filter(p=>/^(creative|playful)_/.test(p.id)).length,0);
  assert.equal(stats.sceneCombinations,undefined);
  assert.equal(stats.sceneFragments,undefined);
  for(const pack of h.packs){
    assert.ok(pack.examples.length>=4,pack.id+' needs distinct entry points');
    for(const key of ['open','body','detail','close'])assert.equal(new Set(pack[key].map(s=>h.persona.formal(s).trim())).size,pack[key].length,pack.id+' '+key);
  }
});

test('each authored response pack has a reachable example through production routing',()=>{
  const failures=[];
  for(const pack of h.packs){
    const attempts=pack.examples.map(q=>{h.reset();const r=h.run(q);return {q,intent:r.agiIntent,pack:r.agiPack};});
    if(!attempts.some(a=>a.pack===pack.id))failures.push({id:pack.id,attempts});
  }
  assert.deepEqual(failures,[]);
});

test('each retained topic still produces varied complete replies',()=>{
  const engine=h.repertoire.create({random:()=>0.314159});
  const catalog=h.repertoire.catalog();
  for(const p of catalog){
    const seen=new Set();
    for(let i=0;i<32;i++){
      const reply=engine.reply('',{pack:p.id,turn:i});
      assert.ok(reply.text.length>30,p.id);
      assert.ok(!/undefined|\[object Object\]|NaN/.test(reply.text),p.id);
      assert.ok(!seen.has(reply.text),p.id+' duplicate at '+i);
      seen.add(reply.text);
    }
    assert.equal(seen.size,32,p.id);
  }
  assert.ok(engine.inspect().cycles<=catalog.length);
});

test('ordinary conversations vary, continuation stays on topic, short mode keeps substance',()=>{
  h.reset();
  const seen=new Set();
  for(let i=0;i<40;i++){const r=h.run('안녕');assert.ok(r.agiPack);assert.match(r.text, /냥\.$/);seen.add(r.text);}
  assert.equal(seen.size,40);
  const first=h.run('내 취향 좀 특이해');
  const next=h.run('다른 예시');assert.equal(next.agiPack,first.agiPack);assert.notEqual(next.text,first.text);
  h.run('짧게 답해');const short=h.run('안녕');assert.ok(short.agiPack);assert.ok(short.text.length<230);assert.match(short.text,/냥\.$/);
  h.reset();assert.equal(h.inspect().length,'normal');assert.equal(h.inspect().repertoire.cycles,0);
  assert.equal(h.run('떡볶이 좋아해').agiIntent,'favorite');
  assert.match(h.run('나는 고양이 좋아해').text,/「고양이」/);
  assert.equal(h.run('내 친구 진짜 똑똑해').agiIntent,'friendship');
  assert.equal(h.run('안녕히 계세요').agiIntent,'farewell');
  h.reset();assert.equal(h.run('세계관 설명이 너무 많아').agiIntent,'archive');
  h.reset();h.run('내 취향 좀 특이해');assert.equal(h.run('좋아하는 예시').agiPack,'social_opinion');
});

test('listening does not turn into unsolicited methods or solutions',()=>{
  h.reset();h.run('나 오늘 너무 힘들어');
  const r=h.run('그냥 들어줘');assert.equal(r.agiIntent,'listen');
  const next=h.run('상사가 내 얘기를 듣지도 않고 뭐라 했어');
  assert.equal(next.agiIntent,'listen');
  assert.ok(!/목록을|계획을|방법은|해보십시오|정리해보십시오|시간을정해/.test(next.text.replace(/\s/g,'')));
  assert.equal(h.run('친구랑 싸웠어').agiIntent,'listen');
  h.reset();assert.equal(h.run('친구와 싸웠어. 조언하지 말고 그냥 들어줘').agiIntent,'listen');
});

test('world knowledge, factual uncertainty and arithmetic keep their original routes',()=>{
  h.reset();
  let r=h.run('포스랑 아틀라스 차이');assert.equal(r.agiIntent,'archive');assert.ok(r.docs.length);
  r=h.run('네메시스 창립 연도는?');assert.equal(r.agiIntent,'archive');assert.match(r.text,/불명|확인되지/);
  r=h.run('그럼 창립자는?');assert.equal(r.agiIntent,'archive');assert.match(r.text,/불명|확인되지/);
  r=h.run('부계정 제한 있어?');assert.equal(r.agiIntent,'archive');assert.match(r.text,/제한/);
  assert.equal(h.run('42+18').agiIntent,'calculation');
  assert.equal(h.run('오늘 날짜').agiIntent,'archive');
  assert.equal(h.run('어사일럼 공식 설정 알려줘').agiIntent,'archive');
  assert.equal(h.run('더 원의 성격은 어때?').agiIntent,'archive');
  assert.equal(h.run('포스와 어사일럼 차이 설명해줘').agiIntent,'archive');
});

test('workshop picks and the created draft survive ordinary conversation',()=>{
  h.reset();
  for(const q of ['창작실','어사일럼','능력 추천','1번','능력 한계','2번','성격: 냉정하고 이성적','목표 추천','1번','이명 추천','1번'])assert.equal(h.run(q).agiIntent,'workshop',q);
  const draft=JSON.stringify(h.inspect().workshop.draft);
  assert.ok(h.run('프로필 요약').text.includes('어사일럼'));
  h.run('창작실 종료');h.run('안녕');
  assert.equal(JSON.stringify(h.inspect().workshop.draft),draft);
  h.run('창작실');assert.equal(JSON.stringify(h.inspect().workshop.draft),draft);
  assert.equal(h.run('욕망: 남들에게 인정받기').agiIntent,'workshop');
});

test('balance games preserve choices and terminate cleanly',()=>{
  h.reset();
  for(const q of ['밸런스 게임','1번','자유롭게 선택하고 싶어서','선택 유지','다음 문제','2번','너는?','조건 바꿔 보기','선택 변경','게임 그만'])assert.equal(h.run(q).agiIntent,'game',q);
  assert.ok(h.inspect().balanceCount>=2);
  assert.ok(!h.inspect().game);assert.ok(!h.inspect().pending);
  h.run('숫자 맞히기');h.run('정답 알려줘');assert.equal(h.run('좋아').agiIntent,'game');
  assert.equal(h.inspect().game,'number');h.run('게임 그만');
});

test('guided meal and support follow-ups beat general conversation matches',()=>{
  h.reset();h.run('메뉴 추천');
  const meal=h.run('매운 거');assert.equal(meal.agiIntent,'food_choice');assert.match(meal.text,/추천|매콤|메뉴/);
  h.reset();h.run('오늘 너무 힘들어');h.run('그냥 들어줘');
  assert.equal(h.run('같이 방법을 생각해 줘').agiIntent,'advice');
});

test('scene data and generators are absent from the published source',()=>{
  const html=read('index.html');
  for(const name of ['agi-replies-creative.js','agi-replies-playful.js','agi-scenes-extra.js']){
    assert.ok(!html.includes(name),name+' script');
    assert.ok(!fs.existsSync(path.join(root,'assets',name)),name+' file');
  }
  assert.equal(h.scene,undefined);
  const r=h.repertoire.create();assert.equal(r.scene,undefined);assert.equal(r.editScene,undefined);
  const sandbox={};vm.createContext(sandbox);
  vm.runInContext(read('assets/agi-activities.js')+read('assets/agi-workshop-data.js'),sandbox);
  assert.equal(vm.runInContext('AGI_ACTIVITY_DATA.scenes',sandbox),undefined);
  assert.equal(vm.runInContext('AGI_WORKSHOP_DATA.hooks',sandbox),undefined);
  assert.equal(vm.runInContext('AGI_WORKSHOP_DATA.abilities.some(a=>"hook" in a)',sandbox),false);
});

test('old scene commands lead to city guidance even after another activity',()=>{
  const commands=['랜덤 장면','가상 장면 뽑기','미스터리 소재','다른 소재','다른 장면','역극 소재 추천','첫 장면','시작극','장소만 바꿔줘','갈등만 바꿔줘'];
  const setups=[[],['세계관 퀴즈'],['밸런스 게임'],['밸런스 게임','1번'],['수수께끼'],['캐릭터 창작실'],['창작실','어사일럼','능력 추천']];
  for(const setup of setups)for(const q of commands){
    h.reset();for(const prompt of setup)h.run(prompt);
    const r=h.run(q);
    assert.ok(['topics','workshop'].includes(r.agiIntent),JSON.stringify({setup,q,r}));
    assert.match(r.text,/크로스 시티/);
    assert.equal(r.agiSceneVariant,undefined);
    assert.ok(!/가상 장면 제안|창작 이야기입니다|첫 장면 제안/.test(r.text));
  }
});

test('the replacement CITYNET suggestions open the actual participation guide',()=>{
  for(const setup of [[],['세계관 퀴즈'],['밸런스 게임','1번'],['수수께끼'],['창작실','어사일럼']]){
    for(const q of ['시티넷 이용 안내','시티넷 소개','시티넷 제보','시티넷 게시 방법','citynet']){
      h.reset();for(const prompt of setup)h.run(prompt);
      const r=h.run(q);
      assert.ok(r.docs.includes('citynet'),JSON.stringify({setup,q,r}));
      assert.match(r.text,/INCIDENTS/);assert.match(r.text,/ASK/);
      assert.match(r.text,/@#ᴬᴳᴵ/);
      assert.ok(!/undefined|NaN/.test(r.text));
    }
  }
});

test('story requests open real chronology and published article records',()=>{
  for(const q of ['재밌는 이야기 해줘','이야기 들려줘','동화 들려줘']){
    h.reset();const r=h.run(q);
    assert.equal(r.agiIntent,'archive',q);
    assert.ok(r.docs.includes('history'));
    assert.ok(r.docs.includes('timeline-news'));
    assert.match(r.text,/2052/);assert.match(r.text,/2086/);
  }
});

test('relationship suggestions use the selected Cross City faction and preserve the draft',()=>{
  h.reset();const ask=h.run('관계 추천');
  assert.equal(ask.agiIntent,'workshop');assert.match(ask.text,/먼저.*소속/);
  h.run('어사일럼');const choices=h.run('관계 추천');
  assert.match(choices.text,/어사일럼/);assert.ok(choices.docs.includes('asylum'));
  assert.match(choices.text,/상대.*조율/);
  assert.equal(h.run('1번').agiIntent,'workshop');
  assert.match(h.inspect().workshop.draft.relation,/어사일럼/);
  const draft=JSON.stringify(h.inspect().workshop.draft);
  h.run('다른 장면');assert.equal(JSON.stringify(h.inspect().workshop.draft),draft);
  h.run('창작실 종료');h.run('안녕');h.run('창작실');
  assert.equal(JSON.stringify(h.inspect().workshop.draft),draft);
});

