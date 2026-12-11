const segmentPanel=document.createElement('section');segmentPanel.className='segment-panel';
segmentPanel.innerHTML='<h2>Element segments</h2><label>Number of segments<input id="segmentCount" type="number" min="1" value="2"></label><button id="divideSegments">Divide equally</button> <button id="joinSegments">Clear segments</button><label>Segment<select id="segmentList"></select></label><p id="segmentRange" class="hint"></p><label>Name<input id="segmentName" type="text" maxlength="40"></label><label>Last local LED<input id="segmentEnd" type="number" min="0"></label><label>Effect<select id="segmentEffect"><option>Inherit</option><option>Rainbow</option><option>Solid</option><option>Chase</option><option>Pulse</option><option>Twinkle</option><option>Gradient</option></select></label><label>Color<input id="segmentColor" type="color" value="#ff6535"></label><label>Speed<input id="segmentSpeed" type="range" min="1" max="100" value="35"></label><p class="hint">Ranges stay contiguous. Change a segment’s last LED to move the boundary with the next segment. Custom effects appear in Designer mode; Generate sketch applies them to the sketch. Inherit uses the main designer effect.</p>';
wirePanel.before(segmentPanel);
let selectedSegment=0,segmentElement=null;
function segmentsFor(e){
  if(!Array.isArray(e.segments)||!e.segments.length)return [{name:'Whole element',count:e.count,effect:'Inherit',color:'#ff6535',speed:35}];
  const result=[];let remaining=e.count;
  for(const segment of e.segments){if(!remaining)break;const n=Math.min(remaining,Math.max(1,Math.floor(segment.count)||1));result.push({...segment,count:n});remaining-=n;}
  if(remaining)result.at(-1).count+=remaining;e.segments=result;return result;
}
function segmentEntries(){let offset=0;const entries=[];for(const e of orderedElements()){let local=0;for(const s of segmentsFor(e)){entries.push({element:e,segment:s,start:offset+local,localStart:local,end:offset+local+s.count});local+=s.count;}offset+=e.count;}return entries;}
function validateSegments(items){for(const e of items){if(e.segments===undefined)continue;if(!Array.isArray(e.segments)||!e.segments.length||e.segments.length>e.count)throw Error('Invalid segments');let sum=0;for(const s of e.segments){if(!s||typeof s.name!=='string'||s.name.length>40||!Number.isInteger(s.count)||s.count<1||!['Inherit',...effects].includes(s.effect)||!/^#[0-9a-f]{6}$/i.test(s.color)||!Number.isFinite(s.speed)||s.speed<1||s.speed>100)throw Error('Invalid segment settings');sum+=s.count;}if(sum!==e.count)throw Error('Segment ranges must match element LED count');}}
const previousWiringValidation=validateWiring;validateWiring=(items,edges)=>{previousWiringValidation(items,edges);validateSegments(items)};
function segmentSync(){
  for(const e of elements)segmentsFor(e);const e=chosen();
  for(const id of ['segmentCount','divideSegments','joinSegments','segmentList','segmentName','segmentEnd','segmentEffect','segmentColor','segmentSpeed'])$(id).disabled=!e;
  if(!e){$('segmentList').replaceChildren();$('segmentRange').textContent='Select an element to edit its segments.';return}
  if(segmentElement!==e.id){selectedSegment=0;segmentElement=e.id;}
  const segments=segmentsFor(e);selectedSegment=Math.min(selectedSegment,segments.length-1);const s=segments[selectedSegment];
  $('segmentCount').max=e.count;if(Number($('segmentCount').value)>e.count)$('segmentCount').value=e.count;
  $('segmentList').replaceChildren(...segments.map((s,i)=>new Option(`${i+1}. ${s.name} · ${s.count} LEDs`,i)));$('segmentList').value=selectedSegment;
  const entry=segmentEntries().filter(x=>x.element.id===e.id)[selectedSegment];
  $('segmentRange').textContent=`Local ${entry.localStart}–${entry.localStart+s.count-1} · sketch leds[${entry.start}..${entry.end-1}]`;
  $('segmentName').value=s.name;$('segmentEnd').value=entry.localStart+s.count-1;$('segmentEnd').min=entry.localStart;$('segmentEnd').max=selectedSegment<segments.length-1?entry.localStart+s.count+segments[selectedSegment+1].count-2:e.count-1;$('segmentEnd').disabled=selectedSegment===segments.length-1;
  $('segmentEffect').value=s.effect;$('segmentColor').value=s.color;$('segmentSpeed').value=s.speed;
}
const beforeSegmentSync=sync;sync=()=>{beforeSegmentSync();segmentSync()};
$('segmentList').onchange=()=>{selectedSegment=Number($('segmentList').value);segmentSync()};
$('divideSegments').onclick=()=>{const e=chosen(),n=Number($('segmentCount').value);if(!e||!Number.isInteger(n)||n<1||n>e.count)return;e.segments=Array.from({length:n},(_,i)=>({name:'Segment '+(i+1),count:Math.floor(e.count/n)+(i<e.count%n?1:0),effect:'Inherit',color:$('color').value,speed:Number($('speed').value)}));selectedSegment=0;sync();setMode('designer')};
$('joinSegments').onclick=()=>{const e=chosen();if(e){delete e.segments;selectedSegment=0;sync()}};
function editableSegment(){const e=chosen();if(!e)return null;if(!e.segments)e.segments=segmentsFor(e).map(s=>({...s}));return e.segments[selectedSegment]}
for(const [id,key] of [['segmentName','name'],['segmentEffect','effect'],['segmentColor','color'],['segmentSpeed','speed']])$(id).onchange=()=>{const s=editableSegment();if(!s)return;s[key]=id==='segmentSpeed'?Math.max(1,Math.min(100,Number($(id).value)||35)):$(id).value.slice(0,id==='segmentName'?40:100);if(['segmentEffect','segmentColor','segmentSpeed'].includes(id))setMode('designer');sync();};
$('segmentColor').oninput=$('segmentColor').onchange;$('segmentSpeed').oninput=$('segmentSpeed').onchange;
$('segmentEnd').oninput=$('segmentEnd').onchange=()=>{const e=chosen(),s=editableSegment();if($('segmentEnd').value===''||!s||selectedSegment>=e.segments.length-1)return;const start=e.segments.slice(0,selectedSegment).reduce((n,s)=>n+s.count,0),next=e.segments[selectedSegment+1],end=Number($('segmentEnd').value);if(!Number.isInteger(end))return sync();const n=Math.max(1,Math.min(s.count+next.count-1,end-start+1));next.count+=s.count-n;s.count=n;sync()};
const duplicateBeforeSegments=$('duplicate').onclick;$('duplicate').onclick=()=>{const original=chosen();duplicateBeforeSegments();const copy=chosen();if(original&&copy!==original&&original.segments)copy.segments=original.segments.map(s=>({...s}));sync()};
function segmentHue(color){const [r,g,b]=color.match(/\w\w/g).map(x=>parseInt(x,16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;if(!d)return 0;return ((max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)/6+1)%1;}
function segmentRGB(s,i,time){const color=s.color.match(/\w\w/g).map(x=>parseInt(x,16)),phase=time*s.speed/35;
  if(s.effect==='Rainbow')return rgb((segmentHue(s.color)+i/s.count+phase*.08)%1);
  if(s.effect==='Gradient')return color.map((v,k)=>v*(.2+.8*i/Math.max(1,s.count-1)));
  let level=1;if(s.effect==='Pulse')level=.15+.85*(Math.sin(phase*3)+1)/2;
  if(s.effect==='Chase')level=Math.exp(-((i-phase*15+s.count*100)%s.count)/5);
  if(s.effect==='Twinkle')level=Math.pow((Math.sin(i*123.45+phase*(2+i%3))+1)/2,20);
  return color.map(v=>v*level);
}
let renderedSegmentEntries=[];
const beforeSegmentColor=colorAt;colorAt=(i,n)=>{const entry=renderedSegmentEntries.find(x=>i>=x.start&&i<x.end);if(!entry||entry.segment.effect==='Inherit')return beforeSegmentColor(i,n);let c=segmentRGB(entry.segment,i-entry.start,t);if($('buttonReactive').checked&&buttonDown)c=[c[2],c[0],c[1]];if($('audioReactive').checked)c=c.map(v=>v*micLevel/1023);return c;};
const beforeSegmentDraw=draw;draw=now=>{renderedSegmentEntries=segmentEntries();beforeSegmentDraw(now);const e=chosen();if(!e||!e.segments)return;const pts=points(e);ctx.save();ctx.shadowBlur=0;ctx.font=`${12/view.zoom}px Segoe UI`;for(const [i,entry] of renderedSegmentEntries.filter(x=>x.element.id===e.id).entries()){const p=pts[entry.localStart];ctx.strokeStyle='#80d8ff';ctx.lineWidth=2/view.zoom;ctx.beginPath();ctx.arc(p.x,p.y,8/view.zoom,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#80d8ff';ctx.fillText('S'+(i+1),p.x+10/view.zoom,p.y+15/view.zoom);}ctx.restore();};
const beforeSegmentGenerate=generated;
generated=()=>{
  const entries=segmentEntries();if(!elements.some(e=>e.segments))return beforeSegmentGenerate();
  const code=beforeSegmentGenerate(),prefix=code.slice(0,code.indexOf('void loop()'));
  const blocks=entries.map(({segment:s,start,end})=>{
    if(s.effect==='Inherit')s={...s,effect,color:$('color').value,speed:Number($('speed').value)};
    const c=s.color.match(/\w\w/g).map(x=>parseInt(x,16)),phase=`millis() / ${Math.max(1,Math.round(3500/s.speed))}`;
    let expression=`CRGB(${c})`;
    if(s.effect==='Rainbow')expression=`CHSV(${Math.round(segmentHue(s.color)*255)} + ${phase} + (i - ${start}) * 7, 240, 255)`;
    else if(s.effect==='Gradient')expression=`CRGB(${c.map(v=>`${v} * (51 + (i - ${start}) * 204 / ${Math.max(1,end-start-1)}) / 255`).join(', ')})`;
    else if(['Pulse','Chase','Twinkle'].includes(s.effect)){const level=s.effect==='Twinkle'?'(random16(256) < 12 ? 255 : 0)':`sin8(${phase}${s.effect==='Chase'?` + (i - ${start}) * 16`:''})`;expression=`CRGB(${c.map(v=>`${v} * level / 255`).join(', ')})`;return `  // Element range ${start}..${end-1}\n  for (int i = ${start}; i < ${end}; i++) {\n    int level = ${level};\n    leds[i] = ${expression};\n  }`;}
    return `  // Element range ${start}..${end-1}\n  for (int i = ${start}; i < ${end}; i++) {\n    leds[i] = ${expression};\n  }`;
  });return prefix+'void loop() {\n'+blocks.join('\n')+'\n  hue++;\n  FastLED.show();\n  delay(20);\n}\n';
};
sync();
