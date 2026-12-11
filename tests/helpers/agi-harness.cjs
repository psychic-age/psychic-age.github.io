'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

// Run the production routing/knowledge code against the real archive data.
// The excluded portion mounts the UI; no reimplementation of response logic.
function createHarness() {
  const html = read('index.html');
  const sandbox = {window:{}, document:{getElementById:()=>null}, console};
  vm.createContext(sandbox);
  const run = (source, filename) => vm.runInContext(source, sandbox, {filename});
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const archive = scripts.find(s => s.includes('window.OrganizationArchive='));
  if (!archive) throw Error('Organization archive script missing');
  run(archive, 'OrganizationArchive');
  for (const file of ['press-early.js','press-middle.js','press-late.js']) run(read('assets/'+file), file);
  for (const name of ['groups','overviewText','specialRecords','timelineEvents']) {
    const match = html.match(new RegExp('const '+name+'=(\\[[^\\n]*\\]);'));
    if (!match) throw Error('Archive constant missing: '+name);
    run('const '+name+'='+match[1]+';', name);
  }
  run('const historicalNews=[...PRESS_EARLY,...PRESS_MIDDLE,...PRESS_LATE]; const historicalNewsById=new Map(historicalNews.map(a=>[a.id,a])); const historicalNewsByArt=new Map(historicalNews.map(a=>[a.art,a]));','news');
  const indexStart = html.indexOf('const all=[];');
  const indexEnd = html.indexOf('function childrenOf', indexStart);
  run(html.slice(indexStart,indexEnd), 'archive-index');
  for (const file of ['agi-knowledge.js','agi-dialogue.js','agi-persona.js','agi-social-data.js','agi-activities.js',
    'agi-workshop-data.js','agi-workshop.js','agi-replies-social.js','agi-replies-creative.js','agi-replies-playful.js','agi-scenes-extra.js','agi-repertoire.js','agi-social-engine.js']) {
    run(read('assets/'+file), file);
  }
  const bot=read('assets/mewbot.js');
  run(bot.slice(bot.indexOf('const byId='),bot.indexOf('const log=')), 'mewbot-routing.js');
  const harness=run(`({
    run(q){const r=window.AGIPersona.messageText(choose(q)); rememberReply(q,r); return r;},
    reset(){state.last=null;state.lastTopic=null;state.question='';state.quiz=null;state.nickname=null;state.turns=[];state.seen.clear();state.detailIndex=0;socialEngine.reset();},
    inspect:()=>socialEngine.inspect(), stats:()=>socialEngine.getStats(),
    repertoire:window.AGIRepertoire, persona:window.AGIPersona, packs:window.AGI_REPLY_PACKS, scene:window.AGI_STORY_DECK
  })`,'harness');
  return harness;
}
module.exports = {createHarness,root,read};
