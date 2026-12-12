const panelGrid=document.querySelector('.workspace');
const resetPanels=document.createElement('button');resetPanels.id='resetPanels';resetPanels.textContent='Reset panel sizes';workspaceTools.append(resetPanels);
const resizablePanels=[{node:document.querySelector('aside'),name:'Controls',variable:'--controls-width',min:220},{node:document.querySelector('.stage'),name:'Workspace',variable:'--preview-width',min:320},{node:sketchDock,name:'Active sketch',variable:'--sketch-width',min:280}];
let panelResize=null;
for(const p of resizablePanels){
  p.node.classList.add('resizable-panel');
  const grip=document.createElement('button');grip.className='panel-resize';grip.type='button';grip.setAttribute('aria-label','Resize '+p.name+' panel');grip.title='Drag to resize '+p.name+'. Arrow keys resize; Shift for larger steps.';grip.textContent='◢';p.node.prepend(grip);
  function dimensions(width,height){
    const w=Math.round(Math.max(p.min,Math.min(1800,width))),h=Math.round(Math.max(300,Math.min(2400,height)));
    panelGrid.style.setProperty(p.variable,w+'px');
    p.node.style.height=h+'px';
    if(p.name==='Workspace')canvas.style.height=Math.max(180,h-(panelResize?.overhead??300))+'px';
    if(p.name==='Active sketch'){($('languageScript')||$('code')).style.height=Math.max(260,h-260)+'px';if($('cppOutput'))$('cppOutput').style.height=Math.max(260,h-260)+'px';}
    grip.setAttribute('aria-description',`${p.name}: ${w} pixels wide, ${h} pixels high.`);
  }
  grip.onpointerdown=ev=>{if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();const b=p.node.getBoundingClientRect();panelResize={id:ev.pointerId,x:ev.clientX,y:ev.clientY,width:b.width,height:b.height,overhead:b.height-(p.name==='Workspace'?canvas:p.name==='Active sketch'?($('languageScript')||$('code')):p.node).getBoundingClientRect().height};grip.setPointerCapture(ev.pointerId);};
  grip.onpointermove=ev=>{if(!panelResize||panelResize.id!==ev.pointerId)return;dimensions(panelResize.width+ev.clientX-panelResize.x,panelResize.height+ev.clientY-panelResize.y);};
  grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=()=>panelResize=null;
  grip.onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;ev.preventDefault();const b=p.node.getBoundingClientRect(),step=ev.shiftKey?50:10;dimensions(b.width+(ev.key==='ArrowRight'?step:ev.key==='ArrowLeft'?-step:0),b.height+(ev.key==='ArrowDown'?step:ev.key==='ArrowUp'?-step:0));};
}
resetPanels.onclick=()=>{for(const p of resizablePanels){panelGrid.style.removeProperty(p.variable);p.node.style.height='';}canvas.style.height='';($('languageScript')||$('code')).style.height='';panelResize=null;};
