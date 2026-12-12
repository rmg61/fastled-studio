// NUM_LEDS is the total length of the simulated data chain.
const countNote=document.createElement('p');countNote.id='sketchCountNote';countNote.className='hint';countNote.setAttribute('role','status');$('code').before(countNote);
countNote.textContent='Changing numeric #define NUM_LEDS updates the layout. The selected element absorbs the change first; other elements adjust only if needed. Individual LEDs stay at one.';
function sketchLEDCount(code){
  const source=code.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
  const definitions=[...source.matchAll(/^\s*#define\s+NUM_LEDS\s+([^\n]+)$/gm)];
  if(definitions.length!==1||!/^\d+\s*$/.test(definitions[0][1]))throw Error('Use one numeric #define NUM_LEDS, for example #define NUM_LEDS 60.');
  const n=Number(definitions[0][1]);if(!Number.isInteger(n)||n<1||n>4096)throw Error('NUM_LEDS must be between 1 and 4096.');return n;
}
function applySketchLEDCount(){
  let n;try{n=sketchLEDCount($('code').value)}catch(e){countNote.textContent=e.message;return false}
  if(n===total()){countNote.textContent=`Sketch and layout match: ${n} LEDs.`;return true}
  if(elements.length===0){if(n>1024){countNote.textContent='Add more elements first: each strip, ring, square or matrix supports up to 1024 LEDs.';return false}elements.push({id:nextId++,type:'strip',count:n,x:500,y:300,size:350,rotation:0,width:10});selected=elements.at(-1).id;sync();countNote.textContent=`Created a ${n}-LED strip from NUM_LEDS.`;return true;}
  const candidates=elements.filter(e=>e.type!=='led');
  const capacity=candidates.length*1024+elements.length-candidates.length;
  if(n<elements.length||n>capacity){countNote.textContent=`This layout supports ${elements.length}–${capacity} LEDs. Add or remove elements to use NUM_LEDS ${n}.`;return false}
  // Plan before changing anything; no objects, positions, or wires are removed.
  const order=[...candidates].sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
  const counts=new Map(elements.map(e=>[e.id,e.count]));let remaining=n-total();
  for(const e of order){const delta=remaining>0?Math.min(remaining,1024-e.count):Math.max(remaining,1-e.count);counts.set(e.id,e.count+delta);remaining-=delta;if(!remaining)break;}
  if(remaining){countNote.textContent='Could not fit NUM_LEDS into this layout.';return false}
  for(const e of elements)e.count=counts.get(e.id);sync();
  countNote.textContent=`NUM_LEDS applied: ${n} LEDs across ${elements.length} elements.`;return true;
}
let countEditTimer=null;
$('code').addEventListener('input',()=>{clearTimeout(countEditTimer);countEditTimer=setTimeout(applySketchLEDCount,400)});
$('code').addEventListener('change',()=>{clearTimeout(countEditTimer);applySketchLEDCount()});
const countBaseRun=run;
run=()=>{clearTimeout(countEditTimer);if(!applySketchLEDCount())return;countBaseRun()};
$('run').onclick=$('simulate').onclick=()=>run();
const countBaseImport=$('import').onchange;
$('import').onchange=async ev=>{await countBaseImport(ev);applySketchLEDCount()};
const countBaseUpdate=countButton.onclick;
countButton.onclick=()=>{countBaseUpdate();applySketchLEDCount()};
let previousLayoutTotal=total(),layoutRunTimer=null;
const countBaseSync=sync;
sync=()=>{
  countBaseSync();const n=total();if(n===previousLayoutTotal)return;previousLayoutTotal=n;
  const code=$('code').value;
  if(/^\s*#define\s+NUM_LEDS\s+\d+/m.test(code)){
    $('code').value=code.replace(/^(\s*#define\s+NUM_LEDS\s+)\d+/m,(_,prefix)=>prefix+n);
    countNote.textContent=n?`Layout and sketch updated: ${n} LEDs.`:'Layout and NUM_LEDS are now 0. Place an LED to run a simulation.';
    clearTimeout(layoutRunTimer);
    if(mode==='sketch'&&worker){if(n===0){stopWorker();frames=[];}else layoutRunTimer=setTimeout(()=>run(),250);}
  }else countNote.textContent=`Layout has ${n} LEDs. Add a numeric #define NUM_LEDS to keep your sketch synchronized.`;
};
editorHint.textContent='Editing numeric #define NUM_LEDS updates the layout. Adding, duplicating, resizing LED counts, or deleting elements updates NUM_LEDS automatically. A running sketch restarts with the new total.';
