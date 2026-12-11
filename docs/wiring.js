let wires=[],wiringMode=false,placingLED=false,wireSource=null;
const ledButton=document.createElement('button');ledButton.id='addLED';ledButton.textContent='+ Individual LED';$('addElements').append(ledButton);
$('layout').append(new Option('Individual LED','led'));
const wirePanel=document.createElement('section');wirePanel.className='wire-panel';
wirePanel.innerHTML='<h2>Data wiring</h2><button id="wireMode">Wire elements</button> <button id="cancelWire">Cancel</button><p id="wireHint" role="status">Click Wire elements, then click a source and destination on the canvas.</p><label>From (OUT)<select id="wireFrom"></select></label><label>To (START)<select id="wireTo"></select></label><button id="connectElements">Connect elements</button> <button id="wireAll">Wire all in order</button><label>Connection<select id="wireList" aria-label="Wired connection"></select></label><button id="disconnect">Delete connection</button><p class="hint">One data chain: OUT of one element to START of the next. Individual LEDs connect the same way. Choose any element types above or click them in wiring mode. Connecting replaces occupied ports; loops are rejected. Wire all in order joins every element in one chain. Disconnected elements follow the connected chains in the LED array. These are data connections; power and ground are not simulated.</p>';
panel.after(wirePanel);
function validateWiring(items,edges){
  if(!Array.isArray(edges)||edges.length>items.length)throw Error('Invalid wiring');
  const ids=new Set(items.map(e=>e.id)),out=new Map(),incoming=new Set();
  for(const w of edges){if(!w||!ids.has(w.from)||!ids.has(w.to)||w.from===w.to||out.has(w.from)||incoming.has(w.to))throw Error('Each element needs at most one input and output');out.set(w.from,w.to);incoming.add(w.to);}
  for(const id of ids){let cursor=id;const seen=new Set();while(out.has(cursor)){if(seen.has(cursor))throw Error('Wiring cannot contain a loop');seen.add(cursor);cursor=out.get(cursor);}}
}
function applyWiring(edges){wires=edges.map(w=>({from:w.from,to:w.to}));wireSource=null;}
orderedElements=()=>{
  const byId=new Map(elements.map(e=>[e.id,e])),out=new Map(wires.map(w=>[w.from,w.to])),incoming=new Set(wires.map(w=>w.to)),seen=new Set(),result=[];
  const roots=elements.filter(e=>!incoming.has(e.id));roots.sort((a,b)=>Number(out.has(b.id))-Number(out.has(a.id)));
  for(const root of [...roots,...elements]){let e=root;while(e&&!seen.has(e.id)){result.push(e);seen.add(e.id);e=byId.get(out.get(e.id));}}
  return result;
};
function connect(from,to){
  const proposed=[...wires.filter(w=>w.from!==from&&w.to!==to),{from,to}];
  try{validateWiring(elements,proposed)}catch(e){$('wireHint').textContent=e.message+'. Existing connections were kept.';return false}
  wires=proposed;wireSource=null;sync();$('wireHint').textContent='Connected OUT to START. Existing connections on those two ports were replaced.';return true;
}
function wiringSync(){
  const ids=new Set(elements.map(e=>e.id));wires=wires.filter(w=>ids.has(w.from)&&ids.has(w.to));if(!ids.has(wireSource))wireSource=null;
  const indexMap=new Map();let i=0;for(const e of orderedElements()){indexMap.set(e.id,i);i+=e.count;}
  const existing=$('wireList').value;$('wireList').replaceChildren(...wires.map((w,i)=>new Option(`#${indexMap.get(w.from)} ${elements.find(e=>e.id===w.from).type} OUT → #${indexMap.get(w.to)} ${elements.find(e=>e.id===w.to).type} START`,i)));
  if(wires.length)$('wireList').value=Number(existing)<wires.length?existing:'0';$('disconnect').disabled=!wires.length;
  for(const id of ['wireFrom','wireTo']){const previous=$(id).value;$(id).replaceChildren(...elements.map(e=>new Option(`${e.type} ${e.id} · first #${indexMap.get(e.id)}`,e.id)));if(elements.some(e=>String(e.id)===String(previous)))$(id).value=previous;else if(id==='wireFrom'&&ids.has(selected))$(id).value=selected;else $(id).value=elements[id==='wireTo'?1:0]?.id??'';}
  $('connectElements').disabled=elements.length<2;$('wireAll').disabled=elements.length<2;
  const e=chosen();if(e?.type==='led'){$('count').disabled=true;$('count').value=1;$('size').disabled=true;$('sizeNumber').disabled=true;$('rotation').disabled=true;}
}
$('connectElements').onclick=()=>connect(Number($('wireFrom').value),Number($('wireTo').value));
$('wireAll').onclick=()=>{const order=orderedElements();wires=order.slice(1).map((e,i)=>({from:order[i].id,to:e.id}));wireSource=null;sync();$('wireHint').textContent=`All ${order.length} elements connected in one continuous chain.`;};
const unwiredSync=sync;sync=()=>{unwiredSync();wiringSync()};
const previousLayoutChange=$('layout').onchange;
$('layout').onchange=()=>{previousLayoutChange();const e=chosen();if(e?.type==='led'){e.count=1;e.size=1;e.width=1;sync()}};
function setTool(tool){placingLED=tool==='led';wiringMode=tool==='wire';wireSource=null;drag=null;ledButton.classList.toggle('active',placingLED);$('wireMode').classList.toggle('active',wiringMode);$('wireMode').setAttribute('aria-pressed',String(wiringMode));canvas.style.cursor=tool==='move'?'default':'crosshair';$('wireHint').textContent=placingLED?'Click the workspace to place an LED. Repeat to place more. Escape or Cancel finishes.':wiringMode?'Click a source element, then a destination to connect OUT to START.':'Move/select mode. START markers show the first LED on every element.';}
ledButton.onclick=()=>setTool(placingLED?'move':'led');$('wireMode').onclick=()=>setTool(wiringMode?'move':'wire');$('cancelWire').onclick=()=>setTool('move');
$('disconnect').onclick=()=>{const i=Number($('wireList').value);if(Number.isInteger(i)&&i>=0&&i<wires.length){wires.splice(i,1);sync();$('wireHint').textContent='Connection deleted. LED indices updated.';}};
const moveDown=canvas.onpointerdown,moveMove=canvas.onpointermove;
canvas.onpointerdown=ev=>{
  if(ev.button!==0)return;const p=pos(ev);
  if(placingLED){canvas.focus({preventScroll:true});if(total()>=4096){$('wireHint').textContent='Workspace limit: 4096 LEDs';return}const e={id:nextId++,type:'led',count:1,x:Math.max(0,Math.min(1000,p.x)),y:Math.max(0,Math.min(600,p.y)),size:1,rotation:0,width:1};elements.push(e);selected=e.id;sync();$('wireHint').textContent='LED placed. Click to place another; Escape or Cancel finishes.';return;}
  if(wiringMode){canvas.focus({preventScroll:true});const hit=itemAt(p);if(!hit){wireSource=null;$('wireHint').textContent='Source cleared. Click a source element.';return}selected=hit.id;sync();if(wireSource===null){wireSource=hit.id;$('wireHint').textContent='Source selected. Click the destination element.';}else if(connect(wireSource,hit.id)){selected=hit.id;}return;}
  moveDown(ev);
};
canvas.onpointermove=ev=>{if(placingLED||wiringMode){canvas.style.cursor='crosshair';return}moveMove(ev)};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!editable(ev.target))setTool('move');});
const unwiredDraw=draw;
draw=now=>{
  unwiredDraw(now);ctx.save();ctx.shadowBlur=0;ctx.lineWidth=2;
  // Draw data connections with a directional chevron near their midpoint.
  for(const w of wires){const source=elements.find(e=>e.id===w.from),target=elements.find(e=>e.id===w.to);if(!source||!target)continue;const a=points(source).at(-1),b=points(target)[0];ctx.strokeStyle='#5dc9ed';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,angle=Math.atan2(b.y-a.y,b.x-a.x);ctx.beginPath();ctx.moveTo(mx-11*Math.cos(angle-.5),my-11*Math.sin(angle-.5));ctx.lineTo(mx,my);ctx.lineTo(mx-11*Math.cos(angle+.5),my-11*Math.sin(angle+.5));ctx.stroke();}
  let offset=0;ctx.font='bold 14px Segoe UI';
  for(const e of orderedElements()){
    const pts=points(e),first=pts[0],last=pts.at(-1);ctx.strokeStyle=e.id===wireSource?'#ffcc65':'#c6ff93';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(first.x,first.y,11,0,Math.PI*2);ctx.stroke();
    const text=`START · #${offset}`,x=Math.max(2,Math.min(850,first.x+15)),y=Math.max(17,first.y-17),width=ctx.measureText(text).width;
    ctx.fillStyle='#081016ee';ctx.fillRect(x-4,y-15,width+8,21);ctx.fillStyle='#c6ff93';ctx.fillText(text,x,y);
    if(wiringMode){ctx.strokeStyle='#5dc9ed';ctx.beginPath();ctx.arc(last.x,last.y,e.count===1?16:9,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#6cdbff';ctx.fillText('OUT',last.x+17,last.y+23);}
    offset+=e.count;
  }ctx.restore();
};
const unwiredProject=project;project=()=>({...unwiredProject(),wires:wires.map(w=>({...w}))});
const unwiredExport=$('export').onclick;
$('export').onclick=()=>{const order=orderedElements();let start=0;const lines=order.map(e=>{const line=`// ${e.type} ${e.id}: leds[${start}..${start+e.count-1}]`;start+=e.count;return line});const comments=['// FastLED Studio data order: wire physical OUT to the next START.',...lines,''].join('\n');download('FastLEDStudio.ino',comments+(mode==='designer'?generated():$('code').value),'text/plain');};
sync();

