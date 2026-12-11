const rotationField=document.createElement('label');rotationField.innerHTML='Angle (degrees)<input id="angleNumber" type="number" step="0.1" value="0">';$('rotation').closest('label').after(rotationField);
$('rotation').step='0.1';
function normalizeAngle(value){return ((value%360)+360)%360;}
function setElementAngle(value){const e=chosen();if(!e||!Number.isFinite(value))return;e.rotation=Math.round(normalizeAngle(value)*10)/10;sync();}
$('angleNumber').oninput=()=>{if($('angleNumber').value!=='')setElementAngle(Number($('angleNumber').value))};$('angleNumber').onchange=sync;
$('rotation').oninput=$('rotation').onchange=()=>setElementAngle(Number($('rotation').value));
const rotationSync=sync;sync=()=>{rotationSync();const e=chosen();$('angleNumber').disabled=!e;$('rotation').disabled=!e;if(e){$('angleNumber').value=e.rotation;$('rotation').value=e.rotation}};
function rotationHandle(e){const angle=e.rotation*Math.PI/180,r=e.type==='led'?40:e.type==='strip'?55:e.size/2+42;return {x:e.x+Math.sin(angle)*r,y:e.y-Math.cos(angle)*r,r};}
let rotationGesture=null;
const rotationDown=canvas.onpointerdown,rotationMove=canvas.onpointermove,rotationUp=canvas.onpointerup;
canvas.onpointerdown=ev=>{const e=chosen(),p=pos(ev);if(ev.button===0&&e&&!panMode&&!spaceDown&&!placingLED&&!wiringMode){const h=rotationHandle(e);if(Math.hypot(p.x-h.x,p.y-h.y)<18/view.zoom){canvas.focus({preventScroll:true});canvas.setPointerCapture(ev.pointerId);rotationGesture={id:ev.pointerId,angle:e.rotation,pointer:Math.atan2(p.y-e.y,p.x-e.x),element:e.id};return}}rotationDown(ev)};
canvas.onpointermove=ev=>{if(rotationGesture){const e=elements.find(x=>x.id===rotationGesture.element);if(!e){rotationGesture=null;return}const p=pos(ev),delta=(Math.atan2(p.y-e.y,p.x-e.x)-rotationGesture.pointer)*180/Math.PI;let angle=rotationGesture.angle+delta;if(ev.shiftKey)angle=Math.round(angle/15)*15;e.rotation=Math.round(normalizeAngle(angle)*10)/10;sync();canvas.style.cursor='grabbing';return}rotationMove(ev)};
canvas.onpointerup=canvas.onpointercancel=()=>{rotationGesture=null;rotationUp()};canvas.addEventListener('lostpointercapture',()=>rotationGesture=null);
const rotationDraw=draw;draw=now=>{rotationDraw(now);const e=chosen();if(!e)return;const h=rotationHandle(e),a=e.rotation*Math.PI/180;ctx.save();ctx.shadowBlur=0;ctx.lineWidth=1.5/view.zoom;ctx.strokeStyle='#ffcf77';ctx.beginPath();ctx.moveTo(h.x-Math.sin(a)*22/view.zoom,h.y+Math.cos(a)*22/view.zoom);ctx.lineTo(h.x,h.y);ctx.stroke();ctx.fillStyle='#14212b';ctx.beginPath();ctx.arc(h.x,h.y,10/view.zoom,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffcf77';ctx.font=`${12/view.zoom}px Segoe UI`;ctx.fillText('↻',h.x-5/view.zoom,h.y+4/view.zoom);ctx.fillText(e.rotation+'°',h.x+15/view.zoom,h.y+4/view.zoom);ctx.restore();};
panel.querySelector('.hint').textContent='Drag to move; drag a green corner to resize. Drag the gold rotation handle for a free angle (hold Shift for 15° steps), or enter an exact angle. Delete removes the selection.';
sync();
