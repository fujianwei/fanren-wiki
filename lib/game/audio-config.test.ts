import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { CUES, MUSIC, cueForAction, isBeastEncounter, parseAudioPreferences, soundForScene } from "./audio-config";
import mapping from "@/content/game/scene-audio.json";
import assets from "@/public/audio/manifest.json";

test("every shipped scene has an explicit valid soundtrack and cue",()=>{
  const root=path.join(process.cwd(),"public/game/scenes");
  const paths=fs.readdirSync(root,{recursive:true}).map(String).filter(file=>file.endsWith(".webp")).map(file=>"/game/scenes/"+file.replaceAll("\\","/")).sort();
  expect(Object.keys(mapping).sort()).toEqual(paths);
  for(const scene of paths){const sound=soundForScene(scene);expect(MUSIC).toHaveProperty(sound.mood);expect(CUES).toContain(sound.cue);}
});
test("friendly beasts, attacks, debts, and endings keep distinct emotional context",()=>{
  const scene=(file:string)=>soundForScene('/game/scenes/'+file+'.webp').mood;
  expect(scene('events/lq_005')).toBe('beast');
  expect(scene('events/lq_012')).toBe('rival');
  expect(scene('events/zj_010')).toBe('peace');
  expect(scene('events/zj_011')).toBe('peace');
  expect(scene('fate/beast_bond-1')).toBe('peace');
  expect(scene('fate/beast_bond-3')).toBe('beast');
  expect(scene('fate/wanderer_debt-2')).toBe('peace');
  expect(scene('fate/wanderer_debt-3')).toBe('rival');
  expect(scene('ending/natural')).toBe('farewell');
  expect(scene('ending/ascend')).toBe('wander');
});
test("all referenced assets exist, retain provenance, and match recorded hashes",()=>{
  const files=[...Object.values(MUSIC).map(track=>track.file+'.mp3'),...CUES.map(cue=>cue+'.wav')];
  expect(assets.map(asset=>asset.file).sort()).toEqual(files.sort());
  for(const asset of assets){
    const bytes=fs.readFileSync(path.join(process.cwd(),'public/audio',asset.file));
    expect(bytes.length).toBe(asset.bytes);
    expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe(asset.sha256);
    expect(asset.license).toBe('CC0-1.0');expect(asset.author).toBeTruthy();expect(asset.source).toMatch(/^https:\/\//);
  }
});
test("stored preferences cannot autoplay by default or create invalid gain values",()=>{
  expect(parseAudioPreferences(null).enabled).toBe(false);
  expect(parseAudioPreferences({volume:Infinity}).volume).toBe(0.45);
  expect(parseAudioPreferences({volume:-9}).volume).toBe(0);
  expect(parseAudioPreferences({volume:9}).volume).toBe(1);
  expect(parseAudioPreferences({music:false,effects:true}).music).toBe(false);
  expect(isBeastEncounter('嗜血妖狼')).toBe(true);expect(isBeastEncounter('劫道散修')).toBe(false);
  expect(cueForAction('heal')).toBe('heal');expect(cueForAction('fight')).toBe('swing');
});
