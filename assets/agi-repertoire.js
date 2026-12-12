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
  // Track the response cycle without storing every possible combination.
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
  let last = null;
  function reset() { cycles.clear(); last = null; }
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
  return {reply, match, continuation, reset,
    inspect: () => ({last: last ? {...last} : null, cycles: cycles.size})};
}
function stats() {
  return {packs: packs.length, fragments: packs.reduce((n, p) => n + slots.reduce((s, key) => s + p[key].length, 0), 0),
    completeReplies: packs.reduce((n, p) => n + p.capacity, 0),
    shortReplies: packs.reduce((n, p) => n + p.body.length * p.close.length, 0),
    capacityDefinition: 'Distinct authored clause combinations within each topic; not independently authored answers or inference.'};
}
window.AGIRepertoire = {create, match, stats, catalog: () => packs.map(p => ({id:p.id, intent:p.intent, label:p.label, mode:p.mode, capacity:p.capacity, examples:p.prompts.slice()}))};
})();

