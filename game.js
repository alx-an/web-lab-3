const el = id => document.getElementById(id);
const key = "game2048.v1", topKey = "game2048.records";
const board = el("board"), end = el("finish"), leaders = el("leaders");
let anim = 0, flash = [];
function read(k, fallback) {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
}
function fresh() {
  const cells = Array(16).fill(0);
  spawn(cells,2);
  return {cells,score:0,prev:null,saved:false};
}
let state = read(key,null) || fresh();
function save() { localStorage.setItem(key,JSON.stringify(state)); }
function place(node,i) {
  node.style.left = (2+24.5*(i%4))+"%";
  node.style.top = (2+24.5*Math.floor(i/4))+"%";
}
for (let i=0; i<16; i++) {
  const cell=document.createElement("div"); cell.className="cell"; place(cell,i); board.append(cell);
}
function render() {
  board.querySelectorAll(".tile").forEach(n=>n.remove());
  state.cells.forEach((value,i)=>{
    if (!value) return;
    const n=document.createElement("div"), level=Math.log2(value);
    n.className="tile"+(flash.includes(i)?" pop":"");
    n.dataset.pos=i; n.textContent=value; place(n,i);
    n.style.backgroundColor="hsl("+((62+level*37)%360)+" 40% "+(level<3?"84%":"31%")+")";
    n.style.color=level<3?"#24332d":"white";
    if(value>=1000)n.style.fontSize="clamp(17px,5vw,31px)";
    board.append(n);
  });
  flash=[];
  board.setAttribute("aria-label",state.cells.join(", "));
  el("score").textContent=state.score;
  const over=finished(state.cells);
  el("undo").disabled=over||!state.prev;
  if(over&&!leaders.open){
    el("record").hidden=state.saved;
    el("message").textContent=state.saved?"Ваш рекорд сохранён":"Игра окончена";
    el("total").textContent="Итоговый счёт — "+state.score;
    if(!end.open)end.showModal();
  }
}
function move(direction) {
  if(anim||end.open||leaders.open||finished(state.cells))return;
  const step=shiftBoard(state.cells,direction);
  if(!step.changed)return;
  state.prev={cells:[...state.cells],score:state.score};
  state.cells=step.board; state.score+=step.gain;
  flash=step.merged.concat(spawn(state.cells,1+Math.floor(Math.random()*2)));
  save();
  for(const {from,dest} of step.moves) {
    const dx=dest%4-from%4, dy=Math.floor(dest/4)-Math.floor(from/4);
    board.querySelector('[data-pos="'+from+'"]').style.transform='translate('+dx*24.5/22.5*100+'%,'+dy*24.5/22.5*100+'%)';
  }
  anim=setTimeout(()=>{anim=0;render();},140);
}
function restart(){
  clearTimeout(anim); anim=0; flash=[]; if(end.open)end.close();
  state=fresh();el("name").value="";save();render();
}
el("restart").onclick=el("again").onclick=restart;
el("undo").onclick=()=>{
  if(!state.prev||finished(state.cells))return;
  clearTimeout(anim);anim=0;flash=[];state={...state.prev,prev:null,saved:false};save();render();
};
document.addEventListener("keydown",e=>{
  const dir={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"}[e.key];
  if(dir&&!end.open&&!leaders.open){e.preventDefault();move(dir);}
});
let touch;
board.onpointerdown=e=>{touch=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId);};
board.onpointercancel=()=>{touch=null;};
board.onpointerup=e=>{
  if(!touch)return;
  const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))>20)move(Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down"));
};
function records(){
  if(end.open)end.close();
  const body=leaders.querySelector("tbody");body.replaceChildren();
  const rows=read(topKey,[]);el("empty").hidden=rows.length>0;
  for(const r of rows){
    const tr=body.insertRow();
    for(const v of [r.name,r.score,new Date(r.date).toLocaleDateString("ru-RU")])tr.insertCell().textContent=v;
  }
  leaders.showModal();
}
el("records").onclick=el("showTop").onclick=records;
el("close").onclick=()=>leaders.close();leaders.onclose=render;
end.oncancel=e=>e.preventDefault();
el("record").onsubmit=e=>{
  e.preventDefault();
  const name=el("name").value.trim();
  if(!name||state.saved)return;
  const rows=read(topKey,[]);rows.push({name,score:state.score,date:new Date().toISOString()});
  rows.sort((a,b)=>b.score-a.score||a.date.localeCompare(b.date));
  localStorage.setItem(topKey,JSON.stringify(rows.slice(0,10)));state.saved=true;save();render();
};
save();render();
