"use strict";
const {all,groups}=enumerateTiles();
const byValue=new Map(groups.flatMap((g,i)=>g.variants.map(v=>[v,i])));
let mode='groups',selected=groups[0].id;
const el=id=>document.getElementById(id);
function diagram(n){
  const bits=decode(n);let lines='';
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,dx=Math.sin(angle),dy=-Math.cos(angle),r=38/Math.max(Math.abs(dx),Math.abs(dy));
    const x=50+dx*r,y=50+dy*r;
    lines+=`<line x1="50" y1="50" x2="${x}" y2="${y}" stroke="${bits[i]?'#28535b':'#cbc9bd'}" stroke-width="${bits[i]?2.9:1.25}" ${bits[i]?'':'stroke-dasharray="3 3"'} stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="12" width="76" height="76" rx="1" fill="#f6e8cc" stroke="#b49b73" stroke-width="1.3"/>${lines}<circle cx="50" cy="50" r="2.5" fill="#28535b"/></svg>`;
}
function label(i){return String(i+1).padStart(2,'0')}
function render(){
  const gallery=el('gallery');gallery.replaceChildren();
  const values=mode==='groups'?groups.map(g=>g.id):all;
  for(const n of values){
    const i=byValue.get(n),g=groups[i],b=document.createElement('button');b.className='card';
    b.setAttribute('aria-pressed',String(mode==='groups'?byValue.get(selected)===i:selected===n));
    b.innerHTML=diagram(n)+`<b>${mode==='groups'?'種類 '+label(i):'#'+n}</b><small>${mode==='groups'?g.variants.length+' 通り':decode(n).join('')}</small>`;
    b.onclick=()=>{selected=n;render()};gallery.append(b);
  }
  const index=byValue.get(selected),group=groups[index];
  el('detailTitle').textContent='種類 '+label(index)+' · #'+selected;
  el('detailDiagram').innerHTML=diagram(selected);
  el('bits').innerHTML=decode(selected).map(b=>`<span class="bit ${b?'one':''}">${b}</span>`).join('');
  const variants=el('variants');variants.replaceChildren();
  for(const n of group.variants){const b=document.createElement('button');b.className='variant';b.setAttribute('aria-pressed',String(n===selected));b.setAttribute('aria-label','割当 '+decode(n).join(''));b.innerHTML=diagram(n)+`#${n}`;b.onclick=()=>{selected=n;render()};variants.append(b)}
  el('groupTab').setAttribute('aria-pressed',String(mode==='groups'));el('allTab').setAttribute('aria-pressed',String(mode==='all'));
  el('description').textContent=mode==='groups'?'回転と鏡映で同じになるタイルをまとめています。':'向きを区別したすべての割当を表示しています。';
}
el('total').textContent=all.length;el('classes').textContent=groups.length;
el('groupTab').onclick=()=>{mode='groups';render()};el('allTab').onclick=()=>{mode='all';render()};render();
