const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
require('../docs/v2/light-language.js');const L=global.LightScript;
const layout=[{id:10,count:6},{id:20,count:4}];
const source=`target "Top" = element 10 leds 0 to 2
target "Bottom" = element 10 leds 3 to 5
target "Tail" = element 20 leds 0 to 3

scene "Calm"
  "Top": breathe blue every 3 seconds
  "Bottom": rainbow clockwise over 6 seconds
  "Tail": solid #00ff00

scene "Party"
  "Top": chase gold counterclockwise over 1 second
  "Bottom": sparkle white every 2 seconds

sequence "Show"
  play "Calm" for 8 seconds
  play "Party" for 4 seconds
  repeat

start "Show"
when button pressed
  play "Party" for 5 seconds
  return to previous scene
brightness 100%
`;
const reversed=L.parse(source.replace('breathe blue every 3 seconds','gradient blue counterclockwise every 3 seconds'),layout);assert.equal(L.parse(L.serialize(reversed),layout).scenes[0].actions[0].direction,-1);
const p=L.parse(source,layout);assert.equal(p.targets.length,3);assert.equal(L.serialize(L.parse(L.serialize(p),layout)),L.serialize(p));
const ordered=[layout[1],layout[0]];assert.deepEqual(L.ranges(p,ordered).map(t=>t.start),[4,7,0]);
let r=L.runtime(p);assert.equal(L.advance(r,0,false).name,'Calm');assert.equal(L.advance(r,9,false).name,'Party');assert.equal(L.advance(r,13,false).name,'Calm');
r=L.runtime(p);assert.equal(L.advance(r,2,true).name,'Party');assert.equal(L.advance(r,4,true).elapsed,2);const resumed=L.advance(r,7,false);assert.equal(resumed.name,'Calm');assert.equal(resumed.elapsed,2);assert.equal(L.advance(r,8,true).name,'Party');
const frames=L.render(p,ordered,{name:'Calm',elapsed:0},1023);assert.equal(frames.length,10);assert.deepEqual(frames[0],[0,255,0]);assert(frames.every(c=>c.length===3&&c.every(v=>Number.isInteger(v)&&v>=0&&v<=255)));
const mic=L.parse(source.replace('brightness 100%','brightness follows microphone level'),layout);assert(L.render(mic,ordered,{name:'Calm',elapsed:1},0).every(c=>c.every(v=>v===0)));
assert.equal(L.render(p,ordered,{name:'Party',elapsed:1},1023)[0][1],0); // Unspecified Tail is off.
for(const effect of L.EFFECTS)for(const direction of [1,-1])for(const time of [0,.25,3,30])assert(L.sample({effect,color:'#a040ff',period:3,direction},1,6,time).every(x=>Number.isInteger(x)&&x>=0&&x<=255));
for(const [old,replacement]of [['breathe blue every 3 seconds','teleport blue'],['element 10 leds 0 to 2','element 10 leds 0 to 99'],['element 10 leds 3 to 5','element 10 leds 2 to 5'],['start "Show"','start "Missing"'],['brightness 100%','brightness 101%']])assert.throws(()=>L.parse(source.replace(old,replacement),layout));
assert.throws(()=>L.parse(source.replace('  return to previous scene',''),layout));assert.throws(()=>L.parse(source+'\nstart "Calm"',layout));
const cpp=L.cpp(p,ordered,{brightness:180});assert(cpp.includes('#define NUM_LEDS 10'));assert(cpp.includes('{4, 3}'));assert(cpp.includes('paused += 5000UL'));assert(cpp.includes('FastLED.addLeds<WS2812B'));assert(cpp.includes('void setup()'));assert(cpp.includes('void loop()'));
fs.mkdirSync('work/lightscript',{recursive:true});fs.writeFileSync('work/lightscript/LightScript.ino',cpp);
console.log('LightScript checks passed: parsing, round trip, wiring indices, timed scenes, repeat, button interruption/resume, mic, omitted targets, effect bounds, errors and C++ generation.');
