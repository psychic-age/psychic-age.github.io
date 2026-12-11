/* #AGI response repertoire. Authored, topic-compatible clauses are composed locally.
 * Capacity counts complete four-part responses, not language-model intelligence.
 * A bounded mixed-radix permutation visits every combination before repeating.
 */
(function () {
'use strict';
const slots = ['open', 'body', 'detail', 'close'];
const compact = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g, '');
const unique = values => [...new Set((values || []).map(v => String(v).trim()).filter(Boolean))];
const packs = (window.AGI_REPLY_PACKS || []).map(source => {
  const p = {...source};
  // Count after the same Korean style normalization used by the chat UI.
  for (const slot of slots) p[slot] = unique((source[slot] || []).map(s => window.AGIPersona?.formal(s) || s));
  p.prompts = unique(source.examples);
  p.examples = p.prompts.map(compact);
  p.rules = (source.patterns || []).map(pattern => new RegExp(pattern, 'iu'));
  p.capacity = slots.reduce((total, slot) => total * p[slot].length, 1);
  return p;
}).filter(p => p.id && p.capacity);
const byId = new Map(packs.map(p => [p.id, p]));
const storySource = window.AGI_STORY_DECK || {};
const storySlots = ['settings', 'tensions', 'objects', 'choices'];
const story = Object.fromEntries(storySlots.map(s => [s, unique(storySource[s])]));
const storyCapacity = storySlots.reduce((n, s) => n * story[s].length, 1);

function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
function shuffled(length, random) {
  const a = Array.from({length}, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function digits(value, lengths) {
  return lengths.map(length => { const digit = value % length; value = Math.floor(value / length); return digit; });
}
function makeCycle(lengths, random, previous) {
  const total = lengths.reduce((a, b) => a * b, 1);
  let stride = 1, best = -Infinity;
  // Choose a coprime stride that also changes the longer sentences frequently.
  // This is bounded space even for the expanded scene deck.
  for (let attempt = 0; attempt < 30; attempt++) {
    let candidate = 1 + Math.floor(random() * Math.max(1, total - 1));
    while (gcd(candidate, total) !== 1) candidate = candidate % Math.max(1, total - 1) + 1;
    let score = 0, old = digits(0, lengths);
    for (let n = 1; n <= 24; n++) {
      const next = digits(n * candidate % total, lengths);
      for (let j = 0; j < next.length; j++) score += next[j] !== old[j] ? (j === 1 ? 3 : 1) : -2;
      old = next;
    }
    if (score > best) { best = score; stride = candidate; }
  }
  const orders = lengths.map(n => shuffled(n, random));
  let start = Math.floor(random() * total);
  const signature = n => digits(n, lengths).map((d, i) => orders[i][d]).join(':');
  if (total > 1 && signature(start) === previous) start = (start + stride) % total;
  return {total, stride, value: start, cursor: 0, orders, lengths, last: previous || null};
}

function match(raw, options = {}) {
  const c = compact(raw);
  if (!c) return null;
  let best = null, bestScore = -Infinity;
  for (const p of packs) {
    if (options.modes && !options.modes.includes(p.mode)) continue;
    if (options.intent && p.intent !== options.intent) continue;
    if (options.listening && p.mode === 'support' && p.intent !== 'listen') continue;
    let score = -1;
    if (p.examples.includes(c)) score = 1000 + c.length;
    else for (const example of p.examples) {
      if (example.length >= 5 && c.includes(example)) score = Math.max(score, 160 + example.length);
    }
    for (const rule of p.rules) {
      const found = rule.exec(c);
      if (found && found[0].length) score = Math.max(score, 70 + Math.min(70, found[0].length));
    }
    if (score < 0) continue;
    score += Number(p.priority || 0) * 2;
    if (score > bestScore) { best = p; bestScore = score; }
  }
  return best;
}

function create(options = {}) {
  const random = options.random || Math.random;
  const cycles = new Map();
  let last = null, lastScene = null;
  function reset() { cycles.clear(); last = null; lastScene = null; }
  function next(key, lengths) {
    let cycle = cycles.get(key);
    if (!cycle || cycle.cursor >= cycle.total) {
      cycle = makeCycle(lengths, random, cycle?.last); cycles.set(key, cycle);
    }
    // Advance modulo the capacity instead of multiplying a growing turn count.
    // Each integer stays below twice the capacity, even near the end of a cycle.
    const number = cycle.value;
    cycle.value = (cycle.value + cycle.stride) % cycle.total;
    const chosen = digits(number, lengths).map((digit, i) => cycle.orders[i][digit]);
    cycle.cursor++; cycle.last = chosen.join(':');
    return {chosen, number, count: cycle.cursor, total: cycle.total};
  }
  function reply(raw, opts = {}) {
    let p = typeof opts.pack === 'string' ? byId.get(opts.pack) : opts.pack;
    if (!p) p = match(raw, opts);
    if (!p) return null;
    // A short reply contains its substantive sentence and an invitation to continue.
    // It has its own smaller cycle; the full capacity is never claimed for short mode.
    const selectedSlots = opts.length === 'short' ? ['body', 'close'] : slots;
    const choice = next('reply:' + p.id + ':' + selectedSlots.join(':'), selectedSlots.map(s => p[s].length));
    const sentences = selectedSlots.map((s, i) => p[s][choice.chosen[i]]);
    const text = sentences.join(' ');
    last = {pack: p.id, label: p.label, intent: p.intent, turn: opts.turn || 0, variant: choice.number};
    return {text, intent: p.intent, pack: p.id, label: p.label, mode: p.mode, variant: choice.number,
      suggestions: (p.suggestions || []).slice(0, 4), keepLong: true, noTrim: true};
  }
  function continuation(raw, opts = {}) {
    if (!last || opts.turn - last.turn > 3) return null;
    const c = compact(raw), suggested = (byId.get(last.pack)?.suggestions || []).some(s => compact(s) === c);
    if (!suggested && !/^(?:조금더|더자세히|조금더자세히|예를들면|예를들어줘|다른예시|예시더|더구체적으로|그다음은|계속말해|계속해줘|좀더말해|다른관점|다른방법|또다른방법|한가지더|더얘기해줘|계속듣고싶어)$/.test(c)) return null;
    return reply(raw, {...opts, pack: last.pack});
  }
  function scene(genre, opts = {}) {
    if (!storyCapacity) return null;
    const choice = next('scene', storySlots.map(s => story[s].length));
    const parts = storySlots.map((s, i) => story[s][choice.chosen[i]]);
    const frames = {
      '관계': '두 사람의 관계에 초점을 둔다면, 같은 사건을 각자 다르게 받아들이게 해 보십시오.',
      '갈등': '갈등에 초점을 둔다면, 둘 중 누가 옳은지보다 양보하기 어려운 이유를 각각 정해 보십시오.',
      '미스터리': '미스터리에 초점을 둔다면, 발견한 사실과 인물이 짐작한 이유를 구별해 두십시오.',
      '일상': '일상에 초점을 둔다면, 사건의 규모보다 익숙한 습관 하나가 바뀌는 데 집중해 보십시오.'
    };
    const text = '가상 장면 제안' + (genre ? ' / ' + genre : '') + '\n\n' + parts[0] + '\n' + parts[1] +
      '\n\n' + parts[2] + '\n\n다음 행동의 갈림길\n' + parts[3] +
      (frames[genre] ? '\n\n' + frames[genre] : '') + '\n\n이 장면은 새 창작 소재이며, 상대 인물의 결정은 열어 두었습니다.';
    lastScene = {genre: genre || null, parts, variant: choice.number};
    last = null;
    return {text, ...lastScene, suggestions: ['다른 소재', '장소만 바꿔줘', '갈등만 바꿔줘', '관계 소재']};
  }
  function editScene(raw) {
    if (!lastScene) return null;
    const c = compact(raw);
    const which = /^(장소만바꿔줘|장소변경)$/.test(c) ? 0 : /^(갈등만바꿔줘|사건만바꿔줘|사건변경)$/.test(c) ? 1 : /^(물건만바꿔줘|단서만바꿔줘)$/.test(c) ? 2 : -1;
    if (which < 0) return null;
    const pool = story[storySlots[which]], old = pool.indexOf(lastScene.parts[which]);
    const offset = 1 + Math.floor(random() * (pool.length - 1));
    lastScene.parts[which] = pool[(old + offset) % pool.length];
    const p = lastScene.parts;
    return {text: '가상 장면 수정\n\n' + p[0] + '\n' + p[1] + '\n\n' + p[2] + '\n\n다음 행동의 갈림길\n' + p[3],
      ...lastScene, suggestions: ['다른 소재', '장소만 바꿔줘', '갈등만 바꿔줘', '물건만 바꿔줘']};
  }
  return {reply, match, continuation, scene, editScene, reset,
    inspect: () => ({last: last ? {...last} : null, cycles: cycles.size, scene: lastScene ? {genre: lastScene.genre, variant: lastScene.variant} : null})};
}
function stats() {
  return {packs: packs.length, fragments: packs.reduce((n, p) => n + slots.reduce((s, key) => s + p[key].length, 0), 0),
    completeReplies: packs.reduce((n, p) => n + p.capacity, 0),
    shortReplies: packs.reduce((n, p) => n + p.body.length * p.close.length, 0),
    sceneCombinations: storyCapacity, sceneFragments: storySlots.reduce((n, s) => n + story[s].length, 0),
    capacityDefinition: 'Distinct authored clause combinations within each topic; not independently authored answers or inference.'};
}
window.AGIRepertoire = {create, match, stats, catalog: () => packs.map(p => ({id:p.id, intent:p.intent, label:p.label, mode:p.mode, capacity:p.capacity, examples:p.prompts.slice()}))};
})();
