/* Sổ luyện N3 — v23: hoạt cảnh chiêu thức và hiệu ứng trận đấu (Rừng Linh thú 言霊の森)
   Mỗi chiêu có một kiểu hoạt cảnh: lao vào, cào, cắn, đấm, bắn hạt, tia sáng, nổ, mưa từ trời, sét, lốc xoáy,
   gió quét, sóng, đất rung, dây quấn, khói bóng tối, sóng âm, cột sáng, pháo hoa, trăng khuyết, hào quang,
   hạ chỉ số, hồi máu, khiên, bọt độc, đóng băng, hút máu, tích lực. Kèm hạt theo hệ, rung màn hình, chớp nền,
   làm tối sân, tiếng, và dấu hiệu trạng thái (bỏng, tê, ngủ, độc, băng, lú lẫn) trên linh thú.
   Game gọi: LTFX.move(who, chiêu, {sig}) · LTFX.eff(hiệu ứng, who) · LTFX.aura(who, trạng thái) · LTFX.drain(who). */
(function(){
"use strict";
const POS={me:[26,68],foe:[74,30]};
const $=id=>document.getElementById(id);
const L=()=>$("ltfx"), SC=()=>$("ltscene"), EL=w=>$(w==="me"?"ltme":"ltfoe");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);
const fin=a=>a.finished.catch(()=>{});
const TC={fire:"#ff6b3d",water:"#3d9bff",plant:"#3dbb5e",elec:"#ffd43b",earth:"#b5793e",air:"#5fd4e0",light:"#ffc93c",shadow:"#8a5cc4",none:"#f1f3f5",
  ice:"#74c0fc",poison:"#ae3ec9",fight:"#e8590c",bug:"#94d82d",rock:"#a08a5a",ghost:"#7048e8",dragon:"#5c7cfa",steel:"#adb5bd",psychic:"#f783ac"};
const TP={fire:"flame",water:"drop",plant:"leaf",elec:"spark",earth:"rock",air:"wind",light:"star",shadow:"moon",none:"star",ice:"snow",poison:"bubble",fight:"fist",bug:"dot",rock:"rock",ghost:"moon",dragon:"flame",steel:"star",psychic:"ring"};
const lt=(c)=>`color-mix(in srgb, ${c} 55%, #fff)`, dk=(c)=>`color-mix(in srgb, ${c} 65%, #1a1030)`;
function SH(n,c){ c=c||"#fff"; const v=(b)=>`<svg viewBox="0 0 40 40">${b}</svg>`;
  switch(n){
    case "flame": return v(`<path d="M20,2C22,12 34,14 32,26C31,34 25,38 20,38C15,38 9,34 8,26C6,16 16,12 20,2Z" fill="${c}"/><path d="M20,16C21,22 27,23 26,29C25,34 22,36 20,36C18,36 15,34 14,29C13,24 19,22 20,16Z" fill="#ffe066"/>`);
    case "drop": return v(`<path d="M20,3C26,14 33,20 33,27A13,13 0 0 1 7,27C7,20 14,14 20,3Z" fill="${c}"/><ellipse cx="15" cy="25" rx="3" ry="5" fill="#fff" opacity=".6"/>`);
    case "leaf": return v(`<path d="M6,34C4,16 16,4 36,4C36,24 24,36 6,34Z" fill="${c}"/><path d="M8,32L30,10" stroke="#fff" stroke-width="2" opacity=".6"/>`);
    case "petal": return v(`<path d="M20,4C30,10 32,24 20,36C8,24 10,10 20,4Z" fill="${c}"/><path d="M20,8V30" stroke="#fff" stroke-width="1.5" opacity=".5"/>`);
    case "spark": return v(`<path d="M24,2L8,22H18L14,38L32,16H21Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`);
    case "rock": return v(`<path d="M6,26L12,8L28,5L36,20L29,35L11,34Z" fill="${c}"/><path d="M12,8L28,5L22,18Z" fill="#fff" opacity=".28"/>`);
    case "wind": return v(`<path d="M4,22C4,8 30,4 34,18C36,28 18,32 16,22C15,16 26,15 25,21" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`);
    case "star": return v(`<path d="M20,1L24,16L39,20L24,24L20,39L16,24L1,20L16,16Z" fill="${c}"/><circle cx="20" cy="20" r="4" fill="#fff"/>`);
    case "star5": return v(`<path d="M20,2L25,14L38,15L28,23L31,36L20,29L9,36L12,23L2,15L15,14Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`);
    case "moon": return v(`<path d="M27,3A17,17 0 1 0 37,30A14,14 0 1 1 27,3Z" fill="${c}" stroke="#fff" stroke-width="1.5" opacity=".95"/>`);
    case "snow": return v(`<g stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M20,3V37M5,11.5L35,28.5M5,28.5L35,11.5"/><path d="M20,9l-4,-4m4,4l4,-4M20,31l-4,4m4,-4l4,4" stroke-width="2"/></g><circle cx="20" cy="20" r="3" fill="#fff"/>`);
    case "bubble": return v(`<circle cx="20" cy="20" r="15" fill="${c}" opacity=".35"/><circle cx="20" cy="20" r="15" fill="none" stroke="${c}" stroke-width="2.5"/><ellipse cx="14" cy="13" rx="4" ry="2.6" fill="#fff" opacity=".8"/>`);
    case "note": return v(`<path d="M15,6V28M15,6L30,3V24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="11" cy="29" rx="5.5" ry="4" fill="${c}"/><ellipse cx="26" cy="25" rx="5.5" ry="4" fill="${c}"/>`);
    case "heart": return v(`<path d="M20,35C6,24 3,15 9,9C14,4 19,8 20,12C21,8 26,4 31,9C37,15 34,24 20,35Z" fill="${c}"/>`);
    case "dot": return v(`<circle cx="20" cy="20" r="17" fill="${c}" opacity=".3"/><circle cx="20" cy="20" r="10" fill="${c}"/><circle cx="20" cy="20" r="5" fill="#fff"/>`);
    case "ring": return v(`<circle cx="20" cy="20" r="15" fill="none" stroke="${c}" stroke-width="4"/><circle cx="20" cy="20" r="8" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>`);
    case "fist": return v(`<path d="M8,16Q8,9 15,9H28Q34,9 34,16V25Q34,33 26,33H14Q8,33 8,26Z" fill="${c}" stroke="#fff" stroke-width="2"/><path d="M15,9V19M21.5,9V19M28,9V19M8,21H27" stroke="#fff" stroke-width="1.6" opacity=".8"/>`);
    case "plus": return v(`<path d="M15,4H25V15H36V25H25V36H15V25H4V15H15Z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`);
    case "up": return v(`<path d="M20,3L35,20H26V37H14V20H5Z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`);
    case "down": return v(`<path d="M20,37L35,20H26V3H14V20H5Z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`);
    case "shard": return v(`<path d="M20,2L25,20L20,38L15,20Z" fill="${c}"/>`);
    case "claw": return `<svg viewBox="0 0 60 60"><g fill="none" stroke-linecap="round"><path d="M10,6Q26,26 22,54" stroke="${c}" stroke-width="7"/><path d="M28,4Q44,24 40,52" stroke="${c}" stroke-width="7"/><path d="M46,6Q60,24 56,48" stroke="${c}" stroke-width="7"/><path d="M10,6Q26,26 22,54M28,4Q44,24 40,52M46,6Q60,24 56,48" stroke="#fff" stroke-width="2.4"/></g></svg>`;
    case "jawT": return `<svg viewBox="0 0 80 40"><path d="M4,3H76V9L69,36L62,9L55,30L48,9L40,36L32,9L25,30L18,9L11,36L4,9Z" fill="#fff" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
    case "cres": return `<svg viewBox="0 0 100 100"><path d="M10,90Q30,10 92,8Q52,30 10,90Z" fill="${c}"/><path d="M14,84Q36,22 84,12Q50,32 14,84Z" fill="#fff" opacity=".8"/></svg>`;
    case "bolt": return `<svg viewBox="0 0 60 200" preserveAspectRatio="none"><path d="M34,0L14,70H30L8,140H24L12,200L50,112H32L52,50H34L46,0Z" fill="${c}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
    case "wave": return `<svg viewBox="0 0 120 80" preserveAspectRatio="none"><path d="M0,80V34Q14,6 34,22Q46,32 40,44Q58,10 80,24Q96,34 88,48Q104,24 120,36V80Z" fill="${c}"/><path d="M0,34Q14,6 34,22Q46,32 40,44Q58,10 80,24Q96,34 88,48Q104,24 120,36" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
    case "spike": return `<svg viewBox="0 0 40 60" preserveAspectRatio="none"><path d="M2,60L14,8L22,34L30,2L38,60Z" fill="${c}"/><path d="M14,8L22,34L16,60H8Z" fill="#fff" opacity=".22"/></svg>`;
    case "hex": return `<svg viewBox="0 0 100 100"><path d="M50,3L91,26V74L50,97L9,74V26Z" fill="${c}" opacity=".22"/><path d="M50,3L91,26V74L50,97L9,74V26Z" fill="none" stroke="${c}" stroke-width="4"/><path d="M50,3V97M9,26L91,74M91,26L9,74" stroke="#fff" stroke-width="1.2" opacity=".5"/></svg>`;
    case "ice": return `<svg viewBox="0 0 100 100"><path d="M50,2L70,30L96,42L78,66L82,96L50,84L18,96L22,66L4,42L30,30Z" fill="${c}" opacity=".55" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M50,2L50,84M4,42L78,66M96,42L22,66" stroke="#fff" stroke-width="1.5" opacity=".7"/></svg>`;
    case "zzz": return `<svg viewBox="0 0 40 40"><text x="20" y="30" text-anchor="middle" font-size="30" font-weight="900" fill="${c}" stroke="#fff" stroke-width="1.2" font-family="sans-serif">Z</text></svg>`;
  }
  return SH("dot",c) }

/* ---------- tiện ích ---------- */
function geo(who){ const s=SC(); const r=s?s.getBoundingClientRect():{width:640,height:400}; const W=r.width,H=r.height, tw=who==="me"?"foe":"me";
  return {W,H,ux:POS[who][0],uy:POS[who][1],tx:POS[tw][0],ty:POS[tw][1],dx:(POS[tw][0]-POS[who][0])/100*W,dy:(POS[tw][1]-POS[who][1])/100*H} }
function mk(html,x,y,w,cls,par){ const p=par||L(); if(!p) return null; const d=document.createElement("div"); d.className="fx-p "+(cls||""); d.style.left=x+"%"; d.style.top=y+"%"; if(w) d.style.width=w+"%"; d.innerHTML=html||""; p.appendChild(d); return d }
const TR=(x,y,ex)=>`translate(calc(-50% + ${Math.round(x)}px),calc(-50% + ${Math.round(y)}px)) ${ex||""}`;
function go(d,kf,opt){ if(!d) return Promise.resolve(); return fin(d.animate(kf,Object.assign({fill:"forwards"},opt))).then(()=>d.remove()) }
function flash(col,op,ms){ const d=mk("",50,50,0,"fx-flash"); if(!d) return; d.style.background=col||"#fff"; go(d,[{opacity:op==null?.8:op},{opacity:0}],{duration:ms||360}) }
function dim(ms,col){ const s=SC(); if(!s) return; const d=document.createElement("div"); d.className="fx-dim"; if(col) d.style.background=col; s.appendChild(d); fin(d.animate([{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],{duration:ms||1200})).then(()=>d.remove()) }
function shake(pw,ms){ const s=SC(); if(!s) return; const a=pw||4; const kf=[{transform:"none"}]; for(let i=0;i<7;i++) kf.push({transform:`translate(${rnd(-a,a).toFixed(1)}px,${rnd(-a,a).toFixed(1)}px)`}); kf.push({transform:"none"}); s.animate(kf,{duration:ms||320}) }
function snd(k){ const t=window.V12&&V12.tone; if(!t) return; try{ const S={hit:[[392,523],.05,"square",.045],swish:[[880,660,440],.03,"sine",.035],fire:[[180,220,160,240],.05,"sawtooth",.04],water:[[523,392,587,440],.05,"sine",.05],leaf:[[784,988,880],.04,"triangle",.04],
    elec:[[1568,196,1760,220,1568],.03,"square",.04],earth:[[98,82,110,73],.08,"sawtooth",.06],wind:[[330,392,466,554],.06,"sine",.035],light:[[1047,1319,1568,2093],.06,"sine",.045],dark:[[233,208,185,156],.09,"triangle",.05],
    boom:[[131,98,65],.1,"sawtooth",.07],up:[[523,659,784,1047],.06,"triangle",.05],down:[[784,622,494,392],.07,"triangle",.05],heal:[[523,659,784,1047],.07,"sine",.05],shield:[[392,784,1175],.07,"sine",.05],
    note:[[659,784,880,784,659],.09,"sine",.045],ice:[[2093,1760,2349],.05,"sine",.04],poison:[[311,277,311,247],.08,"triangle",.045],charge:[[262,330,392,523,659],.07,"sine",.04],ult:[[392,523,659,880,1175],.05,"triangle",.06]}[k]; if(S) t.apply(V12,S) }catch(e){} }
const TS={fire:"fire",water:"water",plant:"leaf",elec:"elec",earth:"earth",air:"wind",light:"light",shadow:"dark",none:"hit",ice:"ice",poison:"poison",fight:"hit",bug:"leaf",rock:"earth",ghost:"dark",dragon:"fire",steel:"hit",psychic:"light"};
function impact(c,big){ const n=big?12:7; const r=mk("",c.g.tx,c.g.ty,big?20:13,"fx-ring"); if(r){ r.style.borderColor=c.col; go(r,[{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:"translate(-50%,-50%) scale(2.3)",opacity:0}],{duration:460,easing:"ease-out"}) }
  const st=mk(SH("star","#fff"),c.g.tx,c.g.ty,big?22:14); go(st,[{transform:"translate(-50%,-50%) scale(.2) rotate(0)",opacity:1},{transform:"translate(-50%,-50%) scale(1.3) rotate(40deg)",opacity:0}],{duration:300});
  for(let i=0;i<n;i++){ const a=Math.random()*6.283, d=rnd(.1,.22)*c.g.W; const p=mk(SH(i%3?"shard":c.part,i%2?c.col:"#fff"),c.g.tx,c.g.ty,rnd(3,6)); go(p,[{transform:TR(0,0,`rotate(${a+1.57}rad) scale(1)`),opacity:1},{transform:TR(Math.cos(a)*d,Math.sin(a)*d,`rotate(${a+1.57}rad) scale(.3)`),opacity:0}],{duration:rnd(320,560),easing:"ease-out"}) } }
function userPulse(c,sc){ const e=EL(c.who); if(e) e.animate([{transform:"none",filter:"none"},{transform:`scale(${sc||1.08})`,filter:`drop-shadow(0 0 10px ${c.col}) brightness(1.25)`},{transform:"none",filter:"none"}],{duration:420}) }
function recoil(c){ const e=EL(c.who); if(e) e.animate([{transform:"none"},{transform:`translate(${-7*c.dir}%,${4*c.dir}%) scale(1.04,.95)`},{transform:"none"}],{duration:260}) }
function sprinkle(c,x,y,n,spread,up){ for(let i=0;i<n;i++){ const p=mk(SH(c.part,c.col),x+rnd(-spread,spread),y+rnd(-spread,spread)*.6,rnd(3,6)); go(p,[{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:TR(rnd(-10,10),-(up||30)*.4,"scale(1)"),opacity:1,offset:.3},{transform:TR(rnd(-16,16),-(up||30),"scale(.5)"),opacity:0}],{duration:rnd(600,1000),delay:i*40}) } }

/* ---------- các kiểu hoạt cảnh ---------- */
const K={};
K.tackle=async c=>{ const e=EL(c.who); snd("swish"); if(e) e.animate([{transform:"none"},{transform:`translate(${-c.g.dx*.06}px,${-c.g.dy*.06}px) scale(.95,1.04)`,offset:.22},{transform:`translate(${c.g.dx*.58}px,${c.g.dy*.58}px) scale(1.08)`,offset:.55},{transform:`translate(${c.g.dx*.5}px,${c.g.dy*.5}px)`,offset:.66},{transform:"none"}],{duration:520,easing:"ease-in-out"});
  for(let i=0;i<4;i++){ const p=mk(SH("dot","#fff"),c.g.ux,c.g.uy+6,rnd(3,5)); go(p,[{transform:TR(0,0),opacity:.7},{transform:TR(-c.g.dx*.12+rnd(-8,8),rnd(-4,10),"scale(.2)"),opacity:0}],{duration:400,delay:i*30}) }
  await wait(285); impact(c,c.n>1); snd("hit") };
K.slash=async c=>{ recoil(c); snd("swish"); const cnt=c.n>1?2:1; for(let i=0;i<cnt;i++){ const d=mk(SH("claw",c.col),c.g.tx+(i?3:-2),c.g.ty,24+c.n*3,"fx-clip"); if(d){ d.style.transform=`translate(-50%,-50%) ${i?"scaleX(-1)":""}`; go(d,[{clipPath:"inset(0 0 100% 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 0)",opacity:0}],{duration:300}) } await wait(150); snd("hit") } impact(c) };
K.bite=async c=>{ recoil(c); const w=19+c.n*2; const a=mk(SH("jawT",c.col),c.g.tx,c.g.ty,w,"fx-w2"), b=mk(SH("jawT",c.col),c.g.tx,c.g.ty,w,"fx-w2"); const o=c.g.H*.22;
  go(a,[{transform:TR(0,-o),opacity:0},{transform:TR(0,-o*.9),opacity:1,offset:.3},{transform:TR(0,-o*.18),opacity:1,offset:.6},{transform:TR(0,-o*.18),opacity:1,offset:.8},{transform:TR(0,-o*.5),opacity:0}],{duration:520});
  go(b,[{transform:TR(0,o,"scaleY(-1)"),opacity:0},{transform:TR(0,o*.9,"scaleY(-1)"),opacity:1,offset:.3},{transform:TR(0,o*.18,"scaleY(-1)"),opacity:1,offset:.6},{transform:TR(0,o*.18,"scaleY(-1)"),opacity:1,offset:.8},{transform:TR(0,o*.5,"scaleY(-1)"),opacity:0}],{duration:520});
  await wait(310); snd("hit"); impact(c,c.n>1) };
K.punch=async c=>{ recoil(c); snd("swish"); const d=mk(SH("fist",c.col),c.g.ux,c.g.uy,12+c.n*3); go(d,[{transform:TR(0,0,"scale(.5)"),opacity:.6},{transform:TR(c.g.dx,c.g.dy,"scale(1.5)"),opacity:1,offset:.75},{transform:TR(c.g.dx,c.g.dy,"scale(2)"),opacity:0}],{duration:340,easing:"ease-in"});
  await wait(255); impact(c,true); snd("boom"); if(c.n>1) shake(3) };
K.shoot=async c=>{ recoil(c); snd(c.s); const n=c.n>=3?5:c.n>=2?3:1; let last; for(let i=0;i<n;i++){ const p=mk(SH(c.part,c.col),c.g.ux,c.g.uy,8+c.n*1.6,"fx-glow"); const arc=-c.g.H*rnd(.08,.2), ox=rnd(-12,12), oy=rnd(-10,10);
    last=go(p,[{transform:TR(0,0,"scale(.4) rotate(0)"),opacity:.9},{transform:TR(c.g.dx*.5+ox,c.g.dy*.5+arc,"scale(1) rotate(200deg)"),opacity:1},{transform:TR(c.g.dx+ox*.4,c.g.dy+oy*.4,"scale(1.25) rotate(380deg)"),opacity:1}],{duration:420,delay:i*85,easing:"ease-in"});
    for(let j=1;j<4;j++){ const t=mk(SH("dot",c.col),c.g.ux,c.g.uy,3); go(t,[{transform:TR(0,0),opacity:0},{transform:TR(c.g.dx*.5+ox,c.g.dy*.5+arc,"scale(.8)"),opacity:.7},{transform:TR(c.g.dx+ox*.4,c.g.dy+oy*.4,"scale(.2)"),opacity:0}],{duration:420,delay:i*85+j*45,easing:"ease-in"}) } }
  await wait(420+(n-1)*85-40); impact(c,c.n>1) };
K.beam=async c=>{ userPulse(c,1.1); snd("charge"); const ch=mk(SH("dot",c.col),c.g.ux+c.dir*5,c.g.uy-4*c.dir,14,"fx-glow"); go(ch,[{transform:"translate(-50%,-50%) scale(.2)",opacity:.4},{transform:"translate(-50%,-50%) scale(1.2)",opacity:1}],{duration:300}); await wait(300); snd(c.s);
  const len=Math.hypot(c.g.dx,c.g.dy), ang=Math.atan2(c.g.dy,c.g.dx); const b=document.createElement("div"); b.className="fx-beam"; b.style.cssText=`left:${c.g.ux+c.dir*5}%;top:${c.g.uy-4*c.dir}%;width:${Math.round(len)}px;height:${Math.round(c.g.H*(.05+c.n*.022))}px;--c:${c.col};transform:translateY(-50%) rotate(${ang}rad) scaleX(0)`;
  if(c.rainbow) b.style.background="linear-gradient(180deg,#ff8fa3,#ffb347,#ffe066,#8ce99a,#74c0fc,#b197fc)"; L().appendChild(b);
  const r=`translateY(-50%) rotate(${ang}rad)`; fin(b.animate([{transform:r+" scaleX(0) scaleY(.4)",opacity:1},{transform:r+" scaleX(1) scaleY(1)",opacity:1,offset:.25},{transform:r+" scaleX(1) scaleY(1.15)",opacity:1,offset:.7},{transform:r+" scaleX(1) scaleY(.1)",opacity:0}],{duration:620,fill:"forwards"})).then(()=>b.remove());
  await wait(170); impact(c,true); flash(c.col,.35); if(c.n>1) shake(3,400);
  for(let i=0;i<5;i++){ setTimeout(()=>sprinkle(c,c.g.tx,c.g.ty,2,5,24),i*70) } await wait(120) };
K.burst=async c=>{ recoil(c); snd(c.s); const p=mk(SH(c.part,c.col),c.g.ux,c.g.uy,9,"fx-glow"); await go(p,[{transform:TR(0,0,"scale(.5)")},{transform:TR(c.g.dx,c.g.dy,"scale(1.2)")}],{duration:300,easing:"ease-in"});
  snd("boom"); flash(c.col,.4); shake(3+c.n); impact(c,true); for(let i=0;i<2+c.n;i++){ const r=mk("",c.g.tx,c.g.ty,16,"fx-ring"); if(r){ r.style.borderColor=i%2?"#fff":c.col; go(r,[{transform:"translate(-50%,-50%) scale(.1)",opacity:1},{transform:`translate(-50%,-50%) scale(${2.4+i*.7})`,opacity:0}],{duration:520,delay:i*90,easing:"ease-out"}) } } };
K.firework=async c=>{ recoil(c); snd("swish"); const up=c.g.H*.2; const p=mk(SH("dot",c.col),c.g.ux,c.g.uy,5,"fx-glow"); await go(p,[{transform:TR(0,0)},{transform:TR(c.g.dx,c.g.dy-up)}],{duration:420,easing:"ease-out"});
  const cols=["#ff6b6b","#ffd43b","#69db7c","#74c0fc","#f783ac","#fff"]; for(let k=0;k<c.n+1;k++){ setTimeout(()=>{ snd("boom"); flash(cols[k%6],.12); const ox=rnd(-8,8), oy=rnd(-6,6); for(let i=0;i<16;i++){ const a=i/16*6.283, d=rnd(.14,.2)*c.g.W; const s=mk(SH("dot",cols[(i+k)%6]),c.g.tx+ox,c.g.ty-up/c.g.H*100+oy,3.4); go(s,[{transform:TR(0,0),opacity:1},{transform:TR(Math.cos(a)*d,Math.sin(a)*d),opacity:1,offset:.6},{transform:TR(Math.cos(a)*d*1.1,Math.sin(a)*d*1.1+26,"scale(.3)"),opacity:0}],{duration:780,easing:"ease-out"}) } },k*200) }
  await wait(260); impact(c) };
K.rain=async c=>{ userPulse(c); snd(c.s); if(c.n>1) dim(1300); const n=6+c.n*4; for(let i=0;i<n;i++){ const sx=rnd(-16,16), p=mk(SH(c.part,i%4===3?"#fff":c.col),c.g.tx+sx+rnd(-4,10),-8,rnd(6,10),"fx-glow"); const ty=(c.g.ty+8+rnd(-6,6))/100*c.g.H+c.g.H*.08;
    go(p,[{transform:TR(0,0,"rotate(0)"),opacity:1},{transform:TR(-sx*.3*c.g.W/100,ty,"rotate(260deg)"),opacity:1,offset:.9},{transform:TR(-sx*.3*c.g.W/100,ty+8,"scale(.2)"),opacity:0}],{duration:rnd(380,520),delay:i*70,easing:"ease-in"}); if(i%3===1) setTimeout(()=>{ snd("hit"); impact(c) },i*70+420) }
  await wait(n*70*.55+380); if(c.n>1) shake(3,400) };
K.bolt=async c=>{ userPulse(c,1.06); snd("charge"); await wait(180); const hits=c.n>=3?3:c.n; for(let i=0;i<hits;i++){ snd("elec"); flash("#fffbe0",.7,200); const b=mk(SH("bolt",c.col),c.g.tx+rnd(-3,3),c.g.ty/2-2,9+c.n*2,"fx-tall"); if(b){ b.style.height=(c.g.ty+8)+"%"; b.style.aspectRatio="auto"; b.style.transform=`translate(-50%,-50%) scaleX(${i%2?-1:1})`; go(b,[{opacity:1},{opacity:.2,offset:.3},{opacity:1,offset:.5},{opacity:0}],{duration:300}) } shake(3+c.n,220); await wait(i<hits-1?160:90) }
  impact(c,true); for(let i=0;i<6;i++){ const s=mk(SH("spark",c.col),c.g.tx+rnd(-10,10),c.g.ty+rnd(-8,8),rnd(4,7)); go(s,[{opacity:1,transform:"translate(-50%,-50%) scale(1)"},{opacity:0,transform:`translate(-50%,-50%) scale(.3) rotate(${rnd(-90,90)}deg)`}],{duration:rnd(300,600),delay:i*50}) } };
K.zap=async c=>{ recoil(c); snd("elec"); for(let i=0;i<5+c.n*2;i++){ const s=mk(SH("spark",c.col),c.g.tx+rnd(-9,9),c.g.ty+rnd(-9,7),rnd(5,9)); go(s,[{opacity:0,transform:"translate(-50%,-50%) scale(.4)"},{opacity:1,transform:`translate(-50%,-50%) scale(1.1) rotate(${rnd(-40,40)}deg)`,offset:.3},{opacity:0,transform:"translate(-50%,-50%) scale(.6)"}],{duration:280,delay:i*55}) } await wait(240); flash("#fffbe0",.3,160); impact(c) };
K.whirl=async c=>{ userPulse(c); snd(c.s); const n=8+c.n*3, R=c.g.W*(.07+c.n*.02); for(let i=0;i<n;i++){ const a0=i/n*6.283, p=mk(SH(c.part,i%3?c.col:"#fff"),c.g.tx,c.g.ty,rnd(5,8)); const kf=[]; for(let s=0;s<=10;s++){ const a=a0+s/10*6.283*1.6, rr=R*(1-s/14); kf.push({transform:TR(Math.cos(a)*rr,Math.sin(a)*rr*.45-s*c.g.H*.012,`rotate(${a}rad)`),opacity:s===0||s===10?0:1}) } go(p,kf,{duration:900,delay:i*25}) }
  for(let i=0;i<3;i++){ const r=mk("",c.g.tx,c.g.ty+4-i*5,22-i*4,"fx-ell"); if(r){ r.style.borderColor=c.col; go(r,[{transform:"translate(-50%,-50%) scale(.3) rotate(0)",opacity:0},{transform:"translate(-50%,-50%) scale(1) rotate(180deg)",opacity:.9,offset:.4},{transform:"translate(-50%,-50%) scale(1.3) rotate(360deg)",opacity:0}],{duration:800,delay:i*120}) } }
  await wait(520); impact(c,c.n>1); if(c.n>1) shake(3) };
K.gust=async c=>{ recoil(c); snd("wind"); const n=5+c.n*2; for(let i=0;i<n;i++){ const oy=rnd(-14,14), p=mk(SH(i%3===2?c.part:"wind",i%2?c.col:"#fff"),c.g.ux,c.g.uy+oy*.3,rnd(7,11)); go(p,[{transform:TR(0,0,"scale(.5)"),opacity:0},{transform:TR(c.g.dx*.5,c.g.dy*.5+oy,"scale(1) rotate(120deg)"),opacity:.95},{transform:TR(c.g.dx*1.25,c.g.dy*1.25+oy,"scale(.7) rotate(300deg)"),opacity:0}],{duration:460,delay:i*55,easing:"ease-in"}) }
  for(let i=0;i<4;i++){ const l=document.createElement("div"); l.className="fx-streak"; const ang=Math.atan2(c.g.dy,c.g.dx); l.style.cssText=`left:${c.g.ux+rnd(-4,10)}%;top:${c.g.uy+rnd(-14,6)}%;width:${c.g.W*.2}px;transform:rotate(${ang}rad)`; L().appendChild(l); fin(l.animate([{transform:`rotate(${ang}rad) translateX(0)`,opacity:0},{opacity:.8,offset:.3},{transform:`rotate(${ang}rad) translateX(${Math.hypot(c.g.dx,c.g.dy)}px)`,opacity:0}],{duration:380,delay:i*70})).then(()=>l.remove()) }
  await wait(380); impact(c) };
K.wave=async c=>{ userPulse(c); snd("water"); const w=mk(SH("wave",c.col),c.who==="me"?-30:130,c.g.ty+6,60+c.n*10,"fx-wide"); if(w){ w.style.opacity=.92; const dist=c.g.W*1.5*c.dir; go(w,[{transform:TR(0,c.g.H*.18,`scaleX(${c.dir})`)},{transform:TR(dist*.55,0,`scaleX(${c.dir}) scaleY(1.2)`),offset:.55},{transform:TR(dist,c.g.H*.1,`scaleX(${c.dir}) scaleY(.7)`),opacity:0}],{duration:900,easing:"ease-in-out"}) }
  await wait(440); snd("boom"); shake(2+c.n,380); impact(c,true); sprinkle(Object.assign({},c,{part:"drop"}),c.g.tx,c.g.ty,8,9,40) };
K.quake=async c=>{ const e=EL(c.who); if(e) e.animate([{transform:"none"},{transform:"translateY(-14%)"},{transform:"translateY(3%) scale(1.06,.92)"},{transform:"none"}],{duration:380}); await wait(260); snd("earth"); shake(5+c.n*2,620);
  for(let i=0;i<4+c.n;i++){ const x=c.g.tx+(i-2-c.n/2)*5.5+rnd(-1,1), s=mk(SH("spike",c.col),x,c.g.ty+9,rnd(6,9),"fx-spk"); if(s){ s.style.aspectRatio="2/3"; go(s,[{transform:"translate(-50%,-100%) scaleY(0)",opacity:1},{transform:"translate(-50%,-100%) scaleY(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-100%) scaleY(1)",opacity:1,offset:.75},{transform:"translate(-50%,-100%) scaleY(.2)",opacity:0}],{duration:700,delay:i*45}) } }
  for(let i=0;i<8;i++){ const p=mk(SH("rock",i%2?c.col:"#d9c2a0"),c.g.tx+rnd(-12,12),c.g.ty+8,rnd(3,5)); go(p,[{transform:TR(0,0),opacity:1},{transform:TR(rnd(-30,30),-rnd(30,70),"rotate(200deg)"),opacity:1,offset:.5},{transform:TR(rnd(-40,40),10,"rotate(400deg)"),opacity:0}],{duration:rnd(500,800),delay:i*30}) }
  await wait(200); impact(c,true) };
K.rockfall=async c=>{ userPulse(c); snd("earth"); const n=4+c.n*2; for(let i=0;i<n;i++){ const p=mk(SH("rock",i%2?c.col:"#6e5a3a"),c.g.tx+rnd(-12,12),-10,rnd(9,15)); const ty=(c.g.ty+12)/100*c.g.H+rnd(0,12); go(p,[{transform:TR(0,0,"rotate(0)")},{transform:TR(0,ty,"rotate(140deg)"),offset:.8,easing:"ease-in"},{transform:TR(rnd(-20,20),ty-14,"rotate(200deg) scale(.6)"),opacity:0}],{duration:520,delay:i*90}); setTimeout(()=>{ snd("boom"); shake(3,160) },i*90+400) }
  await wait(n*90*.5+400); impact(c,true) };
K.vine=async c=>{ recoil(c); snd("leaf"); const s=SC(); const svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","fx-svg"); svg.setAttribute("viewBox","0 0 100 100"); svg.setAttribute("preserveAspectRatio","none");
  const mxp=(c.g.ux+c.g.tx)/2, myp=Math.min(c.g.uy,c.g.ty)-14; svg.innerHTML=[0,1].slice(0,c.n>1?2:1).map(i=>`<path d="M${c.g.ux},${c.g.uy} Q${mxp+(i?14:-10)},${myp+(i?22:0)} ${c.g.tx},${c.g.ty}" fill="none" stroke="${i?"#2f9e44":c.col}" stroke-width="${i?1.2:1.8}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`).join(""); L().appendChild(svg);
  svg.querySelectorAll("path").forEach((p,i)=>p.animate([{strokeDashoffset:100},{strokeDashoffset:0,offset:.45},{strokeDashoffset:0,offset:.8},{strokeDashoffset:-100}],{duration:760,delay:i*80,fill:"forwards"})); setTimeout(()=>svg.remove(),900);
  await wait(360); snd("hit"); impact(Object.assign({},c,{part:"leaf"}),c.n>1); sprinkle(Object.assign({},c,{part:"leaf"}),c.g.tx,c.g.ty,6,8,34) };
K.smoke=async c=>{ userPulse(c); snd("dark"); dim(1000,"rgba(20,8,40,.55)"); const n=8+c.n*3; for(let i=0;i<n;i++){ const a=Math.random()*6.283, d=c.g.W*rnd(.14,.24), p=mk(SH("dot",i%3?c.col:"#2b1a4a"),c.g.tx,c.g.ty,rnd(9,16),"fx-blur"); go(p,[{transform:TR(Math.cos(a)*d,Math.sin(a)*d,"scale(.5)"),opacity:0},{transform:TR(Math.cos(a)*d*.4,Math.sin(a)*d*.4,"scale(1.1)"),opacity:.85,offset:.6},{transform:TR(0,0,"scale(.3)"),opacity:0}],{duration:720,delay:i*30}) }
  const m=mk(SH(c.part==="moon"?"moon":c.part,c.col),c.g.tx,c.g.ty,18,"fx-glow"); go(m,[{transform:"translate(-50%,-50%) scale(.2) rotate(-40deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1.2) rotate(0)",opacity:1,offset:.6},{transform:"translate(-50%,-50%) scale(1.8)",opacity:0}],{duration:760});
  await wait(560); impact(c,c.n>1) };
K.crescent=async c=>{ recoil(c); snd("swish"); dim(800,"rgba(20,8,40,.5)"); const d=mk(SH("cres",c.col),c.g.tx,c.g.ty,34+c.n*4,"fx-glow"); go(d,[{transform:TR(-c.g.W*.12*c.dir,c.g.H*.1,`rotate(${-50*c.dir}deg) scale(.6)`),opacity:0},{transform:TR(0,0,"rotate(0) scale(1.1)"),opacity:1,offset:.45},{transform:TR(c.g.W*.1*c.dir,-c.g.H*.08,`rotate(${40*c.dir}deg) scale(1.2)`),opacity:0}],{duration:460,easing:"ease-out"});
  await wait(210); snd("hit"); flash(c.col,.3); impact(c,true); shake(3) };
K.sound=async c=>{ userPulse(c,1.12); snd(c.note?"note":"down"); const ang=Math.atan2(c.g.dy,c.g.dx)*57.3; for(let i=0;i<4+c.n;i++){ const r=mk("",c.g.ux,c.g.uy,10,"fx-arc"); if(r){ r.style.borderColor=i%2?"#fff":c.col; go(r,[{transform:TR(0,0,`rotate(${ang}deg) scale(.3)`),opacity:.9},{transform:TR(c.g.dx,c.g.dy,`rotate(${ang}deg) scale(${1.6+i*.2})`),opacity:0}],{duration:620,delay:i*110,easing:"ease-out"}) } }
  if(c.note) for(let i=0;i<6;i++){ const p=mk(SH("note",i%2?c.col:"#fff"),c.g.ux,c.g.uy-6,rnd(6,9)); go(p,[{transform:TR(0,0,"scale(.5)"),opacity:0},{transform:TR(c.g.dx*.5+rnd(-20,20),c.g.dy*.5-rnd(10,40),"scale(1) rotate(-15deg)"),opacity:1},{transform:TR(c.g.dx+rnd(-16,16),c.g.dy-rnd(0,30),"scale(.8) rotate(15deg)"),opacity:0}],{duration:900,delay:i*110}) }
  await wait(560); const t=EL(c.tw); if(t) t.animate([{transform:"none"},{transform:"translateX(-3%) rotate(-2deg)"},{transform:"translateX(3%) rotate(2deg)"},{transform:"none"}],{duration:300}) };
K.pillar=async c=>{ userPulse(c); snd("charge"); if(c.n>1) dim(1100); await wait(200); snd(c.s); const p=document.createElement("div"); p.className="fx-pillar"; p.style.cssText=`left:${c.g.tx}%;top:0;height:${c.g.ty+10}%;width:${10+c.n*4}%;--c:${c.col}`; L().appendChild(p);
  fin(p.animate([{transform:"translateX(-50%) scaleX(.05)",opacity:0},{transform:"translateX(-50%) scaleX(1)",opacity:1,offset:.25},{transform:"translateX(-50%) scaleX(1.1)",opacity:1,offset:.7},{transform:"translateX(-50%) scaleX(.05)",opacity:0}],{duration:700,fill:"forwards"})).then(()=>p.remove());
  await wait(190); flash(c.col,.35); impact(c,true); shake(2+c.n,420); for(let i=0;i<4;i++) setTimeout(()=>sprinkle(c,c.g.tx,c.g.ty+4,3,7,60),i*80) };
K.drainOut=async c=>{ K.shoot(c) };

/* tự thân / trạng thái */
K.aura=async c=>{ snd("up"); const e=EL(c.who); if(e) e.animate([{filter:"none"},{filter:`drop-shadow(0 0 14px ${c.col}) brightness(1.35)`},{filter:"none"}],{duration:800}); const r=mk("",c.g.ux,c.g.uy+9,26,"fx-ell"); if(r){ r.style.borderColor=c.col; go(r,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.3)",opacity:0}],{duration:700}) }
  for(let i=0;i<6;i++){ const p=mk(SH("up",c.col),c.g.ux+rnd(-11,11),c.g.uy+8,rnd(4,7)); go(p,[{transform:TR(0,0),opacity:0},{transform:TR(0,-c.g.H*.12),opacity:1,offset:.3},{transform:TR(0,-c.g.H*.32),opacity:0}],{duration:800,delay:i*70}) } await wait(520) };
K.down=async c=>{ snd("down"); const who=c.self?c.who:c.tw, x=c.self?c.g.ux:c.g.tx, y=c.self?c.g.uy:c.g.ty; const e=EL(who); if(e) e.animate([{filter:"none",transform:"none"},{filter:"brightness(.7) saturate(.6) hue-rotate(180deg)",transform:"scale(.95)"},{filter:"none",transform:"none"}],{duration:700});
  for(let i=0;i<6;i++){ const p=mk(SH("down","#74a9ff"),x+rnd(-11,11),y-14,rnd(4,7)); go(p,[{transform:TR(0,0),opacity:0},{transform:TR(0,c.g.H*.1),opacity:1,offset:.3},{transform:TR(0,c.g.H*.26),opacity:0}],{duration:800,delay:i*70}) } await wait(480) };
K.heal=async c=>{ snd("heal"); const e=EL(c.who); if(e) e.animate([{filter:"none"},{filter:"drop-shadow(0 0 14px #69db7c) brightness(1.3)"},{filter:"none"}],{duration:900});
  for(let i=0;i<9;i++){ const p=mk(SH(i%3?"plus":c.part==="moon"?"moon":"star",i%3?"#69db7c":"#d8f5a2"),c.g.ux+rnd(-12,12),c.g.uy+rnd(0,10),rnd(4,7),"fx-glow"); go(p,[{transform:TR(0,0,"scale(.3)"),opacity:0},{transform:TR(rnd(-6,6),-c.g.H*.1,"scale(1)"),opacity:1,offset:.35},{transform:TR(rnd(-10,10),-c.g.H*.3,"scale(.5)"),opacity:0}],{duration:1000,delay:i*70}) } await wait(600) };
K.shield=async c=>{ snd("shield"); const h=mk(SH("hex",c.col),c.g.ux,c.g.uy,34,"fx-glow"); go(h,[{transform:"translate(-50%,-50%) scale(.3) rotate(-30deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1.08) rotate(0)",opacity:1,offset:.35},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.7},{transform:"translate(-50%,-50%) scale(1.15)",opacity:0}],{duration:900}); await wait(560) };
K.charge=async c=>{ snd("charge"); for(let i=0;i<12;i++){ const a=Math.random()*6.283, d=c.g.W*rnd(.12,.2), p=mk(SH("dot",c.col),c.g.ux,c.g.uy,rnd(3,5)); go(p,[{transform:TR(Math.cos(a)*d,Math.sin(a)*d),opacity:0},{opacity:1,offset:.4},{transform:TR(0,0,"scale(.3)"),opacity:0}],{duration:560,delay:i*30}) } const e=EL(c.who); if(e) e.animate([{filter:"none",transform:"none"},{filter:`drop-shadow(0 0 16px ${c.col}) brightness(1.5)`,transform:"scale(1.1)"},{filter:"none",transform:"none"}],{duration:900}); await wait(650) };
K.poison=async c=>{ snd("poison"); const cc=Object.assign({},c,{col:"#ae3ec9",part:"bubble"}); for(let i=0;i<8;i++){ const p=mk(SH("bubble","#ae3ec9"),c.g.tx+rnd(-11,11),c.g.ty+8,rnd(4,8)); go(p,[{transform:TR(0,0,"scale(.3)"),opacity:0},{transform:TR(rnd(-6,6),-c.g.H*.12,"scale(1)"),opacity:1,offset:.4},{transform:TR(rnd(-8,8),-c.g.H*.26,"scale(1.3)"),opacity:0}],{duration:900,delay:i*70}) } const e=EL(c.tw); if(e) e.animate([{filter:"none"},{filter:"hue-rotate(250deg) saturate(1.6)"},{filter:"none"}],{duration:800}); await wait(480); void cc };
K.freeze=async c=>{ snd("ice"); const h=mk(SH("ice","#a5d8ff"),c.g.tx,c.g.ty,32,"fx-glow"); go(h,[{transform:"translate(-50%,-50%) scale(.2)",opacity:0},{transform:"translate(-50%,-50%) scale(1.1)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.75},{transform:"translate(-50%,-50%) scale(1.2)",opacity:0}],{duration:1000}); flash("#e7f5ff",.4);
  for(let i=0;i<7;i++){ const p=mk(SH("snow","#fff"),c.g.tx+rnd(-13,13),c.g.ty-rnd(4,16),rnd(3,6)); go(p,[{transform:TR(0,0,"rotate(0)"),opacity:1},{transform:TR(rnd(-10,10),c.g.H*.18,"rotate(180deg)"),opacity:0}],{duration:900,delay:i*60}) } await wait(520) };

/* ---------- chọn hoạt cảnh cho chiêu ---------- */
const BYID={butsukaru:"tackle",hikkaku:"slash",kamitsuku:"bite",hoeru:"sound",kakureru:"shield",hirune:"heal",sumou:"punch",
  happa:"shoot",tsuru:"vine",kougousei:"heal",shinrinyoku:"heal",hanafubuki:["whirl",{part:"petal",col:"#ffa8c5"}],kodamagaeshi:["rain",{part:"leaf"}],
  hibana:"shoot",takibi:"pillar",kitsunebi_m:["whirl",{part:"flame"}],hanabi:"firework",homuranomai:["whirl",{part:"flame"}],chagama:"quake",
  mizushibuki:"shoot",awa:["shoot",{part:"bubble"}],niwakaame:"rain",uzu:"whirl",takinobori:"wave",amanogawa:["rain",{part:"star5",col:"#a5d8ff"}],
  seidenki:"zap",inazuma_m:"bolt",raimei:"bolt",kaminaridaiko:"bolt",raikou:["beam",{rainbow:1}],
  dorodango:"shoot",ishikoro:"shoot",bakeru:"shield",harazutsumi:"charge",yamakuzure:"rockfall",
  soyokaze_m:"gust",habataki:"gust",tsumujikaze_m:"whirl",tatsumaki:"whirl",uchiwa:"gust",
  hikari:"beam",suzunone:["sound",{note:1,self:1}],omamori:"shield",niji:["beam",{rainbow:1}],hinode:"pillar",shishimai:["rain",{part:"star5"}],
  odokasu:"smoke",yokaze:["gust",{col:"#8a5cc4"}],komoriuta:["sound",{note:1}],tsukiakari:["heal",{part:"moon"}],akumu:"smoke",bakeneko:"crescent",yumekui:"smoke"};
const ANV={"Lao vào":"tackle","Vết cào":"slash","Cắn":"bite","Đấm đá":"punch","Bắn hạt":"shoot","Tia sáng":"beam","Nổ":"burst","Mưa từ trời":"rain","Sét đánh":"bolt","Lốc xoáy":"whirl","Sóng quét":"wave","Đất rung":"quake","Dây quấn":"vine","Khói bóng tối":"smoke","Sóng âm":"sound","Hào quang":"aura","Mũi tên xuống":"down","Hồi máu":"heal","Khiên":"shield","Bọt độc":"poison","Đóng băng":"freeze","Tích lực":"charge","Gió quét":"gust","Cột sáng":"pillar","Pháo hoa":"firework","Trăng khuyết":"crescent","Đá rơi":"rockfall","Tia điện":"zap"};
function pickKind(m){ if(m.an&&(K[m.an]||ANV[m.an])) return [K[m.an]?m.an:ANV[m.an],m.ao||{}]; const b=BYID[m.id]; if(b) return Array.isArray(b)?b:[b,{}];
  if(!m.p){ return [{heal:"heal",cure:"heal",shield:"shield",protect:"shield",atkUp:"aura",defUp:"aura",spdUp:"aura",sleep:"sound",atkDn:"sound",defDn:"sound",spdDn:"sound",poison:"poison",freeze:"freeze"}[m.e]||"aura",m.e==="sleep"?{note:1}:{}] }
  const p=m.p, T={none:p<=45?"tackle":p<=70?"slash":"punch",fire:p<60?"shoot":p<95?"pillar":"burst",water:p<60?"shoot":p<95?"whirl":"wave",plant:p<50?"shoot":p<80?"vine":"rain",elec:p<50?"zap":"bolt",
    earth:p<60?"shoot":p<90?"rockfall":"quake",air:p<65?"gust":"whirl",light:p<95?"beam":"pillar",shadow:p<70?"smoke":"crescent",ice:p<70?"shoot":"rain",poison:"shoot",fight:"punch",bug:"slash",rock:p<70?"shoot":"rockfall",ghost:"smoke",dragon:p<90?"beam":"burst",steel:"slash",psychic:"beam"};
  return [T[m.t]||"shoot",{}] }
function ctx(who,m,extra){ const tw=who==="me"?"foe":"me"; const c={who,tw,dir:who==="me"?1:-1,m,g:geo(who),col:TC[m.t]||"#fff",part:TP[m.t]||"star",s:TS[m.t]||"hit",n:!m.p?1:m.p>=100?3:m.p>=70?2:1}; return Object.assign(c,extra||{}) }
async function banner(m,c){ const l=L(); if(!l) return; const b=document.createElement("div"); b.className="lt-ult"; b.style.setProperty("--c",c.col); b.innerHTML=`<div class="jp">${m.k}</div><small>${m.r||""}${m.vi?" · "+String(m.vi).replace(/[<>&]/g,""):""}</small>`; l.appendChild(b);
  fin(b.animate([{transform:"translateX(-60%) skewX(-12deg)",opacity:0},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.2},{transform:"translateX(0) skewX(-12deg)",opacity:1,offset:.8},{transform:"translateX(60%) skewX(-12deg)",opacity:0}],{duration:1150})).then(()=>b.remove());
  snd("ult"); dim(1900); const e=EL(c.who); if(e) e.animate([{filter:"none",transform:"none"},{filter:`drop-shadow(0 0 16px ${c.col}) brightness(1.5)`,transform:"scale(1.14)"},{filter:"none",transform:"none"}],{duration:900});
  for(let i=0;i<14;i++){ const a=Math.random()*6.283, d=c.g.W*rnd(.14,.24), p=mk(SH(c.part,c.col),c.g.ux,c.g.uy,rnd(4,7)); go(p,[{transform:TR(Math.cos(a)*d,Math.sin(a)*d),opacity:0},{opacity:1,offset:.5},{transform:TR(0,0,"scale(.3)"),opacity:0}],{duration:620,delay:i*30}) }
  await wait(760) }
async function move(who,m,o){ o=o||{}; if(!L()||!EL(who)) return; const [k,ex]=pickKind(m); const c=ctx(who,m,ex); if(ex&&ex.col) c.col=ex.col; if(ex&&ex.part) c.part=ex.part;
  try{ if(o.sig){ c.n=3; await banner(m,c); await (K[k]||K.shoot)(c); flash(c.col,.45); shake(6,420) } else await (K[k]||K.shoot)(c) }catch(e){ console.warn("[v23 fx]",k,e) } }
function eff(e,who){ if(!L()) return; const fake={id:"",p:0,t:"none"}; const c=ctx(who,fake);
  const run={burn:()=>{ snd("fire"); sprinkle(Object.assign({},c,{part:"flame",col:TC.fire}),c.g.tx,c.g.ty+4,7,9,50) },stun:()=>K.zap(Object.assign({},c,{col:TC.elec,part:"spark",n:1})),sleep:()=>{ for(let i=0;i<3;i++){ const p=mk(SH("zzz","#a5b4fc"),c.g.tx+6+i*4,c.g.ty-8-i*6,5+i*2); go(p,[{opacity:0,transform:"translate(-50%,-50%) scale(.5)"},{opacity:1,transform:TR(4,-8,"scale(1)"),offset:.4},{opacity:0,transform:TR(10,-22,"scale(1.2)")}],{duration:1100,delay:i*200}) } },
    poison:()=>K.poison(c),freeze:()=>K.freeze(c),confuse:()=>{ snd("down"); for(let i=0;i<4;i++){ const p=mk(SH("star5","#ffe066"),c.g.tx+rnd(-8,8),c.g.ty-12,rnd(4,6)); go(p,[{transform:TR(-14,0,"rotate(0)"),opacity:1},{transform:TR(14,-6,"rotate(180deg)"),opacity:1,offset:.5},{transform:TR(-10,-12,"rotate(360deg)"),opacity:0}],{duration:900,delay:i*120}) } },atkDn:()=>K.down(c),defDn:()=>K.down(c),spdDn:()=>K.down(c),atkUp:()=>K.aura(Object.assign({},c,{col:"#ff8787"})),defUp:()=>K.aura(Object.assign({},c,{col:"#74c0fc"})),spdUp:()=>K.aura(Object.assign({},c,{col:"#ffe066"}))}[e]; if(run) try{ run() }catch(x){} }
function drain(who){ if(!L()) return; const c=ctx(who,{t:"plant",p:0}); snd("heal"); for(let i=0;i<7;i++){ const p=mk(SH("dot","#69db7c"),c.g.tx,c.g.ty,rnd(3,5),"fx-glow"); go(p,[{transform:TR(rnd(-14,14),rnd(-12,12)),opacity:0},{opacity:1,offset:.25},{transform:TR(-c.g.dx,-c.g.dy,"scale(.5)"),opacity:0}],{duration:620,delay:i*60,easing:"ease-in"}) } }

/* ---------- dấu hiệu trạng thái bám trên linh thú ---------- */
const AU={burn:c=>[0,1,2].map(i=>`<i class="fx-au-f" style="left:${22+i*28}%;animation-delay:${-i*.35}s">${SH("flame",TC.fire)}</i>`).join(""),
  stun:c=>[0,1,2].map(i=>`<i class="fx-au-s" style="left:${14+i*34}%;top:${[30,8,42][i]}%;animation-delay:${-i*.27}s">${SH("spark",TC.elec)}</i>`).join(""),
  sleep:c=>[0,1,2].map(i=>`<i class="fx-au-z" style="animation-delay:${-i*.8}s">${SH("zzz","#c5cbff")}</i>`).join(""),
  poison:c=>[0,1,2].map(i=>`<i class="fx-au-f" style="left:${20+i*28}%;animation-delay:${-i*.4}s">${SH("bubble","#ae3ec9")}</i>`).join(""),
  freeze:c=>`<i class="fx-au-i">${SH("ice","#a5d8ff")}</i>`,
  confuse:c=>`<i class="fx-au-c">${[0,1,2].map(i=>`<b style="transform:rotate(${i*120}deg) translateX(130%)">${SH("star5","#ffe066")}</b>`).join("")}</i>`};
function aura(who,st,alive){ const l=L(); if(!l) return; const id="fxau-"+who; let d=$(id); const want=alive===false?"":(st||"");
  if(d&&d.dataset.st===want) return; if(d) d.remove(); if(!want||!AU[want]) return;
  d=document.createElement("div"); d.id=id; d.className="fx-au"; d.dataset.st=want; d.style.left=POS[who][0]+"%"; d.style.top=(POS[who][1]-(who==="me"?8:6))+"%"; d.style.width=(who==="me"?26:22)+"%"; d.innerHTML=AU[want](); l.appendChild(d) }

/* ---------- thời tiết trên sân ---------- */
function weather(k){ const s=SC(); if(!s) return; const old=$("fxwx"); if(old) old.remove(); if(!k) return; const d=document.createElement("div"); d.id="fxwx"; d.className="fx-wx fx-wx-"+k; let h="";
  if(k==="rain") for(let i=0;i<46;i++) h+=`<i style="left:${rnd(-5,112).toFixed(1)}%;animation-delay:${(-rnd(0,1)).toFixed(2)}s;animation-duration:${rnd(.5,.9).toFixed(2)}s"></i>`;
  if(k==="snow") for(let i=0;i<34;i++) h+=`<i style="left:${rnd(0,100).toFixed(1)}%;width:${rnd(3,7).toFixed(1)}px;animation-delay:${(-rnd(0,6)).toFixed(2)}s;animation-duration:${rnd(4,8).toFixed(2)}s"></i>`;
  if(k==="sand") for(let i=0;i<26;i++) h+=`<i style="top:${rnd(0,100).toFixed(1)}%;width:${rnd(8,22).toFixed(1)}%;animation-delay:${(-rnd(0,2)).toFixed(2)}s;animation-duration:${rnd(.7,1.5).toFixed(2)}s"></i>`;
  if(k==="sun") h=`<b></b><i></i>`;
  d.innerHTML=h; s.appendChild(d); snd(k==="rain"?"water":k==="sun"?"light":k==="snow"?"ice":"wind") }

const css=document.createElement("style"); css.textContent=`
.fx-wx{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;animation:fxWxIn .6s ease-out}
.fx-wx i{position:absolute;display:block}
.fx-wx-rain{background:linear-gradient(rgba(20,30,70,.38),rgba(20,30,70,.12))}
.fx-wx-rain i{top:-12%;width:1.6px;height:11%;background:linear-gradient(transparent,rgba(210,225,255,.85));transform:rotate(13deg);animation:fxRain .7s linear infinite}
.fx-wx-snow{background:linear-gradient(rgba(220,235,255,.22),rgba(220,235,255,.05))}
.fx-wx-snow i{top:-4%;aspect-ratio:1;border-radius:50%;background:#fff;opacity:.9;animation:fxSnow 6s linear infinite}
.fx-wx-sand{background:rgba(214,170,90,.26)}
.fx-wx-sand i{left:-25%;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,rgba(255,236,190,.85),transparent);animation:fxSand 1s linear infinite}
.fx-wx-sun{background:radial-gradient(circle at 78% 6%,rgba(255,236,150,.6),rgba(255,214,102,.18) 38%,transparent 66%)}
.fx-wx-sun b{position:absolute;right:8%;top:-22%;width:44%;aspect-ratio:1;border-radius:50%;background:repeating-conic-gradient(rgba(255,244,190,.5) 0 8deg,transparent 8deg 22deg);-webkit-mask-image:radial-gradient(circle,#000 20%,transparent 70%);mask-image:radial-gradient(circle,#000 20%,transparent 70%);animation:fxSpin 26s linear infinite}
@keyframes fxWxIn{from{opacity:0}to{opacity:1}}
@keyframes fxRain{0%{transform:translate(0,0) rotate(13deg)}100%{transform:translate(-60px,560px) rotate(13deg)}}
@keyframes fxSnow{0%{transform:translate(0,0)}50%{transform:translate(-18px,260px)}100%{transform:translate(10px,560px)}}
@keyframes fxSand{to{transform:translateX(900px)}}
.lt-wxl{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:5;padding:2px 10px;border-radius:999px;background:rgba(15,18,45,.72);color:#fff;font-size:12px;font-weight:800;white-space:nowrap}
.lt-wxl[hidden]{display:none}
.lt-jl{display:inline-block;font-size:.82em;font-weight:800;color:#7048e8;background:#f1edff;border-radius:6px;padding:0 6px;margin-right:2px}
.lt-ab{display:inline-block;font-size:10px;padding:0 5px;border-radius:6px;margin-left:2px;background:#fff4d6;color:#7a4b00;border:1px solid #f2c14e;cursor:help}
.lt-abm{font-size:.85em;color:#b35c00;font-weight:800}
.lt-g{font-style:normal;font-weight:900}.lt-g.m{color:#1c7ed6}.lt-g.f{color:#e64980}
.lt-st.poison,.lt-st.toxic{background:#ae3ec9}.lt-st.freeze{background:#4dabf7}.lt-st.confuse{background:#f08c00}.lt-st.seed{background:#2f9e44}.lt-st.bind{background:#795548}
.lt-st.sg.up{background:#2b8a3e}.lt-st.sg.dn{background:#c92a2a}
.lt-mvb samp{font-family:inherit}.lt-mvb .pp{position:absolute;right:8px;bottom:5px;font-size:10px;font-weight:800;opacity:.85}
.lt-mvb.nopp{opacity:.55}.lt-mvb.nopp .pp{color:#ffa8a8}
.lt-cat{display:inline-block;font-size:10px;font-weight:900;padding:0 4px;border-radius:5px;color:#fff;background:#868e96}.lt-cat.p{background:#e8590c}.lt-cat.s{background:#1c7ed6}.lt-cat.t{background:#5f3dc4}
.lt-egg{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:10px 14px;border-radius:16px;border:2px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06)}
.lt-egg>div{flex:1}.lt-egg .lt-hpb{margin:4px 0}.lt-eggi{font-size:34px}.lt-eggi.rdy{animation:fxEgg .5s ease-in-out infinite alternate}
@keyframes fxEgg{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
.lt-qlv{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:0 0 12px;font-size:13px}.lt-qsp{flex:1}.lt-qad{flex-basis:100%;opacity:.78;font-size:11px;margin-top:2px}
.lt-kz{display:flex;align-items:center;gap:5px;margin-top:4px;font-size:10px;line-height:1}.lt-kz>span{font-weight:700;color:#d9467a;font-size:12px}
.lt-kz i{flex:1;height:7px;border-radius:5px;background:rgba(0,0,0,.1);overflow:hidden;display:block}.lt-kz i b{display:block;height:100%;background:linear-gradient(90deg,#ff9ec7,#ffd27a);transition:width .45s ease}
.lt-kz small{min-width:44px;text-align:right;color:#6b5a2a}.lt-kz.full i b{animation:kzGlow .9s ease-in-out infinite alternate}.lt-kz.full small{color:#c2185b;font-weight:700}
@keyframes kzGlow{from{filter:brightness(1)}to{filter:brightness(1.45) drop-shadow(0 0 4px #ffd27a)}}
.lt-menu .lt-kzb{background:linear-gradient(135deg,#ff8fb8,#ffcf6b)!important;color:#3a1d2c!important;border-color:#ffe3a3!important;animation:kzGlow 1.1s ease-in-out infinite alternate;grid-column:1/-1}
.lt-kzt{font-size:12px;margin:0 0 6px;padding:6px 10px;border-radius:10px;background:rgba(255,200,120,.12);border:1px solid rgba(255,200,120,.38)}
.lt-hrt{font-style:normal;color:#ff6fa5;font-size:10px;margin-left:4px;letter-spacing:-1px}
.lt-mvb.blk{opacity:.38;filter:grayscale(.75);cursor:not-allowed}
.lt-qo button.lt-off{opacity:.22;text-decoration:line-through}
.lt-ql{display:flex;flex-wrap:wrap;align-items:center;gap:4px}.lt-qnote{font-size:11px;padding:1px 8px;border-radius:8px;background:#e3f2ff;color:#1c5d99}
.lt-tier.lv{background:#ece9ff;color:#4b3fa0}
.lt-hintb{margin-left:auto;font-size:11px;padding:3px 9px;border-radius:9px;border:1px solid #e0a83a;background:#fff3d6;color:#7a4b00;cursor:pointer;font:inherit;font-size:11px}.lt-hintb:disabled{opacity:.65;cursor:default}
.lt-rvh{display:flex;align-items:center;gap:10px;margin-bottom:8px}.lt-rva{width:64px;height:64px;flex:none}.lt-rva svg,.lt-rva img{width:100%;height:100%;object-fit:contain}.lt-rva.big{width:96px;height:96px;margin:0 auto 4px}
.lt-h24{border-color:rgba(255,160,200,.5)!important}
.lt-prb{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 10px;margin:4px 0 8px;font-size:11px}.lt-prb span{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:2px 6px}
.lt-prb span>b{font-size:12px;color:#ffd27a}.lt-prb small{opacity:.8}.lt-prb i{grid-column:1/-1;height:5px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden;display:block;order:3}.lt-prb i b{display:block;height:100%;background:linear-gradient(90deg,#7ee0c3,#ffd27a)}.lt-prb em{font-style:normal;font-weight:700}
.lt-pp1{color:#b06d00;font-size:12px}.lt-pp2{color:#1f6fb2;font-size:12px}
.lt-fix{margin-top:4px;font-size:12px;color:#a05a00;font-weight:600}.v18-weak{font-size:12px;line-height:1.5;margin:4px 0 8px;padding:6px 10px;border-radius:10px;background:rgba(126,224,195,.12);border:1px solid rgba(126,224,195,.35)}.lt-qlv .v18-weak{flex-basis:100%;margin:4px 0 0}.lt-undo{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;padding:8px 12px;border-radius:12px;background:rgba(255,200,90,.14);border:1px solid rgba(255,200,90,.45)}.lt-newg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:10px 0}.lt-newg>div{padding:10px 12px;border-radius:12px;background:rgba(127,127,160,.12)}.lt-newg ul{margin:6px 0 0;padding-left:18px}
.lt-h23{border:2px solid rgba(255,201,60,.5);border-radius:14px;padding:6px 12px;margin:0 0 10px;background:rgba(255,201,60,.07)}.lt-h23 h4{margin:4px 0}
.lt-sh2,.lt-sh3{}
.fx-p{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;will-change:transform,opacity}
.fx-p svg{display:block;width:100%;height:100%;overflow:visible}
.fx-glow{filter:drop-shadow(0 0 7px rgba(255,255,255,.85))}.fx-blur{filter:blur(3px)}
.fx-flash{inset:0;left:0!important;top:0!important;width:100%!important;height:100%;aspect-ratio:auto;transform:none}
.fx-dim{position:absolute;inset:0;z-index:1;background:rgba(6,8,30,.55);pointer-events:none;opacity:0}
.fx-ring{border:5px solid #fff;border-radius:50%}
.fx-ell{border:4px solid #fff;border-radius:50%;aspect-ratio:3/1}
.fx-arc{border:4px solid #fff;border-radius:50%;border-left-color:transparent!important;border-top-color:transparent!important;border-bottom-color:transparent!important}
.fx-w2{aspect-ratio:2/1}.fx-wide{aspect-ratio:2/1;-webkit-mask-image:linear-gradient(#000 35%,transparent 95%);mask-image:linear-gradient(#000 35%,transparent 95%)}.fx-tall{aspect-ratio:auto}.fx-spk{transform-origin:50% 100%}
.fx-beam{position:absolute;transform-origin:0 50%;border-radius:999px;background:linear-gradient(180deg,transparent,var(--c) 22%,#fff 45%,#fff 55%,var(--c) 78%,transparent);box-shadow:0 0 22px var(--c),0 0 46px var(--c);pointer-events:none}
.fx-pillar{position:absolute;transform-origin:50% 0;background:linear-gradient(90deg,transparent,var(--c) 20%,#fff 45%,#fff 55%,var(--c) 80%,transparent);box-shadow:0 0 30px var(--c);border-radius:0 0 50% 50%/0 0 12% 12%;pointer-events:none}
.fx-streak{position:absolute;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff,transparent);transform-origin:0 50%;pointer-events:none}
.fx-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 0 3px rgba(255,255,255,.7))}
.fx-au{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none}
.fx-au i{position:absolute;display:block;width:26%;aspect-ratio:1}.fx-au svg{width:100%;height:100%;overflow:visible}
.fx-au-f{bottom:6%;animation:fxAuF 1.1s ease-out infinite}
.fx-au-s{animation:fxAuS .8s steps(2) infinite}
.fx-au-z{right:0;top:4%;width:22%!important;animation:fxAuZ 2.4s ease-out infinite}
.fx-au-i{inset:4%;width:auto!important;opacity:.55;animation:fxAuI 2s ease-in-out infinite}
.fx-au-c{left:37%;top:-6%;animation:fxSpin 1.6s linear infinite}.fx-au-c b{position:absolute;inset:0;display:block}
@keyframes fxAuF{0%{transform:translateY(0) scale(.5);opacity:0}30%{opacity:1}100%{transform:translateY(-160%) scale(1);opacity:0}}
@keyframes fxAuS{0%{opacity:1;transform:scale(1) rotate(-10deg)}50%{opacity:.1;transform:scale(.7) rotate(14deg)}100%{opacity:1}}
@keyframes fxAuZ{0%{transform:translate(0,0) scale(.5);opacity:0}30%{opacity:1}100%{transform:translate(70%,-190%) scale(1.3);opacity:0}}
@keyframes fxAuI{0%,100%{opacity:.5}50%{opacity:.75}}
@keyframes fxSpin{to{transform:rotate(360deg)}}`;
document.head.appendChild(css);
window.LTFX={move,eff,aura,drain,weather,flash,shake,dim,kinds:Object.keys(K),pickKind,_K:K,_ctx:ctx};
})();
