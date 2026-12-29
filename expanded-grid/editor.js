"use strict";
const ui=id=>document.getElementById(id);
const library=enumerateTiles();
const groupOf=new Map(library.groups.flatMap(g=>g.variants.map(v=>[v,g])));
let selectedTile=library.groups[0].id,n=3,cells=Array(n*n).fill(null),editMode='place',cursor=0,zoom=100;
let past=[],future=[];
let randomRun=0,randomBusy=false;
const tileImages=new Map();
function tileSvg(value,boardView=false){
  const bits=decode(value);let rays='';
  for(let i=0;i<8;i++){
    if(boardView&&!bits[i])continue;
    const a=i*Math.PI/4,dx=Math.sin(a),dy=-Math.cos(a),r=38/Math.max(Math.abs(dx),Math.abs(dy));
    rays+=`<line x1="50" y1="50" x2="${50+dx*r}" y2="${50+dy*r}" stroke="${bits[i]?'#28535b':'#d0cbbd'}" stroke-width="${bits[i]?2.9:1.2}" ${bits[i]?'':'stroke-dasharray="3 3"'} stroke-linecap="round"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${boardView?'12 12 76 76':'0 0 100 100'}"><rect x="12" y="12" width="76" height="76" fill="#f6e8cc" stroke="#b49b73" stroke-width="1.3"/>${rays}<circle cx="50" cy="50" r="2.5" fill="#28535b"/></svg>`;
}
function tileBackground(v){if(!tileImages.has(v))tileImages.set(v,`url("data:image/svg+xml,${encodeURIComponent(tileSvg(v,true))}")`);return tileImages.get(v)}
function renderPalette(){
  const p=ui('palette');p.replaceChildren();
  library.groups.forEach((g,i)=>{const b=document.createElement('button');b.className='tile-button';b.dataset.group=g.id;b.innerHTML=tileSvg(g.id)+String(i+1).padStart(2,'0');b.title=`種類 ${i+1}`;b.setAttribute('aria-label',`種類 ${i+1}`);b.onclick=()=>{selectedTile=g.id;setMode('place');renderSelection()};
    b.onkeydown=e=>{const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];if(delta!==undefined){e.preventDefault();const next=Math.max(0,Math.min(library.groups.length-1,i+delta));p.children[next].focus();p.children[next].click()}};p.append(b)});
}
function renderSelection(){
  const group=groupOf.get(selectedTile);
  for(const b of ui('palette').children)b.setAttribute('aria-pressed',String(Number(b.dataset.group)===group.id));
  ui('selectedDiagram').innerHTML=tileSvg(selectedTile);ui('selectedId').textContent=`割当 #${selectedTile}`;
  ui('selectedBits').textContent=decode(selectedTile).join('');ui('mobileId').textContent=`#${selectedTile}`;
  const v=ui('variants');v.replaceChildren();
  for(const id of group.variants){const b=document.createElement('button');b.textContent='#'+id;b.setAttribute('aria-pressed',String(id===selectedTile));b.onclick=()=>{selectedTile=id;setMode('place');renderSelection()};v.append(b)}
}
function setMode(m){editMode=m;ui('place').setAttribute('aria-pressed',String(m==='place'));ui('erase').setAttribute('aria-pressed',String(m==='erase'))}
function stateCopy(){return {n,cells:[...cells]}}
function cellSize(){return (window.innerWidth<=360?34:window.innerWidth<=680?38:48)*zoom/100}
function cancelRandom(){ui('randomStatus').textContent='';if(!randomBusy)return;randomRun++;randomBusy=false;ui('randomize').disabled=false}
function saveEdit(){cancelRandom();past.push(stateCopy());if(past.length>100)past.shift();future=[]}
function restore(s){cancelRandom();n=s.n;cells=[...s.cells];cursor=Math.min(cursor,n*n-1);ui('size').value=n;buildBoard();renderBoard()}
function buildBoard(){
  const b=ui('board');b.replaceChildren();b.style.gridTemplateColumns=`repeat(${n}, var(--cell))`;ui('paper').style.setProperty('--cell',`${cellSize()}px`);
  const fragment=document.createDocumentFragment();
  for(let i=0;i<n*n;i++){const c=document.createElement('button');c.className='cell';c.dataset.index=i;c.setAttribute('role','gridcell');c.tabIndex=i===cursor?0:-1;c.onclick=()=>{moveCursor(i);applyAt(i)};c.onfocus=()=>moveCursor(i);c.onkeydown=e=>boardKey(e,i);fragment.append(c)}
  b.append(fragment);ui('zoomLabel').textContent=zoom+'%';
}
function moveCursor(i){
  const b=ui('board');if(b.children[cursor])b.children[cursor].tabIndex=-1;cursor=i;if(b.children[i])b.children[i].tabIndex=0;
  ui('position').textContent=`行 ${Math.floor(i/n)+1} · 列 ${i%n+1}`;
}
function renderBoard(){
  const issues=checkConnections(cells,n),board=ui('board');
  for(let i=0;i<cells.length;i++){
    const c=board.children[i],v=cells[i];c.className='cell';
    if(c.dataset.tile!==String(v)){c.style.backgroundImage=v===null?'none':tileBackground(v);c.dataset.tile=String(v)}
    c.setAttribute('aria-label',`行 ${Math.floor(i/n)+1} 列 ${i%n+1} ${v===null?'空き':'割当 '+v}`);
  }
  for(const issue of issues){const c=board.children[issue.anchor];c.classList.add(issue.kind==='corner'?'corner-bad':issue.side==='right'?'right-bad':'bottom-bad')}
  const edges=issues.filter(i=>i.kind==='edge').length,corners=issues.length-edges,count=cells.filter(v=>v!==null).length;
  const status=ui('validation');status.classList.toggle('warn',!!issues.length);
  status.textContent=issues.length?`接続違反 ${issues.length} 箇所 · 共有辺 ${edges} / 角 ${corners}（赤で表示）`:`配置 ${count} / ${n*n} · 現在の接続に違反はありません`;
  ui('undo').disabled=!past.length;ui('redo').disabled=!future.length;
  ui('clearAll').disabled=!count;
  renderExtensions();
  if(typeof scheduleShape==='function')scheduleShape(cells,n,issues);
}
function renderExtensions(){
  const svg=ui('extensions');svg.setAttribute('viewBox',`0 0 ${n+1} ${n+1}`);
  svg.innerHTML=outerCreaseSegments(cells,n).map(s=>`<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="#28535b" stroke-width="0.04" stroke-linecap="round"/>`).join('');
  ui('paperSize').textContent=`紙のサイズ ${n+1} × ${n+1} · 配置領域 ${n} × ${n} · 外周幅 0.5`;
}
function applyAt(i){const value=editMode==='erase'?null:selectedTile;if(cells[i]===value)return;saveEdit();cells[i]=value;renderBoard()}
function eraseAt(i){if(cells[i]===null)return;saveEdit();cells[i]=null;renderBoard()}
function boardKey(e,i){
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key];
  if(delta!==undefined){e.preventDefault();const next=i+delta;if(next<0||next>=n*n||Math.abs(delta)===1&&Math.floor(next/n)!==Math.floor(i/n))return;
    moveCursor(next);ui('board').children[next].focus();applyAt(next);
  }else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();eraseAt(i)}
}
function rotateSelected(){selectedTile=encode(rotateTile(decode(selectedTile)));setMode('place');renderSelection()}
function mirrorSelected(){selectedTile=encode(reflectTile(decode(selectedTile)));setMode('place');renderSelection()}
function undoEdit(){if(!past.length)return;future.push(stateCopy());restore(past.pop())}
function redoEdit(){if(!future.length)return;past.push(stateCopy());restore(future.pop())}
ui('rotate').onclick=ui('mobileRotate').onclick=rotateSelected;ui('mirror').onclick=ui('mobileMirror').onclick=mirrorSelected;
ui('place').onclick=()=>setMode('place');ui('erase').onclick=()=>setMode('erase');ui('undo').onclick=undoEdit;ui('redo').onclick=redoEdit;
ui('clearAll').onclick=()=>{if(!cells.some(v=>v!==null))return;saveEdit();cells.fill(null);renderBoard()};
ui('randomize').onclick=async()=>{
  if(randomBusy)return;
  const run=++randomRun,size=n,search=randomPatterns(size,library.all);
  randomBusy=true;ui('randomize').disabled=true;ui('randomStatus').textContent='接続条件を満たす配置を探索中…';
  try{
    while(run===randomRun){
      await new Promise(resolve=>setTimeout(resolve,0));if(run!==randomRun)return;
      const result=search.next();if(!result.done)continue;
      randomBusy=false;
      if(!result.value){ui('randomStatus').textContent='探索上限に達しました。もう一度お試しください。';return}
      saveEdit();cells=result.value;renderBoard();ui('randomStatus').textContent='接続条件を満たす配置を生成しました。';return;
    }
  }catch(error){ui('randomStatus').textContent='生成できませんでした。'+error.message}
  finally{if(run===randomRun){randomBusy=false;ui('randomize').disabled=false}}
};
ui('size').onchange=()=>{
  const next=Math.max(1,Math.min(40,Math.round(Number(ui('size').value)||1)));ui('size').value=next;if(next===n)return;
  saveEdit();const resized=Array(next*next).fill(null);for(let y=0;y<Math.min(n,next);y++)for(let x=0;x<Math.min(n,next);x++)resized[y*next+x]=cells[y*n+x];
  n=next;cells=resized;cursor=Math.min(cursor,n*n-1);buildBoard();renderBoard();
};
function changeZoom(step){zoom=Math.max(50,Math.min(200,zoom+step));ui('paper').style.setProperty('--cell',`${cellSize()}px`);ui('zoomLabel').textContent=zoom+'%'}
window.addEventListener('resize',()=>ui('paper').style.setProperty('--cell',`${cellSize()}px`));
ui('zoomOut').onclick=()=>changeZoom(-25);ui('zoomIn').onclick=()=>changeZoom(25);
function paletteOpen(open){document.body.classList.toggle('palette-open',open);ui('openPalette').setAttribute('aria-expanded',String(open));if(open)ui('closePalette').focus();else ui('openPalette').focus()}
ui('openPalette').onclick=()=>paletteOpen(true);ui('closePalette').onclick=()=>paletteOpen(false);
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select,[contenteditable=true]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redoEdit();else undoEdit();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key.toLowerCase()==='r'){e.preventDefault();rotateSelected()}
  if(e.key.toLowerCase()==='f'){e.preventDefault();mirrorSelected()}
  if(e.key==='Escape'&&document.body.classList.contains('palette-open'))paletteOpen(false);
});
renderPalette();renderSelection();buildBoard();renderBoard();moveCursor(0);
