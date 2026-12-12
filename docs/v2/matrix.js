/* Matrices are complete rectangular grids. Counts belong to each element. */
const matrixDimensions=document.createElement('div');matrixDimensions.id='matrixDimensions';
const matrixRowsLabel=document.createElement('label');matrixRowsLabel.innerHTML='Rows<input id="matrixRows" type="number" min="1" max="1024" step="1" value="6">';
const matrixColumnsLabel=$('widthLabel');matrixColumnsLabel.firstChild.textContent='Columns ';$('width').max='1024';
const matrixShape=document.createElement('p');matrixShape.id='matrixShape';matrixShape.className='hint';matrixShape.setAttribute('role','status');
matrixDimensions.append(matrixRowsLabel,matrixColumnsLabel,matrixShape);$('count').closest('label').after(matrixDimensions);
function normalizeMatrix(e){
  if(e.type!=='matrix')return;
  // Keep an imported/converted element's exact LED count. For an old partial
  // matrix, choose the nearest divisor instead of adding or deleting LEDs.
  if(Number.isInteger(e.rows)&&e.rows>=1&&Number.isInteger(e.width)&&e.width>=1&&e.rows*e.width===e.count)return;
  let cols=1,distance=Infinity;for(let candidate=1;candidate<=e.count;candidate++){if(e.count%candidate)continue;const delta=Math.abs(candidate-e.width);if(delta<distance){cols=candidate;distance=delta;}}
  e.width=cols;e.rows=e.count/cols;
}
const matrixValidation=validateWiring;validateWiring=(items,edges)=>{matrixValidation(items,edges);for(const e of items)if(e.type==='matrix'&&e.rows!==undefined&&(!Number.isInteger(e.rows)||e.rows<1||e.rows>1024||e.rows*e.width!==e.count))throw Error('Matrix rows × columns must equal its LED count.');};
const beforeMatrixSync=sync;sync=()=>{for(const e of elements)normalizeMatrix(e);beforeMatrixSync();const e=chosen(),isMatrix=e?.type==='matrix';matrixDimensions.hidden=!isMatrix;$('count').closest('label').firstChild.textContent=isMatrix?'LEDs (rows × columns) ':'LEDs in this element ';if(isMatrix){$('count').disabled=true;$('matrixRows').value=e.rows;$('width').value=e.width;matrixColumnsLabel.hidden=false;matrixShape.textContent=`${e.rows} rows × ${e.width} columns = ${e.count} LEDs${e.rows===e.width?' · square grid':''}. Equal horizontal and vertical LED spacing.`;}};
function setMatrixDimensions(rows,columns){const e=chosen();if(e?.type!=='matrix')return false;if(!Number.isInteger(rows)||!Number.isInteger(columns)||rows<1||columns<1||rows>1024||columns>1024){matrixShape.textContent='Not applied: rows and columns must be whole numbers from 1 to 1024.';return false}const count=rows*columns;if(count>1024){matrixShape.textContent='Not applied: one matrix can contain at most 1024 LEDs.';return false}if(total()-e.count+count>4096){matrixShape.textContent='Not applied: the project supports at most 4096 LEDs.';return false}e.rows=rows;e.width=columns;e.count=count;sync();return true;}
$('matrixRows').oninput=$('matrixRows').onchange=$('width').oninput=$('width').onchange=()=>setMatrixDimensions(Number($('matrixRows').value),Number($('width').value));
// The core renderer already uses a single world-to-screen scale and equal
// pitch on both axes. Explicit rows make that invariant clear and persistent.
const matrixPoints=points;points=e=>{if(e.type==='matrix')normalizeMatrix(e);return matrixPoints(e)};
sync();
