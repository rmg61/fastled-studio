const zoomTools=document.createElement('div');zoomTools.className='zoom-tools';
zoomTools.innerHTML='<button id="zoomOut" aria-label="Zoom out">−</button><output id="zoomValue" aria-label="Workspace zoom">100%</output><button id="zoomIn" aria-label="Zoom in">+</button><button id="zoomReset">100%</button><button id="zoomFit">Fit all</button><button id="panTool" aria-pressed="false">Pan</button><span>Wheel to zoom · Space + drag to pan</span>';
canvas.before(zoomTools);
function zoomTo(value,anchor){
  const b=canvas.getBoundingClientRect(),s=Math.min(b.width/1000,b.height/600),z=Math.max(.25,Math.min(4,value));
  if(anchor){const world=pos({clientX:anchor.x,clientY:anchor.y});view.panX=anchor.x-b.left-b.width/2-(world.x-500)*s*z;view.panY=anchor.y-b.top-b.height/2-(world.y-300)*s*z;}
  view.zoom=z;$('zoomValue').value=Math.round(z*100)+'%';
}
$('zoomIn').onclick=()=>zoomTo(view.zoom*1.25);$('zoomOut').onclick=()=>zoomTo(view.zoom/1.25);
$('zoomReset').onclick=()=>{view.panX=0;view.panY=0;zoomTo(1)};
$('zoomFit').onclick=()=>{
  if(!elements.length){$('zoomReset').onclick();return}
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const e of elements)for(const p of points(e)){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y)}
  const b=canvas.getBoundingClientRect(),s=Math.min(b.width/1000,b.height/600);
  zoomTo(Math.min(b.width/(maxX-minX+100)/s,b.height/(maxY-minY+100)/s));
  view.panX=(500-(minX+maxX)/2)*s*view.zoom;view.panY=(300-(minY+maxY)/2)*s*view.zoom;
};
canvas.addEventListener('wheel',ev=>{ev.preventDefault();zoomTo(view.zoom*Math.exp(-ev.deltaY*.0015),{x:ev.clientX,y:ev.clientY})},{passive:false});
let panMode=false,spaceDown=false,panDrag=null;
$('panTool').onclick=()=>{panMode=!panMode;$('panTool').setAttribute('aria-pressed',String(panMode));$('panTool').classList.toggle('active',panMode);canvas.style.cursor=panMode?'grab':'default'};
document.addEventListener('keydown',ev=>{if(ev.code==='Space'&&!editable(ev.target)&&ev.target===canvas){ev.preventDefault();spaceDown=true;canvas.style.cursor='grab'}});
document.addEventListener('keyup',ev=>{if(ev.code==='Space'){spaceDown=false;if(!panDrag)canvas.style.cursor=panMode?'grab':'default'}});
window.addEventListener('blur',()=>{spaceDown=false;panDrag=null});
const zoomDown=canvas.onpointerdown,zoomMove=canvas.onpointermove,zoomUp=canvas.onpointerup;
canvas.onpointerdown=ev=>{if(ev.button===1||ev.button===0&&(panMode||spaceDown)){ev.preventDefault();canvas.focus({preventScroll:true});panDrag={x:ev.clientX,y:ev.clientY,panX:view.panX,panY:view.panY};canvas.setPointerCapture(ev.pointerId);canvas.style.cursor='grabbing';return}zoomDown(ev)};
canvas.onpointermove=ev=>{if(panDrag){view.panX=panDrag.panX+ev.clientX-panDrag.x;view.panY=panDrag.panY+ev.clientY-panDrag.y;return}if(panMode){canvas.style.cursor='grab';return}zoomMove(ev)};
canvas.onpointerup=canvas.onpointercancel=()=>{if(panDrag){panDrag=null;canvas.style.cursor=panMode?'grab':'default';return}zoomUp()};
canvas.addEventListener('lostpointercapture',()=>{panDrag=null});
