'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createHarness,read}=require('./helpers/agi-harness.cjs');
const h=createHarness();

test('the added files are loaded before the social engine and UI',()=>{
  const html=read('index.html');
  const names=['agi-replies-social.js','agi-replies-creative.js','agi-repertoire.js','agi-social-engine.js','mewbot.js'];
  let last=-1;
  for(const name of names){const at=html.indexOf('src="assets/'+name);assert.ok(at>last,name+' load order');last=at;}
});

test('topic menus page through real prompts and leave old activities',()=>{
  h.reset();h.run('세계관 퀴즈');assert.equal(h.run('대화 주제').agiIntent,'topics');
  const first=h.run('창작 대화 주제'),second=h.run('다른 창작 주제');
  assert.equal(first.agiIntent,'topics');assert.notEqual(first.text,second.text);
  assert.equal(first.suggestions.length,4);
  const choice=h.run(first.suggestions[0]);assert.ok(choice.agiPack);
});

test('each authored response pack has a reachable example through production routing',()=>{
  const failures=[];
  for(const pack of h.packs){
    const attempts=pack.examples.map(q=>{h.reset();const r=h.run(q);return {q,intent:r.agiIntent,pack:r.agiPack};});
    if(!attempts.some(a=>a.pack===pack.id))failures.push({id:pack.id,attempts});
  }
  assert.deepEqual(failures,[]);
});

test('complete responses do not repeat within a full topic cycle',()=>{
  const engine=h.repertoire.create({random:()=>0.314159});
  const catalog=h.repertoire.catalog();
  let verified=0;
  for(const p of catalog){
    const seen=new Set();
    for(let i=0;i<p.capacity;i++){
      const reply=engine.reply('',{pack:p.id,turn:i});
      assert.ok(reply.text.length>30,p.id);
      assert.ok(!/undefined|\[object Object\]|NaN/.test(reply.text),p.id);
      assert.ok(!seen.has(reply.text),p.id+' duplicate at '+i);
      seen.add(reply.text);
    }
    assert.equal(seen.size,p.capacity,p.id);verified+=seen.size;
  }
  assert.ok(verified>=300000, String(verified));
  assert.equal(verified,h.repertoire.stats().completeReplies);
  assert.ok(engine.inspect().cycles<=catalog.length);
  console.log('Verified full response combinations:',verified);
});

test('ordinary conversations vary, continuation stays on topic, short mode keeps substance',()=>{
  h.reset();
  const seen=new Set();
  for(let i=0;i<40;i++){const r=h.run('안녕');assert.ok(r.agiPack);assert.match(r.text, /냥\.$/);seen.add(r.text);}
  assert.equal(seen.size,40);
  const first=h.run('글을 쓰고 싶어');
  if(first.agiPack){const next=h.run('다른 예시');assert.equal(next.agiPack,first.agiPack);assert.notEqual(next.text,first.text);}
  h.run('짧게 답해');const short=h.run('안녕');assert.ok(short.agiPack);assert.ok(short.text.length<230);assert.match(short.text,/냥\.$/);
  h.reset();assert.equal(h.inspect().length,'normal');assert.equal(h.inspect().repertoire.cycles,0);
  assert.equal(h.run('떡볶이 좋아해').agiIntent,'favorite');
  assert.match(h.run('나는 고양이 좋아해').text,/「고양이」/);
  assert.equal(h.run('내 친구 진짜 똑똑해').agiIntent,'friendship');
  assert.equal(h.run('안녕히 계세요').agiIntent,'farewell');
  h.reset();assert.equal(h.run('세계관 설명이 너무 많아').agiPack,'creative_trim');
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

test('fictional scenes have over a million combinations and support targeted edits',()=>{
  assert.ok(h.repertoire.stats().sceneCombinations>=1000000);
  h.reset();const first=h.run('랜덤 장면');assert.equal(first.agiIntent,'creative');assert.match(first.text,/가상 장면/);
  const modified=h.run('장소만 바꿔줘');assert.equal(modified.agiIntent,'creative');assert.notEqual(first.text,modified.text);
  const next=h.run('다른 소재');assert.equal(next.agiIntent,'creative');assert.notEqual(next.text,modified.text);
  h.run('안녕');assert.notEqual(h.run('장소만 바꿔줘').agiIntent,'creative');
  const r=h.repertoire.create({random:()=>.618034}),seen=new Set();
  for(let i=0;i<5000;i++){const s=r.scene();assert.ok(!seen.has(s.text));seen.add(s.text);}
  assert.equal(r.inspect().cycles,1);
  h.reset();assert.match(h.run('가상 장면 뽑기').text,/가상 장면 제안/);
});
