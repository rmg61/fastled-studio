// Workspace editing and the in-app sketch workflow.
canvas.tabIndex=0;
canvas.setAttribute('aria-label','LED workspace. Click an element to select, drag to move, drag a corner to resize, or press Delete to remove.');
const workspaceTools=document.createElement('div');
workspaceTools.className='workspace-tools';
workspaceTools.innerHTML='<button id="newSketch">New sketch</button><button id="showSketch">Open editor</button><button id="simulate" class="primary">Run simulation</button><span id="previewMode">Designer preview</span>';
canvas.before(workspaceTools);
const editor=$('sketchPanel');
const sketchDock=document.createElement('section');sketchDock.id='sketchDock';sketchDock.className='sketch-dock';
sketchDock.setAttribute('aria-label','Active sketch');
document.querySelector('.workspace').append(sketchDock);sketchDock.append(editor);editor.hidden=false;
editor.querySelector('h2').textContent='Active sketch';
$('run').textContent='Run simulation · Ctrl+Enter';
const editorHint=document.createElement('p');editorHint.className='hint';
editorHint.textContent='Write or paste your sketch here, then Run simulation to see it on the workspace above. NUM_LEDS should match your layout; use Update LED count after adding or removing elements.';
$('code').before(editorHint);
const countButton=document.createElement('button');countButton.id='updateSketchCount';countButton.textContent='Update LED count';$('run').after(countButton);
countButton.onclick=()=>{const code=$('code').value;if(!/^\s*#define\s+NUM_LEDS\s+\d+/m.test(code))return status('Add a numeric #define NUM_LEDS to use Update LED count.');$('code').value=code.replace(/^(\s*#define\s+NUM_LEDS\s+)\d+/m,(_,prefix)=>prefix+Math.max(1,total()));status('Sketch LED count updated. Run simulation to apply.');};
const sizeField=document.createElement('label');sizeField.innerHTML='Size in workspace units<input id="sizeNumber" type="number" min="1" max="800" step="1" value="270">';$('size').closest('label').after(sizeField);
const selectionInfo=document.createElement('p');selectionInfo.id='selectionInfo';selectionInfo.className='selection-info';$('elementList').closest('label').after(selectionInfo);
panel.querySelector('.hint').textContent='Click an element to highlight it. Drag to move; drag a highlighted corner to resize. Press Delete to remove the selection. Size is length for strips, diameter for rings, and outer span for squares/matrices. LED indices follow element order.';
const baseSync=sync;
sync=()=>{baseSync();const e=chosen();$('sizeNumber').disabled=!e;$('remove').disabled=!e;$('duplicate').disabled=!e;if(e){$('sizeNumber').value=Math.round(e.size);selectionInfo.textContent=`Selected: ${e.type} · ${e.count} LEDs · size ${Math.round(e.size)}`}else selectionInfo.textContent='No selection. Click an element on the workspace.';};
$('sizeNumber').oninput=()=>{const e=chosen(),v=Number($('sizeNumber').value);if(e&&Number.isFinite(v)&&v>=1&&v<=800){e.size=v;$('size').value=v;selectionInfo.textContent=`Selected: ${e.type} · ${e.count} LEDs · size ${Math.round(e.size)}`;}};
$('sizeNumber').onchange=sync;
$('size').oninput=$('size').onchange;
$('rotation').oninput=$('rotation').onchange;
function removeSelected(){const e=chosen();if(!e)return;elements=elements.filter(x=>x.id!==selected);selected=null;drag=null;sync();status(`${e.type} removed. ${total()} LEDs remain. Sketch count follows the layout automatically.`);}
$('remove').onclick=removeSelected;
function editable(target){return target?.isContentEditable||!!target?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]');}
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key==='Enter'){ev.preventDefault();setMode('sketch');run();return}if(ev.key==='Delete'&&!editable(ev.target)&&chosen()){ev.preventDefault();removeSelected();}if(ev.key==='Escape'&&!editable(ev.target)){selected=null;drag=null;sync();}});
function bounds(e){const pts=points(e);const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);return {left:Math.min(...xs)-16,right:Math.max(...xs)+16,top:Math.min(...ys)-16,bottom:Math.max(...ys)+16};}
function corners(b){return [{x:b.left,y:b.top},{x:b.right,y:b.top},{x:b.right,y:b.bottom},{x:b.left,y:b.bottom}];}
function inside(p,b){return p.x>=b.left&&p.x<=b.right&&p.y>=b.top&&p.y<=b.bottom;}
function handleAt(p,e){return e&&corners(bounds(e)).some(q=>Math.hypot(p.x-q.x,p.y-q.y)<18);}
function itemAt(p){
  // Filled areas of rings, squares and matrices can be selected, as well as LED points.
  for(const e of [...elements].reverse()){
    const a=-e.rotation*Math.PI/180,dx=p.x-e.x,dy=p.y-e.y;
    const local={x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)};
    if(e.type==='led'&&Math.hypot(local.x,local.y)<=20)return e;
    if(e.type==='ring'&&Math.hypot(local.x,local.y)<=e.size/2+16)return e;
    if(e.type==='square'&&Math.abs(local.x)<=e.size/2+16&&Math.abs(local.y)<=e.size/2+16)return e;
    if(e.type==='strip'&&Math.abs(local.x)<=e.size/2+16&&Math.abs(local.y)<=18)return e;
    if(e.type==='matrix'){
      const pts=points({...e,x:0,y:0,rotation:0});
      if(inside(local,{left:Math.min(...pts.map(q=>q.x))-16,right:Math.max(...pts.map(q=>q.x))+16,top:Math.min(...pts.map(q=>q.y))-16,bottom:Math.max(...pts.map(q=>q.y))+16}))return e;
    }
  }
}
canvas.onpointerdown=ev=>{if(ev.button!==0)return;canvas.focus({preventScroll:true});const p=pos(ev),e=chosen();if(handleAt(p,e)){drag={kind:'resize',size:e.size,distance:Math.max(1,Math.hypot(p.x-e.x,p.y-e.y))};canvas.setPointerCapture(ev.pointerId);return}const hit=itemAt(p);selected=hit?.id??null;drag=hit?{kind:'move',x:p.x-hit.x,y:p.y-hit.y}:null;if(drag)canvas.setPointerCapture(ev.pointerId);sync();};
canvas.onpointermove=ev=>{const p=pos(ev),e=chosen();if(!drag||!e){canvas.style.cursor=handleAt(p,e)?'nwse-resize':itemAt(p)?'move':'default';return}if(drag.kind==='resize'){e.size=Math.round(Math.max(1,Math.min(800,drag.size*Math.hypot(p.x-e.x,p.y-e.y)/drag.distance)));sync();}else{e.x=Math.max(0,Math.min(1000,p.x-drag.x));e.y=Math.max(0,Math.min(600,p.y-drag.y));}};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;canvas.style.cursor='default'};
canvas.onlostpointercapture=()=>drag=null;
const baseDraw=draw;
draw=now=>{baseDraw(now);const e=chosen();if(!e)return;const b=bounds(e);ctx.save();ctx.shadowBlur=0;ctx.fillStyle='#b0ef7f12';ctx.fillRect(b.left,b.top,b.right-b.left,b.bottom-b.top);ctx.strokeStyle='#bbff83';ctx.lineWidth=2;ctx.setLineDash([7,4]);ctx.strokeRect(b.left,b.top,b.right-b.left,b.bottom-b.top);ctx.setLineDash([]);for(const p of corners(b)){ctx.fillStyle='#c4ff96';ctx.fillRect(p.x-7,p.y-7,14,14);ctx.strokeStyle='#14220d';ctx.strokeRect(p.x-7,p.y-7,14,14);}ctx.font='14px Segoe UI';ctx.fillStyle='#ceffac';ctx.fillText(`${e.type} · ${Math.round(e.size)} units`,b.left,Math.max(17,b.top-12));ctx.restore();};
const baseSetMode=setMode;
setMode=m=>{baseSetMode(m);editor.hidden=false;$('previewMode').textContent=m==='sketch'?'Sketch simulation':'Designer preview';};
const baseRun=run;
run=()=>{if(total()===0){status('Add at least one LED element before running your sketch.');return}setMode('sketch');baseRun();};
$('run').onclick=$('simulate').onclick=()=>run();
$('showSketch').onclick=()=>{setMode('sketch');$('code').focus({preventScroll:true});};
$('newSketch').onclick=()=>{$('code').value=`#include <FastLED.h>
#define NUM_LEDS ${Math.max(1,total())}
#define DATA_PIN 5
CRGB leds[NUM_LEDS];
uint8_t hue = 0;

void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(255);
}

void loop() {
  fill_rainbow(leds, NUM_LEDS, hue++, 7);
  FastLED.show();
  delay(20);
}
`;setMode('sketch');stopWorker();frames=[];status('New sketch ready. Edit it below, then Run simulation.');$('code').focus({preventScroll:true});};
$('code').addEventListener('input',()=>{if(mode==='sketch')status('Sketch edited. Run simulation to apply changes.');});
sync();
