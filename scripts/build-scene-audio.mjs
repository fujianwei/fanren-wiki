import fs from 'node:fs';
import path from 'node:path';

// Reviewed story arcs. Each stage is intentionally independent of optional choices.
const arcs = {
  wanderer_debt: ['peace','peace','rival'], beast_bond: ['peace','wander','beast'],
  ancient_tomb: ['mystery','mystery','mystery'], sect_purge: ['mystery','mystery','rival'],
  mortal_kin: ['peace','farewell','farewell'], demonic_bargain: ['mystery','mystery','rival'],
  sword_grave: ['mystery','rival','peace'], pill_toxin: ['peace','mystery','peace'],
  array_legacy: ['mystery','rival','peace'], rival_brother: ['wander','rival','peace'],
  master_secret: ['mystery','mystery','farewell'], lost_soul: ['mystery','mystery','mystery'],
  merchant_ledger: ['wander','mystery','mystery'], border_war: ['rival','rival','rival'],
  false_accusation: ['mystery','mystery','farewell'], spirit_vein: ['wander','mystery','mystery'],
  ancient_artifact: ['mystery','mystery','mystery'], ascension_choice: ['mystery','farewell','wander'],
};
const overrides = {
  jd_015:'beast', zj_010:'peace', zj_011:'peace', lq_001:'peace', yy_001:'farewell',
  yy_006:'farewell', yy_013:'mystery', hs_006:'rival', hs_007:'rival', hs_011:'mystery',
  jd_011:'mystery', jd_012:'rival', yy_007:'rival', yy_009:'rival', yy_010:'rival',
  life_rival_challenge:'rival', life_old_teacher:'farewell', life_old_wound:'farewell',
  life_village_famine:'farewell', life_lonely_rain:'farewell', life_sea_storm:'mystery',
  life_sect_call:'rival', life_friend_wedding:'peace', life_quiet_years:'peace',
};
const cue = {peace:'good', wander:'transition', mystery:'magic', beast:'beast', rival:'sword', farewell:'page'};
const scenes = {};
const put = (file, mood, label, sound = cue[mood]) => { scenes['/game/scenes/'+file+'.webp'] = {mood,cue:sound,label}; };
const content = 'content/game';
for (const file of fs.readdirSync(content).filter(x=>x.startsWith('events-'))) {
  for (const event of JSON.parse(fs.readFileSync(path.join(content,file),'utf8'))) {
    const text = event.title+' '+event.description;
    const mood = overrides[event.id] ?? (event.category==='battle' ? (/妖兽|兽潮|妖狼/.test(text)?'beast':'rival')
      : event.category==='dungeon'||/心魔|走火入魔|禁书|禁术|骗局|反噬|被盗|背叛|天劫|副作用|药毒/.test(text)?'mystery'
      : /航|游历|远行|护送|探宝|地图/.test(text)?'wander':'peace');
    put('events/'+event.id,mood,event.title);
  }
}
for (const thread of JSON.parse(fs.readFileSync(content+'/fate-threads.json','utf8'))) {
  if (!arcs[thread.id]) throw new Error('Unreviewed story: '+thread.id);
  thread.stageTitles.forEach((label,i)=>put('fate/'+thread.id+'-'+(i+1),arcs[thread.id][i],label));
}
for (const [id,mood] of Object.entries({cultivate:'peace',roam:'wander',craft:'peace',sect:'mystery',bond:'peace',heal:'peace'})) put('focus/'+id,mood,id,id==='craft'?'magic':id==='heal'?'heal':cue[mood]);
for (const [id,mood] of Object.entries({longevity:'peace',revenge:'mystery',guard:'peace',freedom:'wander'})) put('opening/'+id,mood,id);
for (const id of ['natural','death_heart','death_break','death_battle','ascend_fail','ascend']) put('ending/'+id,id==='ascend'?'wander':'farewell',id,id==='ascend'?'breakthrough':'page');
const actual = fs.readdirSync('public/game/scenes',{recursive:true}).filter(x=>x.endsWith('.webp')).map(x=>'/game/scenes/'+x.replaceAll('\\','/')).sort();
if (actual.some(x=>!scenes[x]) || Object.keys(scenes).some(x=>!actual.includes(x))) throw new Error('Scene mapping does not match artwork');
fs.writeFileSync(content+'/scene-audio.json',JSON.stringify(Object.fromEntries(actual.map(key=>[key,scenes[key]])),null,2)+'\n');
console.log('Reviewed soundscapes: '+actual.length);
