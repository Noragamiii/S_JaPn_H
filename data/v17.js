/* Sổ luyện N3 — v17: NHỚ TỪ DỄ HƠN
   1. Thẻ nhớ cho mọi từ: hình gợi nhớ, âm Hán Việt, ghép nghĩa từng chữ, câu ví dụ, họ từ, mẹo tự viết
   2. Truyện ngắn N3 (20 truyện, ~240 từ mục tiêu): furigana, dịch, nghe, che từ, điền từ
   3. Điền từ vào câu (từ câu ví dụ của 1800 từ N3)
   4. Popup từ vựng khi đang mở sổ + thông báo hệ thống + danh sách cho Phím tắt iPhone
   5. Kho từ N5–N1 và ngữ pháp N1 (nạp từ data/v17-x.js khi cần)
   Phủ lên v16 theo cùng cách các bản trước: bọc hàm toàn cục, không sửa mã cũ. Ghi chú riêng lưu ở S.m17 (đi theo sao lưu / đồng bộ). */
(function(){
"use strict";
const D=window.V17D; if(!D||typeof cardData!=="function"||typeof kxModal!=="function") return;
const V=window.V17={v:"17a"};
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const safe=(f,d)=>{try{const v=f(); return v==null?d:v}catch(e){return d}};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const isKj=ch=>/[一-鿿㐀-䶿々]/.test(ch);
const isKata=s=>/^[ァ-ヺー・]+$/.test(s);
const bare=w=>String(w).replace(/[（(].*?[)）]/g,"").split("/")[0].trim();
const nf=n=>Number(n).toLocaleString("vi-VN");

/* ================= cấu hình trên máy + ghi chú đồng bộ ================= */
const LS="so-luyen-n3-v17";
const DEF={pop:true,min:10,sys:false,ruby:true,vi:true,lastPop:0};
let C=(()=>{try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(LS)||"{}"))}catch(e){return Object.assign({},DEF)}})();
function saveC(){try{localStorage.setItem(LS,JSON.stringify(C))}catch(e){}}
function M(){ let m=S.m17; if(!m||typeof m!=="object") m=S.m17={}; ["n","st","g","j"].forEach(k=>{ if(!m[k]||typeof m[k]!=="object") m[k]={} }); return m }
function merge17(inc){ if(!inc||typeof inc!=="object") return; const m=M();
  Object.entries(inc.n||{}).forEach(([w,d])=>{ const cur=m.n[w]; if(d&&(!cur||(d.t||0)>(cur.t||0))) m.n[w]=d });
  Object.entries(inc.st||{}).forEach(([k,d])=>{ m.st[k]=Math.max(m.st[k]||0,+d||0) });
  Object.entries(inc.g||{}).forEach(([k,d])=>{ const cur=m.g[k]; if(d&&(!cur||(d.t||0)>(cur.t||0))) m.g[k]=d });
  Object.entries(inc.j||{}).forEach(([k,d])=>{ const cur=m.j[k]; if(d&&(!cur||(d.t||0)>(cur.t||0))) m.j[k]=d });
  if(inc.n1) m.n1=1; if(inc.day&&inc.day.d===TODAY){ const d=m.day&&m.day.d===TODAY?m.day:{d:TODAY,r:0}; d.r=Math.max(d.r||0,inc.day.r||0); m.day=d } }
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ merge17(inc&&inc.m17) }catch(e){ console.error("[v17]",e) } return r };

/* ================= đánh dấu furigana / từ mục tiêu =================
   [漢字|かんじ] = furigana · {…} = từ mục tiêu · {…=khoá} khi dạng trong câu khác dạng từ điển */
function rubyHTML(s,on){ return esc(s).replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g,(m,b,r)=>on?`<ruby>${b}<rt>${r}</rt></ruby>`:b) }
function plain(s){ return String(s).replace(/=[^{}]*\}/g,"}").replace(/[{}]/g,"").replace(/\[([^\[\]|]+)\|[^\[\]|]+\]/g,"$1") }
function lineHTML(s,o){ o=o||{}; let i=0;
  return String(s).split(/(\{[^{}]*\})/).map(p=>{
    if(p[0]!=="{") return rubyHTML(p,o.ruby);
    let inner=p.slice(1,-1), key=""; const q=inner.lastIndexOf("="); if(q>=0){ key=inner.slice(q+1); inner=inner.slice(0,q) } else key=plain(inner);
    const idx=i++;
    if(o.blank===idx) return `<span class="m17-blank">＿＿＿</span>`;
    if(o.hide) return `<button type="button" class="m17-t hid" data-m17="reveal" data-w="${esc(key)}" data-h="${esc(rubyHTML(inner,o.ruby))}">＿＿</button>`;
    return `<button type="button" class="m17-t" data-m17="memo" data-w="${esc(key)}">${rubyHTML(inner,o.ruby)}</button>` }).join("") }
function targetsOf(s){ const out=[]; String(s).replace(/\{([^{}]*)\}/g,(m,inner)=>{ let key=""; const q=inner.lastIndexOf("="); if(q>=0){ key=inner.slice(q+1); inner=inner.slice(0,q) } else key=plain(inner); out.push({key,surf:plain(inner),conj:q>=0}) }); return out }

/* ================= hình gợi nhớ ================= */
const EMI=(()=>{ const m=new Map(); (D.EMK||[]).forEach(([e,ks])=>ks.split("|").forEach(k=>{ if(!m.has(k)) m.set(k,e) })); return m })();
const CLS=/^(cái|con|cây|quả|trái|sự|việc|chiếc|tờ|cuốn|quyển|món|bức|tấm|cơn|ngôi|hòn|bông|buổi|cuộc|nỗi|niềm|bài|một|các|những)\s+/;
function emoOf(vi){ if(!vi) return ""; const alts=String(vi).toLowerCase().split(/[,;\/()（）·.]|\s-\s/).map(s=>s.trim()).filter(Boolean);
  for(const a of alts){ if(EMI.has(a)) return EMI.get(a); const b=a.replace(CLS,""); if(b!==a&&EMI.has(b)) return EMI.get(b) } return "" }
function emo(w,vi){ if(window.HINH45) return HINH45.e(w); if((D.EMX||[]).includes(w)) return ""; return (D.EMW&&D.EMW[w])||emoOf(vi) }

/* ================= dữ liệu mở rộng (bộ thẻ Anki) — nạp khi cần ================= */
const X={p:null,p2:null,ready:false,r2:false,W:{},G:[]};
function scriptLoad(src,test){ return new Promise(res=>{ if(test()) return res(true); const el=document.createElement("script"); el.src=src+"?v="+V.v; el.onload=()=>res(!!test()); el.onerror=()=>res(false); document.head.appendChild(el) }) }
const n2Open=()=>safe(()=>V13N2.open(),false);
const n1Open=()=>!!M().n1;
function n1Ready(){ return safe(()=>{ const L=levelStats(2); return {pct:L.total?Math.round(100*L.known/L.total):0,ok:n2Open()&&L.total>0&&L.known/L.total>=0.6} },{pct:0,ok:false}) }
function xLoad(){
  if(X.ready) return Promise.resolve(true); if(!D.hasX||X.fail) return Promise.resolve(false); if(X.p) return X.p;
  X.p=scriptLoad("data/v17-x.js",()=>window.V17X).then(ok=>{ if(!ok){ X.fail=true; X.p=null; return false } Object.assign(X.W,window.V17X.W); X.ready=true; safe(()=>xFill(window.V17X.W)); x2Load(); return true });
  return X.p }
function x2Load(){
  if(X.r2) return Promise.resolve(true); if(!D.hasX||X.fail2||!(n2Open()||n1Open())) return Promise.resolve(false); if(X.p2) return X.p2;
  X.p2=scriptLoad("data/v17-x2.js",()=>window.V17X2).then(ok=>{ if(!ok){ X.fail2=true; X.p2=null; return false } Object.assign(X.W,window.V17X2.W); X.G=window.V17X2.G||[]; X.r2=true; safe(()=>xFill(window.V17X2.W)); if(n1Open()) safe(()=>n1Inject()); return true });
  return X.p2 }
/* X.W[từ] = [đọc, Hán Việt, nghĩa, cấp, [[câu, dịch]…]] */
function xw(w){ return X.W[w]||X.W[bare(w)]||null }
function xFill(W){ let n=0; DIC.forEach(d=>{ const v=W[d[0]]; if(v&&!d[3]&&v[2]){ d[3]=v[2]; n++ } }); if(n) try{ LK.idx=null }catch(e){} }
function n1Inject(){
  if(X.n1||!X.r2) return; X.n1=true; const di={}; DIC.forEach((d,i)=>{ if(di[d[0]]==null) di[d[0]]=i }); const inWD=new Set(WD.map(x=>x[0])); let add=0;
  Object.entries(window.V17X2.W).forEach(([w,v])=>{ if(v[3]!==1) return; let i=di[w]; if(i==null){ i=DIC.length; DIC.push([w,v[0]||w,"",v[2]||"","",[]]); di[w]=i } if(!inWD.has(i)){ WD.push([i,0,2,"",w,0,1,1]); inWD.add(i); add++ } });
  X.added=add; try{ _WDI=null; _DICI=null; _ORD={}; LK.idx=null }catch(e){}
  try{ if(typeof LVN==="object"&&!LVN[1]) LVN[1]="N1" }catch(e){}
  try{ gInject() }catch(e){ console.error("[v17]",e) } }
function gInject(){
  if(!X.G||!X.G.length||typeof KB==="undefined"||X.ginj) return; X.ginj=true;
  KB_SRC.n1="Ngữ pháp N1 — bộ thẻ “Tổng hợp ngữ pháp tiếng Nhật JLPT N1” (AnkiWeb)";
  X.G.forEach((g,i)=>{ const k="N1G"+String(i+1).padStart(3,"0"); if(KB_BY[k]) return; const b=[["p","**Ý nghĩa:** "+g.m]]; if(g.ex&&g.ex.length) b.push(["ex",g.ex]); if(g.n) b.push(["warn",g.n]);
    const c={k,src:"n1",n:"mẫu "+(i+1),t:g.t,rel:[],b}; KB.push(c); KB_BY[k]=c });
  try{ _SK=null; KB_SEARCH=null }catch(e){}
  const _kl=window.kbLabel; window.kbLabel=function(c){ return c&&c.src==="n1"?"Ngữ pháp N1 · "+c.n:_kl(c) };
  const _kc=window.kbCite; window.kbCite=function(c){ return c&&c.src==="n1"?"Bộ thẻ “Tổng hợp ngữ pháp tiếng Nhật JLPT N1” trên AnkiWeb; nghĩa và ví dụ giữ theo thẻ gốc.":_kc(c) };
  const _rk=window.renderKB; window.renderKB=function(m){ const out=_rk.apply(this,arguments);
    try{ const sel=$("#kbs",m); if(sel&&!sel.querySelector('option[value="n1"]')){ const o=document.createElement("option"); o.value="n1"; o.textContent="Ngữ pháp N1"; sel.appendChild(o); if(KBV.src==="n1") sel.value="n1" } }catch(e){} return out } }
function n1Start(){ M().n1=1; M().t=Date.now(); markDirty(); x2Load().then(ok=>{ if(ok) safe(()=>n1Inject()); toast(ok?"Đã mở chặng N1":"Chưa nạp được dữ liệu N1"); U.lib.lv=ok?1:3; safe(()=>render()) }) }

/* ================= thông tin + mẹo của một từ ================= */
let FAM=null, STW=null;
function famIndex(){ if(FAM||!KX.ready) return FAM; FAM={}; KX.T.forEach(t=>{ new Set([...t.w].filter(isKj)).forEach(k=>{ (FAM[k]=FAM[k]||[]).push(t.w) }) }); return FAM }
function storyIndex(){ if(STW) return STW; STW={}; D.ST.forEach(st=>st.L.forEach((l,li)=>targetsOf(l[0]).forEach(t=>{ (STW[t.key]=STW[t.key]||[]).push({id:st.id,li}) }))); return STW }
function info(w){
  const c=cardData(w); const tb=KX.ready&&(KX.TB[w]||KX.TB[bare(w)]); const x=xw(w);
  const o={w,r:c.r||(tb&&tb.r)||(x&&x[0])||"",vi:c.vi||(tb&&tb.vi)||(x&&x[2])||"",en:c.en||"",lv:c.lv||(tb?3:0)||(x&&x[3])||0,ant:(tb&&tb.ant)||""};
  o.kj=[...new Set([...bare(w)].filter(isKj))].map(k=>{ const e=KX.ready&&KX.BY[k];
    return {k,hv:String(e?e.hv:safe(()=>kxHvOf(k),"")).toUpperCase(),vi:safe(()=>kxShort(e?e.vi:kxViOf(k),24),""),mv:(e&&e.mv&&e.mv[0])||""} });
  o.hv=String((tb&&tb.hv)||(x&&x[1])||o.kj.map(k=>k.hv).filter(Boolean).join(" ")).toUpperCase();
  o.ex=[]; if(tb&&tb.ex) o.ex.push([tb.ex,tb.exv||""]); else if(c.ex) o.ex.push([c.ex,c.exv||""]);
  if(x&&x[4]) x[4].forEach(e=>{ if(o.ex.length<5&&!o.ex.some(y=>plain(y[0])===plain(e[0]))) o.ex.push(e) });
  o.em=emo(w,o.vi); return o }
const low=s=>String(s||"").toLowerCase().normalize("NFC");
function hvIsMeaning(o){ const a=low(o.hv).trim(); if(!a||o.kj.length<2) return false; return low(o.vi).split(/[,;()\/]/).some(p=>{ p=" "+p.trim()+" "; return p.includes(" "+a+" ") }) }
function hooks(o){
  const h=[]; const b=bare(o.w);
  if(o.kj.length){
    if(hvIsMeaning(o)) h.push(`<span class="m17-ic">🇻🇳</span><span>Đọc Hán Việt là ra nghĩa: <b>${esc(o.hv)}</b> → ${esc(low(o.hv))}.</span>`);
    if(o.kj.length>=2) h.push(`<span class="m17-ic">🧩</span><span>Ghép nghĩa: ${o.kj.map(k=>`<span class="jp">${esc(k.k)}</span> <small>(${esc(k.hv||"?")}${k.vi?" · "+esc(k.vi):""})</small>`).join(" + ")} → <b>${esc(String(o.vi).split(/[;；]/)[0])}</b></span>`);
    else if(o.kj[0].hv||o.kj[0].vi) h.push(`<span class="m17-ic">🧩</span><span>Chữ <span class="jp">${esc(o.kj[0].k)}</span>: <b>${esc(o.kj[0].hv)}</b>${o.kj[0].vi?" · "+esc(o.kj[0].vi):""}</span>`);
    const km=o.kj.find(k=>k.mv); if(km) h.push(`<span class="m17-ic">📝</span><span>Chuyện của chữ <span class="jp">${esc(km.k)}</span>: ${esc(km.mv)}</span>`);
  } else if(isKata(b)){
    const ka=(D.KATA&&D.KATA[b])||""; const en=ka?"":String(o.en||"").split(/[;,(]/)[0].trim();
    if(ka&&ka[0]==="!") h.push(`<span class="m17-ic">⚠️</span><span>Từ mượn, nhưng đừng đoán theo tiếng Anh: <b class="jp">${esc(b)}</b> ← ${esc(ka.slice(1))}.</span>`);
    else h.push(`<span class="m17-ic">🔤</span><span>Từ mượn: đọc to <b class="jp">${esc(b)}</b>${ka||en?` là nghe ra “<b>${esc(ka||en)}</b>”`:" rồi đoán từ tiếng Anh gốc"}.</span>`);
  } else if(/^(.{2})\1$/.test(b)){
    h.push(`<span class="m17-ic">🔁</span><span>Từ láy tượng thanh / tượng hình: đọc to <b class="jp">${esc(b)}</b> ba lần, vừa đọc vừa làm động tác “${esc(String(o.vi).split(/[,;]/)[0].toLowerCase())}”.</span>`);
  }
  if(o.ant) h.push(`<span class="m17-ic">↔️</span><span>Từ liên quan / trái nghĩa: <span class="jp">${esc(o.ant)}</span></span>`);
  return h }
function memoInline(w){
  const o=info(w); const hk=hooks(o).slice(0,2); const note=M().n[w];
  if(!hk.length&&!o.em&&!(note&&note.x)) return `<div class="m17-box bare"><button type="button" class="btn ghost small" data-m17="memo" data-w="${esc(w)}">🧠 Thẻ nhớ · viết mẹo của bạn</button></div>`;
  return `<div class="m17-box">${o.em?`<span class="m17-emo" aria-hidden="true">${o.em}</span>`:""}<div class="m17-body">${hk.map(x=>`<div class="m17-hk">${x}</div>`).join("")}${note&&note.x?`<div class="m17-hk m17-mine"><span class="m17-ic">✍️</span><span>${esc(note.x)}</span></div>`:""}
    <div class="m17-acts"><button type="button" class="btn ghost small" data-m17="memo" data-w="${esc(w)}">🧠 Thẻ nhớ đầy đủ</button></div></div></div>` }
V.memoInline=memoInline;

/* ----- thẻ nhớ đầy đủ ----- */
function srsLine(w){ const s=safe(()=>wsOf(w),null); if(!s) return ""; const d=s.d-TODAY; return `<span class="chip plain">${s.b>=4?"Đã thuộc":"Đang học"} · ${s.b>=7?"không cần ôn nữa":d<=0?"đến hạn ôn hôm nay":"ôn lại sau "+d+" ngày"}${s.x?" · quên "+s.x+" lần":""}</span>` }
function exHTML17(e,w){ const jp=e[0]; const has=/\[[^\]|]+\|[^\]]+\]/.test(jp); let h=has?rubyHTML(jp,C.ruby):esc(jp); const b=esc(bare(w)); if(!has&&b&&h.includes(b)) h=h.replace(b,`<mark>${b}</mark>`);
  return `<div class="m17-ex"><button type="button" class="lkbtn" data-m17="say" data-t="${esc(plain(jp))}" aria-label="Nghe câu">🔊</button><div><div class="jp">${h}</div>${e[1]?`<div class="small muted">${esc(e[1])}</div>`:""}</div></div>` }
function memoModal(w){
  const paint=()=>{
    const o=info(w); const hk=hooks(o); const m=M(); const note=(m.n[w]&&m.n[w].x)||""; const fam=famIndex()||{}; const inS=storyIndex()[w]||[];
    const rel=[]; o.kj.forEach(k=>(fam[k.k]||[]).forEach(x=>{ if(x!==w&&!rel.includes(x)) rel.push(x) }));
    const known=x=>{ const s=safe(()=>wsOf(x),null); return s?(s.b>=4?2:1):0 }; rel.sort((a,b)=>known(b)-known(a));
    const sts=[...new Set(inS.map(x=>x.id))].map(id=>D.ST.find(s=>s.id===id)).filter(Boolean);
    const body=kxModal(`<div class="m17-memo" data-w="${esc(w)}">
      <div class="m17-head">${o.em?`<div class="m17-big" aria-hidden="true">${o.em}</div>`:""}<div style="min-width:0;flex:1">
        <div class="m17-word"><span class="jp">${esc(o.w)}</span><button type="button" class="lkbtn" data-kxsay="${esc(bare(o.w))}" data-r="${esc(o.r)}" aria-label="Nghe">🔊</button></div>
        <div class="jp m17-read">${esc(o.r&&o.r!==o.w?o.r:"")}</div>
        ${o.hv?`<div class="m17-hv">${esc(o.hv)}</div>`:""}</div></div>
      <div class="m17-vi">${esc(o.vi||o.en||"(chưa có nghĩa)")}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 2px">${o.lv?`<span class="chip">${esc(safe(()=>LVN[o.lv],"N"+o.lv)||"N"+o.lv)}</span>`:""}${srsLine(w)}</div>
      ${hk.length?`<div class="m17-sec"><div class="eyebrow">Mẹo nhớ</div>${hk.map(x=>`<div class="m17-hk">${x}</div>`).join("")}</div>`:""}
      ${o.kj.length&&KX.ready?`<div class="m17-sec"><div class="eyebrow">Từng chữ (bấm để xem bộ phận, cách viết)</div><div class="kjchips">${o.kj.map(k=>KX.BY[k.k]?kxChip(k.k):`<span class="chip plain jp">${esc(k.k)}</span>`).join("")}</div></div>`:""}
      <div class="m17-sec"><div class="eyebrow">Hình</div><div class="m17-photo"><button type="button" class="btn ghost small" data-m17="photo">🖼️ Tìm ảnh thật (cần mạng)</button></div></div>
      ${o.ex.length?`<div class="m17-sec"><div class="eyebrow">Trong câu</div>${o.ex.map(e=>exHTML17(e,w)).join("")}</div>`:""}
      ${sts.length?`<div class="m17-sec"><div class="eyebrow">Trong truyện ngắn</div><div class="row" style="gap:6px;flex-wrap:wrap">${sts.map(s=>`<button type="button" class="btn small" data-m17="story" data-id="${s.id}">${s.em} <span class="jp">${esc(s.t)}</span></button>`).join("")}</div></div>`:""}
      ${rel.length?`<div class="m17-sec"><div class="eyebrow">Họ từ cùng chữ</div><div class="m17-fam">${rel.slice(0,10).map(x=>{ const c=cardData(x); return `<button type="button" class="chip plain ${known(x)===2?"ok":""}" data-m17="memo" data-w="${esc(x)}"><span class="jp">${esc(x)}</span> · ${esc(String(meanOf(c)).split(/[,;]/)[0].slice(0,22))}</button>` }).join("")}</div></div>`:""}
      <div class="m17-sec"><div class="eyebrow">Mẹo của bạn</div>
        <textarea class="m17-note" rows="2" maxlength="300" placeholder="Viết bất cứ thứ gì giúp bạn nhớ: một hình ảnh, một câu đùa, một chuyện của riêng bạn…">${esc(note)}</textarea>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><span class="small muted m17-saved">${note?"Đã lưu":"Tự lưu khi bạn gõ"}</span>${safe(()=>aiSource(),null)?`<button type="button" class="btn ghost small" data-m17="ai">✨ Nhờ AI gợi ý mẹo</button>`:""}</div><div class="m17-aiout"></div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">${safe(()=>wsOf(w),null)?"":`<button type="button" class="btn primary small" data-m17="learn1">＋ Đưa vào từ mới hôm nay</button>`}<button type="button" class="btn small" data-kxclose>Đóng</button></div>
    </div>`,"m17-dlg");
    const ta=$(".m17-note",body); let tm=null;
    if(ta) ta.oninput=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ const v=ta.value.trim(); const mm=M(); if(v) mm.n[w]={x:v,t:Date.now()}; else if(mm.n[w]) mm.n[w]={x:"",t:Date.now()}; markDirty(); const sv=$(".m17-saved",body); if(sv) sv.textContent="Đã lưu" },500) };
  };
  const go2=()=>{ try{ paint() }catch(e){ console.error("[v17]",e); toast("Chưa mở được thẻ nhớ") } };
  Promise.all([KX.ready?1:kxLoad().catch(()=>0), X.ready?1:xLoad()]).then(go2,go2);
}
V.memo=memoModal;
async function photo(w,box){
  box.innerHTML=`<span class="small muted">Đang tìm ảnh…</span>`;
  try{ const r=await fetch("https://ja.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(bare(w)),{headers:{Accept:"application/json"}}); if(!r.ok) throw 0; const j=await r.json(); if(!j.thumbnail||!j.thumbnail.source) throw 0;
    const pg=safe(()=>j.content_urls.desktop.page,"https://ja.wikipedia.org/wiki/"+encodeURIComponent(bare(w)));
    box.innerHTML=`<img src="${esc(j.thumbnail.source)}" alt="Ảnh minh hoạ cho ${esc(bare(w))}" loading="lazy"><a class="small muted" href="${esc(pg)}" target="_blank" rel="noopener">Ảnh: Wikipedia tiếng Nhật · ${esc(j.title||"")}</a>` }
  catch(e){ box.innerHTML=`<span class="small muted">Không tìm thấy ảnh cho từ này, hoặc máy đang không có mạng. Từ trừu tượng thường không có ảnh: hãy tự hình dung một cảnh và ghi vào “Mẹo của bạn”.</span>` } }
async function aiMemo(w,body){
  const out=$(".m17-aiout",body); const ai=await safe(()=>getAI(),null); if(!ai){ toast(safe(()=>aiNeedText(),"Chưa bật AI")); return }
  const o=info(w); out.innerHTML=`<div class="aiout">…</div>`;
  try{ const r=await ai(`Hãy nghĩ MỘT mẹo nhớ ngắn (tối đa 2 câu, tiếng Việt) cho từ tiếng Nhật 「${o.w}」 (đọc: ${o.r}; Hán Việt: ${o.hv||"không có"}; nghĩa: ${o.vi}). Ưu tiên: liên hệ âm Hán Việt hoặc âm đọc với một hình ảnh cụ thể, hài hước, dễ hình dung. Chỉ viết mẹo, không giải thích thêm.`,{cache:false,maxTok:200,onText:({text})=>{ out.innerHTML=`<div class="aiout">${safe(()=>mdLite(text),esc(text))}</div>` }});
    out.innerHTML=`<div class="aiout">${safe(()=>mdLite(r.text),esc(r.text))}</div><button type="button" class="btn ghost small" data-m17="useai" style="margin-top:6px">Dùng làm mẹo của mình</button>`; out.dataset.t=String(r.text||"").replace(/\s+/g," ").trim().slice(0,300) }
  catch(e){ out.innerHTML=""; toast(safe(()=>aiErrText(e),"AI chưa trả lời được")) } }

/* gắn mẹo vào mặt sau thẻ từ, hộp tra từ và danh sách 1800 từ */
const _back=window.backHTML;
if(typeof _back==="function") window.backHTML=function(c){ return _back.apply(this,arguments)+safe(()=>memoInline(c.w),"") };
const _lke=window.lkEntryHTML;
if(typeof _lke==="function") window.lkEntryHTML=function(x){ const h=_lke.apply(this,arguments); return safe(()=>h.replace(/<\/div>\s*$/,`<div class="m17-lk"><button type="button" class="btn ghost small" data-m17="memo" data-w="${esc(x.e[0])}">🧠 Thẻ nhớ</button></div></div>`),h) };
document.addEventListener("toggle",e=>{ const d=e.target; if(!d||!d.classList||!d.classList.contains("kxtw")||!d.open||d.querySelector(".m17-box")) return;
  const w=safe(()=>d.querySelector(".kxww").textContent,""); const box=d.querySelector(".kxtex"); if(w&&box) box.insertAdjacentHTML("beforeend",safe(()=>memoInline(w),"")) },true);

/* ================= màn hình phụ trong tab Từ vựng ================= */
const U={v:null,id:null,hide:false,cz:null,rd:null,lib:{lv:3,q:"",page:0},from:null};
V.U=U;
function open(v,id){ U.v=v; U.id=id||null; U.hide=false; if(view!=="vocab"){ view="vocab" } try{ if(typeof VS!=="undefined"&&VS&&VS.i>=VS.q.length) VS=null }catch(e){} render(); window.scrollTo({top:0}) }
V.open=open;
function backBar(label,to){ return `<div class="row m17-bar"><button type="button" class="btn ghost small" data-m17="nav" data-v="${to||""}">← ${esc(label||"Từ vựng")}</button></div>` }
function hubHTML(){
  const m=M(); const read=D.ST.filter(s=>m.st[s.id]).length; const notes=Object.values(m.n).filter(x=>x&&x.x).length;
  return `<section class="sheet m17-hub">
    <div class="eyebrow">Nhớ từ dễ hơn</div>
    <h2 style="font-size:18px;margin:4px 0 6px">Một cách học duy nhất: học trong câu</h2>
    <p class="small muted" style="margin:0 0 10px">Gặp từ trong câu → hiểu bằng <b>thẻ nhớ</b> và đọc theo cụm → tự nhớ ra → gặp lại đúng lúc. Bắt đầu từ hai ô đầu tiên.</p>
    <div class="m17-grid">
      <button type="button" class="m17-tile hl" data-m17="method"><span class="e">🧭</span><b>Một con đường</b><small>cách học thống nhất, mỗi ngày 3 bước</small></button>
      <button type="button" class="m17-tile hl" data-m17="nav" data-v="read"><span class="e">🧱</span><b>Đọc câu kiểu Nhật</b><small>5 bước đọc · sắp xếp cụm · trợ từ</small></button>
      <button type="button" class="m17-tile hl" data-m17="gram"><span class="e">⚓</span><b>Câu neo ngữ pháp</b><small>mỗi mẫu một câu thuộc lòng</small></button>
      <button type="button" class="m17-tile" data-m17="nav" data-v="stories"><span class="e">📖</span><b>Truyện ngắn</b><small>${read}/${D.ST.length} truyện đã đọc</small></button>
      <button type="button" class="m17-tile" data-m17="cloze"><span class="e">✏️</span><b>Điền từ vào câu</b><small>10 câu · chọn từ theo ngữ cảnh</small></button>
      <button type="button" class="m17-tile" data-m17="nav" data-v="lib"><span class="e">🗂️</span><b>Kho từ theo cấp</b><small>N5 → N3 · N2, N1 mở khi tới mốc</small></button>
      <button type="button" class="m17-tile" data-m17="popcfg"><span class="e">🔔</span><b>Popup từ vựng</b><small>${C.pop?"đang bật · "+C.min+" phút/lần":"đang tắt"}</small></button>
      <button type="button" class="m17-tile" data-m17="guide"><span class="e">🧠</span><b>10 cách nhớ từ</b><small>vì sao hay quên, làm gì trong sổ</small></button>
      <button type="button" class="m17-tile" data-m17="notes"><span class="e">✍️</span><b>Mẹo của bạn</b><small>${notes} mẹo đã viết</small></button>
    </div></section>` }

/* ----- truyện ngắn ----- */
function knownIn(st){ let k=0; st.w.forEach(w=>{ const s=safe(()=>wsOf(w),null); if(s&&s.b>=2) k++ }); return k }
function storiesHTML(){
  const m=M();
  return backBar("Từ vựng")+`<section class="sheet"><div class="eyebrow">Truyện ngắn N3</div><h2 style="font-size:18px;margin:4px 0 6px">${D.ST.length} truyện · ${nf(new Set(D.ST.flatMap(s=>s.w)).size)} từ mục tiêu</h2>
    <p class="small muted" style="margin:0 0 12px">Cách đọc: lần một đọc hiểu ý (có furigana và bản dịch), lần hai bật <b>Che từ</b> rồi tự nhớ từng chỗ trống, cuối cùng làm bài <b>Điền từ</b>. Từ tô màu là từ trong danh sách 1800 từ N3.</p>
    <div class="m17-stl">${D.ST.map((s,i)=>`<button type="button" class="m17-st ${m.st[s.id]?"done":""}" data-m17="story" data-id="${s.id}"><span class="e">${s.em}</span><span class="tt"><b class="jp">${esc(s.t)}</b><small>${esc(s.tv)}</small></span><span class="n">${m.st[s.id]?"✓ ":""}${knownIn(s)}/${s.w.length} từ</span></button>`).join("")}</div></section>` }
function storyHTML(st){
  const m=M();
  return backBar("Truyện ngắn","stories")+`<section class="sheet m17-story" data-id="${st.id}">
    <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div style="min-width:0"><div class="eyebrow">${st.em} Truyện ${D.ST.indexOf(st)+1}/${D.ST.length}</div><h2 class="jp" style="font-size:22px;margin:2px 0 0">${rubyHTML(st.t,false)}</h2><div class="small muted">${esc(st.tv)}</div></div>
      <button type="button" class="btn small" data-m17="sayall">🔊 Nghe cả bài</button></div>
    <div class="m17-tog"><button type="button" aria-pressed="${!!C.ruby}" data-m17="tog" data-k="ruby">Furigana</button><button type="button" aria-pressed="${!!C.vi}" data-m17="tog" data-k="vi">Bản dịch</button><button type="button" aria-pressed="${!!U.hide}" data-m17="hide">Che từ</button></div>
    <div class="m17-lines">${st.L.map((l,i)=>`<div class="m17-line" data-i="${i}"><button type="button" class="lkbtn" data-m17="say" data-t="${esc(plain(l[0]))}" aria-label="Nghe câu ${i+1}">🔊</button><div><div class="jp m17-jp">${lineHTML(l[0],{ruby:C.ruby,hide:U.hide})}</div><div class="m17-tr ${C.vi?"":"off"}" ${C.vi?"":`data-m17="showtr"`}>${C.vi?esc(l[1]):"Bấm để xem bản dịch"}<span hidden>${esc(l[1])}</span></div></div></div>`).join("")}</div>
    <div class="m17-sec"><div class="eyebrow">${st.w.length} từ mục tiêu (bấm để mở thẻ nhớ)</div><div class="m17-fam">${st.w.map(w=>{ const c=cardData(w); const s=safe(()=>wsOf(w),null); return `<button type="button" class="chip plain ${s&&s.b>=4?"ok":""}" data-m17="memo" data-w="${esc(w)}"><span class="jp">${esc(bare(w))}</span> · ${esc(String(meanOf(c)).split(/[,;]/)[0].slice(0,20))}</button>` }).join("")}</div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn primary" data-m17="stcloze">✏️ Điền từ (${Math.min(8,st.L.length)} câu)</button><button type="button" class="btn" data-m17="stlearn">Học ${st.w.length} từ này bằng thẻ</button>${m.st[st.id]?`<span class="chip ok">Đã đọc</span>`:`<button type="button" class="btn ghost" data-m17="stdone">Đánh dấu đã đọc</button>`}</div>
  </section>` }
function storyDone(st){ const m=M(); readTick(5); if(m.st[st.id]) return false; m.st[st.id]=TODAY; m.t=Date.now(); markDirty(); safe(()=>V13.earn(5)); return true }
function learnWords(ws,title){ const q=ws.filter(w=>meanOf(cardData(w))).map(w=>({w,mode:safe(()=>wsOf(w),null)?"rev":"new"})); if(!q.length) return toast("Chưa có từ để học"); U.v=null; vsBegin("learn",q,title) }
let SAYQ=null;
function sayAll(st){ try{ speechSynthesis.cancel(); if(SAYQ){ SAYQ=null; return } SAYQ=st.L.map(l=>plain(l[0])); const next=()=>{ if(!SAYQ||!SAYQ.length){ SAYQ=null; $$(".m17-line.on").forEach(x=>x.classList.remove("on")); return } const t=SAYQ.shift(); const i=st.L.length-SAYQ.length-1;
      $$(".m17-line").forEach((x,k)=>x.classList.toggle("on",k===i)); const u=new SpeechSynthesisUtterance(t); u.lang="ja-JP"; if(typeof JA_VOICES!=="undefined"&&JA_VOICES[0]) u.voice=JA_VOICES[0]; u.rate=0.85; u.onend=()=>setTimeout(next,350); u.onerror=()=>{ SAYQ=null }; speechSynthesis.speak(u) }; next() }catch(e){ toast("Trình duyệt này không đọc được tiếng Nhật") } }

/* ----- điền từ vào câu ----- */
function shapeOf(w){ const b=bare(w); return isKata(b)?"k":[...b].some(isKj)?(/[ぁ-ん]$/.test(b)?"v":"n"):"h" }
function clozeFromStory(st){
  const all=[]; st.L.forEach(l=>targetsOf(l[0]).forEach(t=>{ if(!all.some(x=>x.surf===t.surf)) all.push(t) }));
  const items=[]; shuffle(st.L.map((l,i)=>i)).forEach(i=>{ if(items.length>=8) return; const l=st.L[i]; const ts=targetsOf(l[0]); if(!ts.length) return; const k=Math.floor(Math.random()*ts.length); const t=ts[k];
    const pool=shuffle(all.filter(x=>x.surf!==t.surf&&!ts.some(y=>y.surf===x.surf))); const same=pool.filter(x=>x.conj===t.conj&&shapeOf(x.surf)===shapeOf(t.surf)); const opts=[t.surf];
    for(const x of same.concat(pool)){ if(opts.length>=4) break; if(!opts.includes(x.surf)) opts.push(x.surf) }
    if(opts.length<3) return; items.push({jp:l[0],vi:l[1],blank:k,ans:t.surf,key:t.key,opts:shuffle(opts)}) });
  return items }
function clozeFromTango(n){
  if(!KX.ready) return []; const ws=S.ws||{}; const ok=t=>t.ex&&bare(t.w).length>=2&&t.ex.includes(bare(t.w))&&t.ex.indexOf(bare(t.w))===t.ex.lastIndexOf(bare(t.w));
  const all=KX.T.filter(ok); const due=shuffle(all.filter(t=>ws[t.w]&&ws[t.w].b<7&&ws[t.w].d<=TODAY)), learning=shuffle(all.filter(t=>ws[t.w]&&ws[t.w].b<4)), rest=shuffle(all);
  const pickd=[]; for(const t of due.concat(learning,rest)){ if(pickd.length>=n) break; if(!pickd.includes(t)) pickd.push(t) }
  return shuffle(pickd).map(t=>{ const b=bare(t.w), sh=shapeOf(b); let cand=shuffle(all.filter(x=>x!==t&&shapeOf(x.w)===sh&&Math.abs(bare(x.w).length-b.length)<=1&&!t.ex.includes(bare(x.w)))); if(sh!=="n"&&sh!=="k"){ const e=b.slice(-1); cand=cand.filter(x=>bare(x.w).slice(-1)===e).concat(cand.filter(x=>bare(x.w).slice(-1)!==e)) } const opts=[b]; for(const x of cand){ if(opts.length>=4) break; const y=bare(x.w); if(!opts.includes(y)) opts.push(y) }
    return {jp:t.ex.replace(b,"{"+b+"}"),vi:t.exv,blank:0,ans:b,key:t.w,opts:shuffle(opts)} }).filter(x=>x.opts.length>=3) }
function clozeStart(items,title,back){ if(!items.length) return toast("Chưa đủ câu để làm bài này"); U.cz={items,i:0,pick:null,ok:0,title,back:back||null,wrong:[]}; U.v="cloze"; if(view!=="vocab") view="vocab"; render(); window.scrollTo({top:0}) }
function clozeHTML(){
  const z=U.cz; if(!z) return hubHTML(); const n=z.items.length;
  if(z.i>=n){ const all=z.ok===n;
    return backBar(z.back?"Truyện":"Từ vựng",z.back?"story":"")+`<section class="sheet m17-cz"><div class="eyebrow">${esc(z.title)} · xong</div><h2 style="font-size:20px;margin:6px 0">Đúng ${z.ok}/${n} câu ${all?"🎉":""}</h2>
      ${z.wrong.length?`<p class="small muted" style="margin:0 0 8px">Từ cần xem lại (bấm để mở thẻ nhớ):</p><div class="m17-fam">${z.wrong.map(w=>`<button type="button" class="chip plain" data-m17="memo" data-w="${esc(w)}"><span class="jp">${esc(bare(w))}</span> · ${esc(String(meanOf(cardData(w))).split(/[,;]/)[0].slice(0,20))}</button>`).join("")}</div>`:`<p class="small muted" style="margin:0">Bạn chọn đúng hết theo ngữ cảnh. Thử bật “Che từ” trong truyện để tự nhớ ra mà không cần phương án.</p>`}
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn primary" data-m17="${z.back?"stcloze":"cloze"}">Làm lượt nữa</button>${z.wrong.length?`<button type="button" class="btn" data-m17="czlearn">Học lại ${z.wrong.length} từ sai bằng thẻ</button>`:""}<button type="button" class="btn ghost" data-m17="nav" data-v="${z.back?"story":""}">${z.back?"Về truyện":"Về Từ vựng"}</button></div></section>` }
  const it=z.items[z.i]; const P=z.pick;
  return backBar(z.back?"Truyện":"Từ vựng",z.back?"story":"")+`<section class="sheet m17-cz">
    <div class="row" style="justify-content:space-between"><div class="eyebrow">${esc(z.title)} · ${z.i+1}/${n}</div><span class="small muted">Đúng ${z.ok}</span></div>
    <div class="progress"><div style="width:${Math.round(z.i*100/n)}%"></div></div>
    <div class="jp m17-czq">${P==null?lineHTML(it.jp,{ruby:C.ruby,blank:it.blank}):lineHTML(it.jp,{ruby:C.ruby})}</div>
    ${P==null?`<div class="m17-tr off" data-m17="showtr">Bấm để xem bản dịch (gợi ý)<span hidden>${esc(it.vi)}</span></div>`:`<div class="m17-tr">${esc(it.vi)}</div>`}
    <div class="opts wopts" style="margin-top:12px">${it.opts.map((o,k)=>`<button type="button" class="opt ${P!=null?(o===it.ans?"right":(k===P?"wrong":"")):""}" data-m17="czpick" data-k="${k}" ${P!=null?"disabled":""}><span class="bub">${k+1}</span><span class="jp">${esc(o)}</span></button>`).join("")}</div>
    ${P!=null?`<div class="small" style="margin-top:8px">${it.opts[P]===it.ans?'<span class="chip ok">Đúng</span>':'<span class="chip bad">Sai</span> Đáp án: <b class="jp">'+esc(it.ans)+"</b>"}</div>${safe(()=>memoInline(it.key),"")}
      <div class="row" style="margin-top:12px;justify-content:flex-end"><button type="button" class="btn primary" data-m17="cznext">Tiếp (Enter)</button></div>`:""}
  </section>` }
function czPick(k){ const z=U.cz; if(!z||z.pick!=null) return; const it=z.items[z.i]; z.pick=k; const ok=it.opts[k]===it.ans;
  if(ok){ z.ok++; safe(()=>V13.earn(1)); safe(()=>V13.grow(1)) } else if(!z.wrong.includes(it.key)) z.wrong.push(it.key);
  safe(()=>{ const s=wsOf(it.key); if(s&&s.b<7&&s.d<=TODAY){ wGrade(it.key,ok?2:0); markDirty() } }); safe(()=>ok?V12.sfx.ok():V12.sfx.bad()); render() }
function czNext(){ const z=U.cz; if(!z||z.pick==null) return; z.i++; z.pick=null; if(z.i>=z.items.length&&z.back){ const st=D.ST.find(s=>s.id===U.id); if(st&&z.ok>=Math.ceil(z.items.length*0.7)&&storyDone(st)) toast("Đã đọc xong truyện này · +5 xu") } render(); window.scrollTo({top:0}) }
document.addEventListener("keydown",e=>{ if(view!=="vocab"||U.v!=="cloze"||!U.cz||document.getElementById("kxmodal")) return; if(e.target.closest&&e.target.closest("select,input,textarea")) return; const z=U.cz; if(z.i>=z.items.length) return;
  if(z.pick==null&&/^[1-4]$/.test(e.key)){ const k=+e.key-1; if(k<z.items[z.i].opts.length){ e.preventDefault(); czPick(k) } } else if(z.pick!=null&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); czNext() } });

/* ----- kho từ N5 → N1 ----- */
function libWords(lv){ return levelOrder(lv).map(wdW) }
function libHTML(){
  const L=U.lib; if(D.hasX&&!X.ready&&!X.fail){ xLoad().then(()=>{ if(view==="vocab"&&U.v==="lib") render() }) } else if(D.hasX&&!X.r2&&!X.fail2&&(n2Open()||n1Open())){ x2Load().then(()=>{ if(view==="vocab"&&U.v==="lib") render() }) }
  const o2=n2Open(), o1=n1Open()&&X.n1; const lvs=[5,4,3].concat(o2?[2]:[],o1?[1]:[]); if(!lvs.includes(L.lv)) L.lv=3;
  const t=L.q.trim().toLowerCase(); let list=libWords(L.lv);
  if(t) list=list.filter(w=>{ const c=cardData(w); return w.includes(t)||String(c.r).includes(t)||low(meanOf(c)).includes(t)||(xw(w)&&low(xw(w)[1]).includes(t)) });
  const per=30, pages=Math.max(1,Math.ceil(list.length/per)); if(L.page>=pages) L.page=0; const sl=list.slice(L.page*per,L.page*per+per);
  const ws=S.ws||{}; const all=libWords(L.lv); const seen=all.filter(w=>ws[w]).length, known=all.filter(w=>ws[w]&&ws[w].b>=4).length; const r1=n1Ready();
  const lock=!o2?`<p class="small m17-lock">🔒 <b>N2 và N1 đang khoá.</b> N2 tự mở khi chỉ số sẵn sàng N3 đạt 75% (xem thẻ N2 ở trang Hôm nay). Học chắc N3 trước là đường ngắn nhất tới N2: gần một nửa từ N2 trong kho chỉ dùng chữ kanji đã học ở N5–N3.</p>`
    :!o1?`<p class="small m17-lock">🔒 <b>N1 đang khoá.</b> N1 mở khi bạn thuộc 60% từ N2 (hiện ${r1.pct}%). ${D.hasX?(r1.ok?`<button type="button" class="btn small primary" data-m17="n1open">Mở chặng N1</button>`:`<button type="button" class="btn ghost small" data-m17="n1ask">Mở N1 sớm</button>`):""}</p>`:"";
  return backBar("Từ vựng")+`<section class="sheet"><div class="eyebrow">Kho từ theo cấp</div><h2 style="font-size:18px;margin:4px 0 6px">${esc(safe(()=>LVN[L.lv],"N"+L.lv)||"N"+L.lv)}: ${nf(all.length)} từ · đã thuộc ${nf(known)} · đang học ${nf(seen-known)}</h2>
    <p class="small muted" style="margin:0 0 10px">${X.ready?"Nghĩa tiếng Việt, âm Hán Việt và câu ví dụ có furigana lấy thêm từ bộ thẻ “Tiếng Nhật 7000 Từ vựng JLPT N5–N1” trên AnkiWeb.":!D.hasX||X.fail?"Bấm vào từ để mở thẻ nhớ.":"Đang nạp dữ liệu mở rộng…"}</p>
    <div class="m17-tog">${lvs.map(lv=>`<button type="button" aria-pressed="${L.lv===lv}" data-m17="liblv" data-lv="${lv}">N${lv}</button>`).join("")}</div>${lock}
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><button type="button" class="btn primary small" data-m17="liblearn">Học 10 từ ${esc("N"+L.lv)} chưa gặp</button><button type="button" class="btn small" data-m17="libscan">Quét nhanh 30 từ</button></div>
    <div class="field" style="margin-bottom:8px"><input id="m17q" type="search" placeholder="Tìm: 影響 / えいきょう / ảnh hưởng" value="${esc(L.q)}"></div>
    <div id="m17lib">${sl.length?sl.map(w=>{ const c=cardData(w); const x=xw(w); const st=ws[w]; return `<button type="button" class="m17-row ${st?(st.b>=4?"ok":"lr"):""}" data-m17="memo" data-w="${esc(w)}"><span class="jp w">${esc(w)}</span><span class="jp small r">${esc(c.r&&c.r!==w?c.r:"")}</span><span class="v">${esc(String(meanOf(c)).slice(0,60))}${x&&x[1]?` <small class="muted">· ${esc(x[1])}</small>`:""}</span></button>` }).join(""):`<div class="empty">Không tìm thấy.</div>`}</div>
    ${pages>1?`<div class="row" style="justify-content:space-between;margin-top:8px"><button type="button" class="btn small" data-m17="libpg" data-d="-1" ${L.page?"":"disabled"}>← Trước</button><span class="small muted">Trang ${L.page+1}/${pages} · ${nf(list.length)} từ</span><button type="button" class="btn small" data-m17="libpg" data-d="1" ${L.page<pages-1?"":"disabled"}>Sau →</button></div>`:""}
    ${o1&&X.G.length?`<p class="small" style="margin:12px 0 0">Ngữ pháp N1: ${X.G.length} mẫu đã thêm vào tab <button type="button" class="btn ghost small" data-m17="n1g">Kiến thức → Ngữ pháp N1</button></p>`:""}
  </section>` }

/* ----- mẹo của bạn ----- */
function notesHTML(){ const m=M(); const list=Object.entries(m.n).filter(([w,d])=>d&&d.x).sort((a,b)=>(b[1].t||0)-(a[1].t||0));
  return backBar("Từ vựng")+`<section class="sheet"><div class="eyebrow">Mẹo của bạn</div><h2 style="font-size:18px;margin:4px 0 8px">${list.length} mẹo đã viết</h2>
    ${list.length?list.map(([w,d])=>`<button type="button" class="m17-row" data-m17="memo" data-w="${esc(w)}"><span class="jp w">${esc(w)}</span><span class="v">${esc(d.x)}</span></button>`).join(""):`<p class="small muted" style="margin:0">Chưa có mẹo nào. Mở một thẻ nhớ bất kỳ (bấm vào từ) rồi viết vào ô “Mẹo của bạn”. Mẹo tự nghĩ ra là thứ nhớ lâu nhất.</p>`}</section>
    <section class="sheet"><div class="eyebrow">Câu của mình</div>${Object.keys(m.j).length?Object.entries(m.j).sort((a,b)=>b[0]-a[0]).slice(0,30).map(([d,x])=>`<div class="m17-ex"><button type="button" class="lkbtn" data-m17="say" data-t="${esc(x.x)}" aria-label="Nghe">🔊</button><div><div class="jp">${esc(x.x)}</div><div class="small muted">${esc(safe(()=>fmtDate(new Date(d*86400000)),""))}</div></div></div>`).join(""):`<p class="small muted" style="margin:6px 0 0">Mỗi ngày viết một câu tiếng Nhật về việc bạn làm hôm nay, ở trang Hôm nay. Các câu sẽ nằm ở đây.</p>`}</section>` }

/* ----- bọc tab Từ vựng ----- */
const _rv=window.renderVocab;
window.renderVocab=function(m){
  const busy=safe(()=>VS&&VS.i<VS.q.length,false);
  if(busy||!U.v){ if(busy) U.v=null; const out=_rv.apply(this,arguments);
    if(!busy) safe(()=>{ const box=m.firstElementChild; if(!box||$(".m17-hub",m)) return; const done=safe(()=>!!VS,false)&&box.firstElementChild; if(done) done.insertAdjacentHTML("afterend",hubHTML()); else box.insertAdjacentHTML("afterbegin",hubHTML()) });
    if(!busy) safe(()=>{ const sel=$("#wLv",m); if(!sel||n2Open()) return; const o=sel.querySelector('option[value="2"]'); if(o){ o.disabled=true; o.textContent="N2 (mở khi chắc N3)" } if(targetLv()===2) setCo({lv:3}) });
    if(!KX.ready) safe(()=>kxLoad().catch(()=>{}));
    return out }
  let h="";
  if(U.v==="stories") h=storiesHTML();
  else if(U.v==="story"){ const st=D.ST.find(s=>s.id===U.id); h=st?storyHTML(st):storiesHTML() }
  else if(U.v==="cloze") h=clozeHTML();
  else if(U.v==="lib") h=libHTML();
  else if(U.v==="notes") h=notesHTML();
  else if(U.v==="read") h=readHTML();
  else if(U.v==="gram") h=gramHTML();
  else { U.v=null; return window.renderVocab(m) }
  m.innerHTML=`<div class="m17-view" style="display:flex;flex-direction:column;gap:14px">${h}</div>`;
  const q=$("#m17q",m); if(q){ let tm=null; q.oninput=()=>{ U.lib.q=q.value; U.lib.page=0; clearTimeout(tm); tm=setTimeout(()=>{ const pos=q.selectionStart; render(); const n=$("#m17q"); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos) }catch(e){} } },250) } }
  if(!KX.ready) kxLoad().then(()=>{ if(view==="vocab"&&U.v&&U.v!=="cloze"&&U.v!=="read"&&U.v!=="gram") render() }).catch(()=>{});
};
const _go=window.go;
if(typeof _go==="function") window.go=function(v){ if(v==="vocab"&&U.v){ U.v=null; SAYQ=null; safe(()=>speechSynthesis.cancel()) } return _go.apply(this,arguments) };
const _render=window.render;
window.render=function(){ if(view!=="vocab"&&U.v){ U.v=null; SAYQ=null; safe(()=>speechSynthesis.cancel()) } const r=_render.apply(this,arguments); try{ afterRender17() }catch(e){ console.error("[v17]",e) } return r };
function dayLog(){ const m=M(); if(!m.day||m.day.d!==TODAY) m.day={d:TODAY,r:0}; return m.day }
function readTick(n){ const d=dayLog(); d.r=(d.r||0)+(n||1); M().t=Date.now(); markDirty() }
function loopState(){
  const t=safe(()=>vocabToday(),{due:[],fresh:[]}); const did=safe(()=>((S.wlog||{})[TODAY]||{}).n||0,0);
  const mis=safe(()=>misProgress(misToday()),{done:0,total:0,all:false});
  return [{k:"voc",t:"Từ vựng",d:t.due.length+t.fresh.length?`ôn ${t.due.length} · mới ${t.fresh.length}`:"đã xong",ok:!(t.due.length+t.fresh.length)&&did>0,a:"loopvoc"},
    {k:"mis",t:"Nhiệm vụ hôm nay",d:mis.total?`${mis.done}/${mis.total} phần`:"",ok:!!mis.all,a:"loopmis"},
    {k:"read",t:"Đọc kiểu Nhật",d:(dayLog().r||0)>=5?"đã xong":`${Math.min(5,dayLog().r||0)}/5 câu, hoặc một truyện`,ok:(dayLog().r||0)>=5,a:"loopread"}] }
function afterRender17(){
  if(view!=="today") return; const m=$("#main"); if(!m||$(".m17-today",m)) return;
  const L=loopState(); const next=L.find(x=>!x.ok); const sec=document.createElement("section"); sec.className="sheet m17-today";
  sec.innerHTML=`<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div class="eyebrow">Vòng học hôm nay · một con đường</div><button type="button" class="btn ghost small" data-m17="method">Vì sao học thế này?</button></div>
    <div class="m17-loop">${L.map((x,i)=>`<button type="button" class="m17-step ${x.ok?"done":x===next?"next":""}" data-m17="${x.a}"><span class="n">${x.ok?"✓":i+1}</span><span class="tt"><b>${x.t}</b><small>${esc(x.d)}</small></span></button>`).join("")}</div>
    <div class="m17-j"><label class="small muted" for="m17j">Câu của mình hôm nay (tiếng Nhật, một câu về việc bạn làm hôm nay)</label><div class="row" style="gap:6px"><input id="m17j" type="text" lang="ja" maxlength="120" placeholder="今日は…" value="${esc((M().j[TODAY]||{}).x||"")}"><button type="button" class="btn small" data-m17="jsave">Lưu</button></div></div>
    <div class="small muted" style="margin-top:8px">${next?`Bước tiếp theo: <b>${next.t}</b>. Làm theo đúng thứ tự, hôm nào bận thì chỉ cần bước 1.`:"Hôm nay đủ ba bước rồi. Trò chơi và khu vườn là phần thưởng của bạn."}</div>`;
  const a=$(".v13-n2card",m)||$(".v13-daily",m)||$(".v12-hero",m); if(a) a.before(sec); else m.prepend(sec) }

/* ================= đọc câu kiểu Nhật: 5 bước, sắp xếp cụm, điền trợ từ ================= */
const PL={"は":"nói về","が":"ai · cái gì","を":"(làm) cái gì","に":"vào · cho · lúc · tới","で":"ở đâu · bằng gì","と":"với · rằng","へ":"tới","から":"từ","まで":"đến","も":"cũng","~の":"của →","~て":"rồi · và"};
const PDIS={"が":["を","に","で"],"を":["に","で","と"],"に":["を","が"],"で":["を","が","へ"],"と":["を","が","へ"],"へ":["を","が","と"],"から":["を","が","と"],"まで":["を","が","と"]};
function chunkView(sn){ return `<div class="m17-chs">${sn.c.map((c,i)=>`<span class="m17-ch ${i===sn.c.length-1?"pred":""}"><span class="jp">${rubyHTML(c,C.ruby)}</span><small>${i===sn.c.length-1?"vị ngữ":esc(PL[sn.p[i]]||"·")}</small></span>`).join("")}</div>` }
function exView(e){ return `<div class="m17-wex"><div class="small muted">${esc(e.t)}</div><div class="m17-chs">${e.c.map((c,i)=>`<span class="m17-ch ${i===e.c.length-1?"pred":""}"><span class="jp">${esc(c[0])}</span><small>${esc(c[1])}</small></span>`).join("")}</div><div class="small">→ ${esc(e.v)}</div></div>` }
function readHTML(){
  const R=U.rd; const G=D.METHOD.read;
  if(!R) return backBar("Từ vựng")+`<section class="sheet"><div class="eyebrow">Đọc câu kiểu Nhật</div><h2 style="font-size:18px;margin:4px 0 6px">5 bước để đọc và dịch bất kỳ câu nào</h2>
    <p class="small" style="margin:0 0 8px">${esc(G.lead)}</p>
    <ol class="m17-steps">${G.steps.map(x=>`<li><b>${esc(x[0])}.</b> ${esc(x[1])}<div class="jp small m17-eg">${esc(x[2])}</div></li>`).join("")}</ol>
    <p class="small" style="margin:8px 0 0">${esc(G.after)}</p>
    <details class="m17-det"><summary>Xem 4 câu mẫu được tách theo cụm</summary>${G.ex.map(exView).join("")}</details>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn primary" data-m17="rdstart" data-mode="ord">🧱 Sắp xếp cụm (5 câu)</button><button type="button" class="btn primary" data-m17="rdstart" data-mode="par">🏷️ Điền trợ từ (8 câu)</button></div>
    ${(()=>{ const pw=M().pw||{}; const w=Object.keys(pw).filter(x=>pw[x]>0).sort((x,y)=>pw[y]-pw[x]).slice(0,3); return w.length?`<p class="small" style="margin:8px 0 0">Trợ từ bạn đang hay sai: <b class="jp">${w.join("　")}</b>. Bài Điền trợ từ sẽ ra nhiều câu có các trợ từ này hơn.</p>`:"" })()}
    <p class="small muted" style="margin:8px 0 0">${D.SEN.length} câu luyện lấy từ câu ví dụ của từ N5–N3. Sắp xếp cụm cũng chính là dạng bài 並べ替え trong đề N3.</p></section>
    <section class="sheet"><div class="eyebrow">Hiểu theo cách người Nhật</div><p class="small muted" style="margin:6px 0 10px">Mười chỗ tiếng Nhật nghĩ khác tiếng Việt. Biết trước thì đỡ bị thói quen cũ kéo lại.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-m17="mind">10 công tắc tư duy</button><button type="button" class="btn" data-m17="ff">Bạn giả Hán Việt (${D.METHOD.ff.list.length} từ)</button><button type="button" class="btn ghost" data-m17="method">Một con đường</button></div></section>`;
  const n=R.items.length;
  if(R.i>=n) return backBar("Đọc câu kiểu Nhật","read")+`<section class="sheet"><div class="eyebrow">${R.mode==="ord"?"Sắp xếp cụm":"Điền trợ từ"} · xong</div><h2 style="font-size:20px;margin:6px 0">Đúng ${R.ok}/${n} câu</h2>
    <p class="small muted" style="margin:0">${R.mode==="ord"?"Mẹo: tìm vị ngữ trước và đặt ở cuối, rồi xếp các cụm còn lại theo nhãn trợ từ.":"Mẹo: đọc động từ ở cuối trước, rồi hỏi cụm đang trống trả lời câu hỏi gì (ai, cái gì, ở đâu, với ai)."}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn primary" data-m17="rdstart" data-mode="${R.mode}">Làm lượt nữa</button><button type="button" class="btn" data-m17="rdstart" data-mode="${R.mode==="ord"?"par":"ord"}">${R.mode==="ord"?"Điền trợ từ":"Sắp xếp cụm"}</button><button type="button" class="btn ghost" data-m17="nav" data-v="read">Về trang đọc</button></div></section>`;
  const it=R.items[R.i], sn=it.s; const head=`<div class="row" style="justify-content:space-between"><div class="eyebrow">${R.mode==="ord"?"Sắp xếp cụm":"Điền trợ từ"} · ${R.i+1}/${n}</div><span class="small muted">Đúng ${R.ok}</span></div><div class="progress"><div style="width:${Math.round(R.i*100/n)}%"></div></div>`;
  const tail=R.done?`<div class="small" style="margin-top:10px">${R.right?'<span class="chip ok">Đúng</span>':'<span class="chip bad">Chưa đúng</span> Thứ tự tự nhiên:'}</div>${chunkView(sn)}<div class="small muted">${esc(sn.v)}</div><div class="row" style="margin-top:12px;justify-content:space-between"><button type="button" class="btn ghost small" data-m17="memo" data-w="${esc(sn.w)}">🧠 ${esc(sn.w)}</button><button type="button" class="btn primary" data-m17="rdnext">Tiếp (Enter)</button></div>`:"";
  if(R.mode==="ord") return backBar("Đọc câu kiểu Nhật","read")+`<section class="sheet m17-rd">${head}
    <p class="m17-rdv">${esc(sn.v)}</p><p class="small muted" style="margin:0 0 6px">Bấm các cụm theo thứ tự tiếng Nhật. Bấm lại cụm đã chọn để bỏ.</p>
    <div class="m17-ans">${R.ans.length?R.ans.map(k=>`<button type="button" class="m17-ck jp" data-m17="rdun" data-k="${k}" ${R.done?"disabled":""}>${rubyHTML(sn.c[k],C.ruby)}</button>`).join(""):`<span class="small muted">…</span>`}</div>
    ${R.done?"":`<div class="m17-pool">${it.sh.filter(k=>!R.ans.includes(k)).map(k=>`<button type="button" class="m17-ck jp" data-m17="rdput" data-k="${k}">${rubyHTML(sn.c[k],C.ruby)}</button>`).join("")}</div>`}${tail}</section>`;
  const body=sn.c.map((c,i)=>{ if(i!==it.k||R.done) return `<span class="jp">${rubyHTML(c,C.ruby)}</span>`; const pl=plain(c).replace(/[、，]$/,""); const cut=c.slice(0,c.lastIndexOf(it.p)); return `<span class="jp">${rubyHTML(cut,C.ruby)}<span class="m17-blank">（　）</span>${/[、，]$/.test(plain(c))?"、":""}</span>` }).join("");
  return backBar("Đọc câu kiểu Nhật","read")+`<section class="sheet m17-rd">${head}
    <div class="m17-czq">${body}</div><div class="small muted">${esc(sn.v)}</div>
    <div class="opts wopts" style="margin-top:12px">${it.opts.map((o,k)=>`<button type="button" class="opt ${R.done?(o===it.p?"right":(k===R.pick?"wrong":"")):""}" data-m17="rdpick" data-k="${k}" ${R.done?"disabled":""}><span class="bub">${k+1}</span><span class="jp">${esc(o)}</span> <small class="muted" style="margin-left:6px">${R.done?esc(PL[o]||""):""}</small></button>`).join("")}</div>
    ${R.done?"":`<p class="small muted" style="margin:8px 0 0">Câu tự sinh từ câu ví dụ; đôi khi có hơn một trợ từ dùng được, đáp án là trợ từ trong câu gốc.</p>`}${tail}</section>` }
function rdStart(mode){
  const pool=shuffle(D.SEN); const items=[];
  if(mode==="ord"){ for(const sn of pool){ if(items.length>=5) break; if(sn.c.length<4) continue; let sh=shuffle(sn.c.map((x,i)=>i)); if(sh.every((x,i)=>x===i)) sh.reverse(); items.push({s:sn,sh}) } }
  else { const pw=M().pw||{}; const weak=Object.keys(pw).filter(x=>pw[x]>0&&PDIS[x]).sort((x,y)=>pw[y]-pw[x]).slice(0,2); let nw=0; /* tối đa 4/8 câu nhắm vào trợ từ hay sai */
    const order=weak.length?pool.filter(sn=>sn.p.some(x=>weak.includes(x))).slice(0,4).concat(pool):pool; const used=new Set();
    for(const sn of order){ if(items.length>=8) break; if(used.has(sn)) continue; used.add(sn); const ks=sn.p.map((x,i)=>PDIS[x]?i:-1).filter(i=>i>=0); if(!ks.length) continue; const wk=ks.filter(i=>weak.includes(sn.p[i])); const k=wk.length&&nw<4?(nw++,pick(wk)):pick(ks); const pp=sn.p[k]; if(plain(sn.c[k]).replace(/[、，]$/,"").slice(-pp.length)!==pp) continue; items.push({s:sn,k,p:pp,opts:shuffle([pp].concat(PDIS[pp]))}) } }
  if(!items.length) return toast("Chưa có câu luyện"); U.rd={mode,items,i:0,ans:[],done:false,right:false,ok:0,pick:null}; U.v="read"; if(view!=="vocab") view="vocab"; render(); window.scrollTo({top:0}) }
function rdCheck(right){ const R=U.rd; R.done=true; R.right=right; if(R.mode==="par"){ const it=R.items[R.i], m=M(); m.pw=m.pw||{}; m.pw[it.p]=Math.max(0,(m.pw[it.p]||0)+(right?-1:2)) } if(right){ R.ok++; safe(()=>V13.earn(1)); safe(()=>V13.grow(1)) } safe(()=>right?V12.sfx.ok():V12.sfx.bad()); readTick(1); render() }
function rdPut(k){ const R=U.rd; if(!R||R.done||R.ans.includes(k)) return; R.ans.push(k); const sn=R.items[R.i].s; if(R.ans.length===sn.c.length) return rdCheck(R.ans.every((x,i)=>x===i)); render() }
function rdNext(){ const R=U.rd; if(!R||!R.done) return; R.i++; R.ans=[]; R.done=false; R.right=false; R.pick=null; render(); window.scrollTo({top:0}) }
document.addEventListener("keydown",e=>{ if(view!=="vocab"||U.v!=="read"||!U.rd||document.getElementById("kxmodal")) return; const R=U.rd; if(R.i>=R.items.length) return;
  if(R.done&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); rdNext() } else if(!R.done&&R.mode==="par"&&/^[1-4]$/.test(e.key)){ const k=+e.key-1; const it=R.items[R.i]; if(k<it.opts.length){ e.preventDefault(); R.pick=k; rdCheck(it.opts[k]===it.p) } } });
/* ----- câu neo ngữ pháp: nhìn nghĩa → tự nói lại câu tiếng Nhật ----- */
const GINT=[0,1,3,7,21,60];
function gramPick(n){ const g=M().g; const all=KX.G.map((x,i)=>i).filter(i=>KX.G[i].ex&&KX.G[i].ex[0]&&KX.G[i].ex[0][0]);
  const due=all.filter(i=>g[i]&&g[i].b<5&&g[i].d<=TODAY), fresh=all.filter(i=>!g[i]); return shuffle(due).slice(0,n).concat(fresh.slice(0,Math.max(3,n-due.length))).slice(0,n) }
function gramStart(){ const run=()=>{ const ids=gramPick(8); if(!ids.length) return toast("Hôm nay không còn câu neo đến hạn"); U.gm={ids,i:0,flip:false,ok:0}; U.v="gram"; if(view!=="vocab") view="vocab"; render(); window.scrollTo({top:0}) }; return KX.ready?run():kxLoad().then(run).catch(()=>toast("Chưa tải được dữ liệu ngữ pháp")) }
function gramHTML(){
  const Z=U.gm; if(!Z||!KX.ready) return hubHTML(); const n=Z.ids.length; const g=M().g; const learned=Object.values(g).filter(x=>x&&x.b>=3).length;
  if(Z.i>=n) return backBar("Từ vựng")+`<section class="sheet"><div class="eyebrow">Câu neo ngữ pháp · xong</div><h2 style="font-size:20px;margin:6px 0">Nhớ ${Z.ok}/${n} câu</h2><p class="small muted" style="margin:0">Đã có câu neo chắc cho ${learned}/${KX.G.length} mẫu N3. Câu chưa nhớ sẽ quay lại ngày mai; câu nhớ rồi quay lại sau 3, 7, 21 ngày.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><button type="button" class="btn primary" data-m17="gram">Làm lượt nữa</button><button type="button" class="btn ghost" data-m17="nav" data-v="">Về Từ vựng</button></div></section>`;
  const G=KX.G[Z.ids[Z.i]], e=G.ex[0]; const st=g[Z.ids[Z.i]];
  return backBar("Từ vựng")+`<section class="sheet m17-cz"><div class="row" style="justify-content:space-between"><div class="eyebrow">Câu neo ngữ pháp · ${Z.i+1}/${n}</div><span class="small muted">${st?"ôn lại":"mẫu mới"}</span></div><div class="progress"><div style="width:${Math.round(Z.i*100/n)}%"></div></div>
    <div class="m17-gt"><b class="jp">${esc(G.t)}</b> <span>${esc(G.vi||"")}</span></div>
    <p class="m17-rdv">${esc(e[1]||"")}</p>
    ${Z.flip?`<div class="m17-ex"><button type="button" class="lkbtn" data-m17="say" data-t="${esc(e[0])}" aria-label="Nghe câu">🔊</button><div class="jp m17-jp" style="font-size:20px">${esc(e[0])}</div></div>
      ${G.d?`<details class="m17-det"><summary>Cách nối và lưu ý</summary><div class="small" style="white-space:pre-line;margin-top:6px">${esc(G.d)}</div>${G.ex[1]?`<div class="jp small" style="margin-top:6px">${esc(G.ex[1][0])}</div><div class="small muted">${esc(G.ex[1][1]||"")}</div>`:""}</details>`:""}
      <p class="small muted" style="margin:10px 0 6px">Đọc to câu này một lần rồi tự chấm:</p><div class="wgrade"><button type="button" class="btn" data-m17="gmgrade" data-g="0">Chưa nói lại được</button><button type="button" class="btn primary" data-m17="gmgrade" data-g="1">Nói lại được</button></div>`
     :`<p class="small muted" style="margin:0 0 10px">Nhìn nghĩa, tự nói thành tiếng câu tiếng Nhật có dùng mẫu này, rồi mới bấm xem.</p><div class="row" style="justify-content:center"><button type="button" class="btn primary" data-m17="gmflip">Xem câu neo (Space)</button></div>`}
  </section>` }
function gmGrade(ok){ const Z=U.gm; if(!Z) return; const g=M().g; const k=Z.ids[Z.i]; const s0=g[k]||{b:0}; const b=ok?Math.min(5,(s0.b||0)+1):1; g[k]={b,d:TODAY+(ok?GINT[b]:1),t:Date.now()}; if(ok){ Z.ok++; safe(()=>V13.earn(1)); safe(()=>V13.grow(1)) } M().t=Date.now(); readTick(1); Z.i++; Z.flip=false; render(); window.scrollTo({top:0}) }
document.addEventListener("keydown",e=>{ if(view!=="vocab"||U.v!=="gram"||!U.gm||document.getElementById("kxmodal")||U.gm.i>=U.gm.ids.length) return; if(e.target.closest&&e.target.closest("select,input,textarea")) return; if(!U.gm.flip&&(e.key===" "||e.key==="Enter")){ e.preventDefault(); U.gm.flip=true; render() } });
function methodModal(){ const O=D.METHOD.one; kxModal(`<div class="m17-guide"><div class="eyebrow">Một con đường</div><h2 style="font-size:19px;margin:4px 0 8px">${esc(O.name)}</h2><p class="small" style="margin:0 0 10px">${esc(O.lead)}</p>
    <div class="m17-beats">${O.beats.map((b,i)=>`<div><span class="n">${i+1}</span><b>${esc(b[0])}</b><small>${esc(b[1])}</small></div>`).join("")}</div>
    <div class="m17-sec"><div class="eyebrow">Mỗi ngày, đúng thứ tự này</div>${O.day.map((x,i)=>`<div class="m17-g"><span class="e">${["①","②","③"][i]}</span><div><b>${esc(x[0])}</b> <span class="small muted">· ${esc(x[1])}</span><div class="small">${esc(x[2])}</div></div></div>`).join("")}<p class="small" style="margin:6px 0 0">${esc(O.week)}</p></div>
    <div class="m17-sec"><div class="eyebrow">Sáu điều giữ cho mọi thứ thống nhất</div><ul class="m17-ol">${O.rules.map(r=>`<li>${esc(r)}</li>`).join("")}</ul><p class="small muted" style="margin:6px 0 0">${esc(O.sign)}</p></div>
    <div class="m17-sec"><div class="eyebrow">Ngữ pháp: mỗi mẫu một câu neo</div><p class="small" style="margin:0">${esc(D.METHOD.gram.lead)}</p>${D.METHOD.gram.rules.map(r=>`<div class="small" style="margin-top:4px"><b>${esc(r[0])}.</b> ${esc(r[1])}</div>`).join("")}</div>
    <div class="m17-sec"><div class="eyebrow">Đường dài: N3 → N2 → N1, đi cùng với dùng thật</div><p class="small" style="margin:0">${esc(D.METHOD.road.lead)}</p>
      ${D.METHOD.road.stages.map((x,i)=>`<div class="m17-g"><span class="e">${esc(x[0])}</span><div><b>${i?"🔒 ":""}${esc(x[1])}</b><div class="small">${esc(x[2])}</div><div class="small">${esc(x[3])}</div></div></div>`).join("")}<p class="small muted" style="margin:6px 0 0">${esc(D.METHOD.road.note)}</p></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn primary" data-m17="nav" data-v="read" data-kxclose>Học cách đọc câu</button><button type="button" class="btn" data-m17="gram" data-kxclose>Câu neo ngữ pháp</button><button type="button" class="btn" data-kxclose>Đóng</button></div></div>`,"m17-dlg") }
function mindModal(){ kxModal(`<div class="m17-guide"><div class="eyebrow">Hiểu theo cách người Nhật</div><h2 style="font-size:19px;margin:4px 0 8px">10 công tắc tư duy</h2>
    ${D.METHOD.mind.map((x,i)=>`<div class="m17-g"><span class="e">${i+1}</span><div><b>${esc(x[0])}</b><div class="small">${esc(x[1])}</div><div class="jp small m17-eg">${esc(x[2])} <button type="button" class="lkbtn" data-m17="say" data-t="${esc(x[2].replace(/[（(].*?[)）]/g,"").replace(/[=―·]/g,"、"))}" aria-label="Nghe">🔊</button></div></div></div>`).join("")}
    <div class="row" style="margin-top:12px"><button type="button" class="btn primary" data-kxclose>Đã hiểu</button></div></div>`,"m17-dlg") }
function ffModal(){ const F=D.METHOD.ff; kxModal(`<div class="m17-guide"><div class="eyebrow">Bạn giả Hán Việt</div><h2 style="font-size:19px;margin:4px 0 8px">Đọc Hán Việt một đằng, nghĩa một nẻo</h2><p class="small" style="margin:0 0 8px">${esc(F.lead)}</p>
    ${F.list.map(x=>`<button type="button" class="m17-row" data-m17="memo" data-w="${esc(x[0])}"><span class="jp w">${esc(x[0])}</span><span class="jp small r">${esc(x[1])}</span><span class="v"><small class="muted">${esc(x[2])} ✗</small> → <b>${esc(x[3])}</b></span></button>`).join("")}
    <div class="row" style="margin-top:12px"><button type="button" class="btn primary" data-kxclose>Đóng</button></div></div>`,"m17-dlg") }

/* ================= popup từ vựng ================= */
const P={el:null,t:null,w:null,hideT:null,last:Date.now()};
function popPool(){
  const hot=window.V37?V37.hotList().filter(w=>meanOf(cardData(w))):[]; if(hot.length>1&&Math.random()<.6) return hot; // v37: từ học hôm nay
  const ws=S.ws||{}; const E=Object.entries(ws).filter(([w])=>meanOf(cardData(w)));
  const hard=E.filter(([w,s])=>(s.x||0)>=1&&s.b<5).map(e=>e[0]), due=E.filter(([w,s])=>s.b<7&&s.d<=TODAY).map(e=>e[0]), lr=E.filter(([w,s])=>s.b<4).map(e=>e[0]);
  const r=Math.random(); let pool=r<.4?hard:r<.7?due:r<.9?lr:[]; if(!pool.length) pool=hard.concat(due,lr);
  if(!pool.length||r>=.9){ const lv=safe(()=>targetLv(),3); const fresh=safe(()=>levelOrder(lv).slice(0,400).map(wdW).filter(w=>!ws[w]&&meanOf(cardData(w))),[]); if(fresh.length) pool=fresh.slice(0,60); else if(KX.ready) pool=KX.T.map(t=>t.w) }
  return pool }
function popPick(){ const pool=popPool().filter(w=>w!==P.w); return pool.length?pick(pool):null }
function popEl(){ if(P.el) return P.el; const el=P.el=document.createElement("div"); el.id="m17pop"; el.hidden=true; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Popup từ vựng"); document.body.appendChild(el); return el }
function popShow(w,force){
  w=w||popPick(); if(!w) return false; const o=info(w); if(!o.vi&&!o.en) return false; P.w=w; P.last=Date.now(); C.lastPop=Date.now(); saveC();
  const el=popEl(); const isNew=!safe(()=>wsOf(w),null);
  el.innerHTML=`<div class="m17-pc"><button type="button" class="m17-px" data-m17="popx" aria-label="Đóng">×</button>
    <div class="eyebrow">${isNew?"Từ mới":"Bạn còn nhớ không?"}${o.lv?" · N"+o.lv:""}</div>
    <div class="m17-pw"><span class="jp">${esc(o.w)}</span><button type="button" class="lkbtn" data-kxsay="${esc(bare(o.w))}" data-r="${esc(o.r)}" aria-label="Nghe">🔊</button></div>
    <div class="m17-pf"><button type="button" class="btn primary small" data-m17="popflip">Xem nghĩa</button></div>
    <div class="m17-pb" hidden>${o.em?`<span class="m17-emo">${o.em}</span>`:""}<div><div class="jp small">${esc(o.r&&o.r!==o.w?o.r:"")}${o.hv?` · <span style="font-family:var(--font-ui)">${esc(o.hv)}</span>`:""}</div><div class="m17-pvi">${esc(o.vi||o.en)}</div>${o.ex[0]?`<div class="jp small" style="margin-top:4px">${/\[/.test(o.ex[0][0])?rubyHTML(o.ex[0][0],false):esc(o.ex[0][0])}</div><div class="small muted">${esc(o.ex[0][1]||"")}</div>`:""}</div></div>
    <div class="m17-pa" hidden><button type="button" class="btn small" data-m17="popbad">Chưa nhớ</button><button type="button" class="btn primary small" data-m17="popok">Nhớ rồi</button><button type="button" class="btn ghost small" data-m17="memo" data-w="${esc(w)}">🧠 Thẻ nhớ</button></div></div>`;
  el.hidden=false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); clearTimeout(P.hideT); P.hideT=setTimeout(()=>popHide(),force?60000:35000); return true }
function popHide(){ if(P.el){ P.el.hidden=true } clearTimeout(P.hideT) }
function popFlip(){ const el=P.el; if(!el) return; $(".m17-pf",el).hidden=true; $(".m17-pb",el).hidden=false; $(".m17-pa",el).hidden=false; clearTimeout(P.hideT); P.hideT=setTimeout(()=>popHide(),45000) }
function popGrade(ok){ const w=P.w; if(!w) return popHide(); const s=safe(()=>wsOf(w),null);
  if(!ok){ if(s){ if(s.b>1||s.d>TODAY){ s.b=Math.max(1,Math.min(s.b,2)); s.d=TODAY; s.x=(s.x||0)+1; s.t=Math.floor(Date.now()/1000); markDirty() } toast("Từ này sẽ quay lại trong phần ôn hôm nay") }
    else { const c=cardData(w); S.words=S.words||{}; if(!S.words[w]) S.words[w]={r:c.r||"",m:meanOf(c),t:Date.now(),c:""}; markDirty(); toast("Đã đưa vào danh sách từ mới") } }
  else safe(()=>V12.sfx.ok()); popHide() }
function popBusy(){ return document.hidden||safe(()=>V12.inFocus(),false)||!!document.getElementById("kxmodal")||(view==="vocab"&&U.v==="cloze")||safe(()=>!$("#v12panel").hidden,false) }
function sysNotify(){ if(!C.sys||!("Notification" in window)||Notification.permission!=="granted") return; const w=popPick(); if(!w) return; const o=info(w); if(!o.vi) return; P.w=w; P.last=Date.now();
  const title=o.w+(o.r&&o.r!==o.w?"（"+o.r+"）":""), body=(o.hv?o.hv+" · ":"")+o.vi+(o.ex[0]?"\n"+plain(o.ex[0][0]):"");
  const opt={body,tag:"sln3-tu",icon:"icon-180.png",lang:"vi"};
  safe(()=>{ if(navigator.serviceWorker&&navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r=>r.showNotification(title,opt)).catch(()=>new Notification(title,opt)); else new Notification(title,opt) }) }
function popTick(){ if(!C.pop) return; const due=Date.now()-P.last>=C.min*60000; if(!due) return; if(document.hidden){ sysNotify(); return } if(popBusy()) return; popShow() }
setInterval(()=>{ try{ popTick() }catch(e){} },30000);
setTimeout(()=>{ try{ if(C.pop&&!popBusy()&&Date.now()-(C.lastPop||0)>C.min*60000) popShow() }catch(e){} },25000);
V.pop=popShow;
function shortcutURL(lv){ const f="data/tu-n"+lv+".txt"; return location.protocol==="https:"?location.origin+location.pathname.replace(/[^\/]*$/,"")+f:"https://TÊN-CỦA-BẠN.github.io/so-luyen-n3/"+f }
function popCfg(){
  const perm=("Notification" in window)?Notification.permission:"none";
  const body=kxModal(`<div class="m17-cfg"><div class="eyebrow">Popup từ vựng</div><h2 style="font-size:19px;margin:4px 0 8px">Nhắc từ trong lúc mở sổ</h2>
    <p class="small muted" style="margin:0 0 10px">Cứ vài phút, một thẻ nhỏ hiện ở góc màn hình: nhìn từ, tự nhớ nghĩa, rồi bấm xem. Ưu tiên từ bạn hay quên và từ đến hạn ôn. Popup không hiện khi bạn đang làm bài.</p>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><span class="seg"><button type="button" aria-pressed="${!!C.pop}" data-m17="cfg" data-k="pop" data-v="1">Bật</button><button type="button" aria-pressed="${!C.pop}" data-m17="cfg" data-k="pop" data-v="0">Tắt</button></span>
      <label class="small muted">Mỗi <select id="m17min">${[3,5,10,15,20,30].map(v=>`<option value="${v}" ${v===C.min?"selected":""}>${v} phút</option>`).join("")}</select></label>
      <button type="button" class="btn small" data-m17="popnow" data-kxclose>Thử một từ</button></div>
    <div class="m17-sec"><div class="eyebrow">Thông báo khi sổ nằm ở tab khác (máy tính)</div>
      <p class="small muted" style="margin:4px 0 8px">Trên Chrome / Edge máy tính, khi sổ vẫn mở ở một tab phía sau, từ sẽ hiện thành thông báo của hệ điều hành. iPhone không hỗ trợ kiểu này: dùng Phím tắt bên dưới.</p>
      ${perm==="none"?`<span class="small muted">Trình duyệt này không hỗ trợ thông báo.</span>`:perm==="denied"?`<span class="small muted">Bạn đã chặn thông báo cho trang này. Mở cài đặt trang (biểu tượng ổ khoá cạnh địa chỉ) để cho phép lại.</span>`:`<span class="seg"><button type="button" aria-pressed="${!!C.sys&&perm==="granted"}" data-m17="sys" data-v="1">Bật</button><button type="button" aria-pressed="${!(C.sys&&perm==="granted")}" data-m17="sys" data-v="0">Tắt</button></span>`}</div>
    <div class="m17-sec"><div class="eyebrow">iPhone: thông báo từ vựng bằng Phím tắt (khoảng 5 phút, làm một lần)</div>
      <ol class="m17-ol"><li>Mở app <b>Phím tắt</b> (Shortcuts) → tab <b>Phím tắt</b> → dấu <b>＋</b>. Đặt tên: <b>Từ N3</b>.</li>
      <li>Thêm tác vụ <b>URL</b>, dán địa chỉ: <code class="m17-url">${esc(shortcutURL(3))}</code> <button type="button" class="btn ghost small" data-m17="copy" data-t="${esc(shortcutURL(3))}">Chép</button></li>
      <li>Thêm <b>Lấy nội dung của URL</b> (Get Contents of URL).</li>
      <li>Thêm <b>Tách văn bản</b> (Split Text) → theo <b>Dòng mới</b>.</li>
      <li>Thêm <b>Lấy mục từ danh sách</b> (Get Item from List) → chọn <b>Mục ngẫu nhiên</b>.</li>
      <li>Thêm <b>Hiển thị thông báo</b> (Show Notification). Tiêu đề: <b>Từ N3</b>. Nội dung: chọn biến <b>Mục từ danh sách</b> (Item from List). Bấm ▶ để thử.</li>
      <li>Sang tab <b>Tự động hoá</b> (Automation) → <b>＋</b> → <b>Thời gian trong ngày</b> (Time of Day) → chọn giờ (ví dụ 8:00), lặp lại <b>Hằng ngày</b> → <b>Chạy ngay lập tức</b> (Run Immediately), tắt “Thông báo khi chạy” → chọn phím tắt <b>Từ N3</b>.</li>
      <li>Lặp lại bước 7 cho các giờ khác: 10:00, 12:30, 15:00, 18:00, 21:00. Mỗi giờ một tự động hoá.</li></ol>
      <p class="small muted" style="margin:6px 0 0">Mỗi thông báo gồm từ, cách đọc, âm Hán Việt, nghĩa và một câu ví dụ. Danh sách khác: đổi <b>tu-n3</b> trong địa chỉ thành <b>tu-truyen</b> (chỉ các từ trong 20 truyện ngắn). Khi đã lên chặng sau thì dùng <b>tu-n2</b>${D.hasX?", <b>tu-n1</b>":""}. Phím tắt cần mạng để tải danh sách.</p></div>
    <div class="row" style="margin-top:12px"><button type="button" class="btn" data-kxclose>Xong</button></div></div>`,"m17-dlg");
  const sel=$("#m17min",body); if(sel) sel.onchange=()=>{ C.min=+sel.value; saveC(); P.last=Date.now() } }
function guideModal(){ const G=D.GUIDE; kxModal(`<div class="m17-guide"><div class="eyebrow">Cách nhớ từ</div><h2 style="font-size:19px;margin:4px 0 8px">Vì sao hay quên, và 10 cách để nhớ</h2><p class="small" style="margin:0 0 10px">${esc(G.why)}</p>
    ${G.items.map((x,i)=>`<div class="m17-g"><span class="e">${x.em}</span><div><b>${i+1}. ${esc(x.t)}</b><div class="small">${esc(x.d)}</div><div class="small muted">Trong sổ: ${esc(x.how)}</div></div></div>`).join("")}
    <p class="small" style="margin:10px 0 0"><b>${esc(G.last)}</b></p><div class="row" style="margin-top:12px"><button type="button" class="btn primary" data-kxclose>Đã hiểu</button></div></div>`,"m17-dlg") }

/* ================= sự kiện ================= */
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-m17]"); if(!b) return; const a=b.dataset.m17; const body=b.closest(".m17-memo");
  const stNow=()=>D.ST.find(s=>s.id===U.id);
  try{
    if(a==="memo"){ e.preventDefault(); e.stopPropagation(); if(b.closest("#m17pop")) popHide(); return memoModal(b.dataset.w) }
    if(a==="say"){ e.preventDefault(); return lkSay(b.dataset.t) }
    if(a==="nav"){ const v=b.dataset.v; safe(()=>{ if(b.hasAttribute("data-kxclose")) kxClose() }); if(v==="story"&&U.id) return open("story",U.id); if(v==="read") U.rd=null; return open(v||null) }
    if(a==="story"){ safe(()=>kxClose()); return open("story",b.dataset.id) }
    if(a==="tog"){ C[b.dataset.k]=!C[b.dataset.k]; saveC(); return render() }
    if(a==="hide"){ U.hide=!U.hide; return render() }
    if(a==="reveal"){ b.classList.remove("hid"); b.innerHTML=b.dataset.h; b.dataset.m17="memo"; return }
    if(a==="showtr"){ const s=b.querySelector("span[hidden]"); if(s){ b.textContent=s.textContent; b.classList.remove("off"); b.removeAttribute("data-m17") } return }
    if(a==="sayall"){ const st=stNow(); if(st) sayAll(st); return }
    if(a==="stdone"){ const st=stNow(); if(st&&storyDone(st)) toast("Đã đọc xong truyện này · +5 xu"); return render() }
    if(a==="stlearn"){ const st=stNow(); if(st) learnWords(st.w,"Từ trong truyện: "+st.t); return }
    if(a==="stcloze"){ const st=stNow(); if(st) clozeStart(clozeFromStory(st),"Điền từ: "+st.t,true); return }
    if(a==="cloze"){ const run=()=>clozeStart(clozeFromTango(10),"Điền từ vào câu"); return KX.ready?run():kxLoad().then(run).catch(()=>toast("Chưa tải được dữ liệu từ")) }
    if(a==="czpick") return czPick(+b.dataset.k);
    if(a==="cznext") return czNext();
    if(a==="czlearn"){ const z=U.cz; if(z) learnWords(z.wrong,"Học lại từ sai"); return }
    if(a==="liblv"){ U.lib.lv=+b.dataset.lv; U.lib.page=0; return render() }
    if(a==="libpg"){ U.lib.page+=+b.dataset.d; render(); return safe(()=>$("#m17lib").scrollIntoView({block:"start"})) }
    if(a==="liblearn"){ const ws=S.ws||{}; const q=libWords(U.lib.lv).filter(w=>!ws[w]&&meanOf(cardData(w))).slice(0,10); return learnWords(q,"Từ N"+U.lib.lv+" mới") }
    if(a==="libscan"){ U.v=null; return vsScan(U.lib.lv) }
    if(a==="n1g"){ KBV.src="n1"; KBV.q=""; return go("kb") }
    if(a==="notes") return open("notes");
    if(a==="method") return methodModal();
    if(a==="gram"){ safe(()=>kxClose()); return gramStart() }
    if(a==="gmflip"){ if(U.gm){ U.gm.flip=true; render() } return }
    if(a==="gmgrade") return gmGrade(b.dataset.g==="1");
    if(a==="jsave"){ const inp=$("#m17j"); const v=inp?inp.value.trim():""; const j=M().j; if(v){ j[TODAY]={x:v,t:Date.now()}; Object.keys(j).map(Number).sort((x,y)=>x-y).slice(0,-60).forEach(k=>delete j[k]); M().t=Date.now(); markDirty(); toast("Đã lưu câu hôm nay") } else toast("Hãy viết một câu trước"); return }
    if(a==="mind") return mindModal();
    if(a==="ff") return ffModal();
    if(a==="rdstart") return rdStart(b.dataset.mode);
    if(a==="rdput") return rdPut(+b.dataset.k);
    if(a==="rdun"){ const R=U.rd; if(R&&!R.done){ R.ans=R.ans.filter(x=>x!==+b.dataset.k); render() } return }
    if(a==="rdpick"){ const R=U.rd; if(R&&!R.done){ const it=R.items[R.i]; R.pick=+b.dataset.k; rdCheck(it.opts[R.pick]===it.p) } return }
    if(a==="rdnext") return rdNext();
    if(a==="loopvoc"){ const t=vocabToday(); if(t.due.length+t.fresh.length) return vsStart(); return go("vocab") }
    if(a==="loopmis"){ const pr=misProgress(misToday()); const nx=pr.list.find(x=>!x.done); if(nx) return misGo(nx.t.k); return toast("Nhiệm vụ hôm nay đã xong") }
    if(a==="loopread"){ const m=M(); const st=D.ST.find(x=>!m.st[x.id]); return st&&TODAY%2===0?open("story",st.id):rdStart(TODAY%4===1?"par":"ord") }
    if(a==="n1open") return n1Start();
    if(a==="n1ask") return kxModal(`<div class="v13-pop"><div class="eyebrow">Mở N1 sớm?</div><h2>Bạn mới thuộc ${n1Ready().pct}% từ N2</h2><p>N1 dựng trên N2 giống như N2 dựng trên N3. Mở sớm không làm hỏng gì, nhưng từ N1 sẽ khó bám vì thiếu nền. Lời khuyên: để nguyên khoá cho tới mốc 60%.</p><div class="row"><button class="btn primary" data-kxclose>Để khi tới mốc</button><button class="btn ghost" data-m17="n1open" data-kxclose>Vẫn mở N1</button></div></div>`,"v13-dlg");
    if(a==="guide") return guideModal();
    if(a==="popcfg") return popCfg();
    if(a==="popnow"){ P.last=0; return setTimeout(()=>{ if(!popShow(null,true)) toast("Chưa có từ để hiện") },b.hasAttribute("data-kxclose")?80:0) }
    if(a==="popx") return popHide();
    if(a==="popflip") return popFlip();
    if(a==="popok") return popGrade(true);
    if(a==="popbad") return popGrade(false);
    if(a==="cfg"){ C[b.dataset.k]=b.dataset.v==="1"; saveC(); P.last=Date.now(); if(!C.pop) popHide(); return popCfg() }
    if(a==="sys"){ if(b.dataset.v==="1"){ return Notification.requestPermission().then(p=>{ C.sys=p==="granted"; saveC(); popCfg(); if(C.sys) toast("Đã bật thông báo"); }) } C.sys=false; saveC(); return popCfg() }
    if(a==="copy"){ return safe(()=>navigator.clipboard.writeText(b.dataset.t).then(()=>toast("Đã chép địa chỉ")),null) }
    if(a==="photo"&&body) return photo(body.dataset.w,b.closest(".m17-photo"));
    if(a==="ai"&&body) return aiMemo(body.dataset.w,body);
    if(a==="useai"&&body){ const out=$(".m17-aiout",body), ta=$(".m17-note",body); if(out&&ta){ ta.value=out.dataset.t||""; ta.dispatchEvent(new Event("input")) } return }
    if(a==="learn1"&&body){ const w=body.dataset.w; const c=cardData(w); S.words=S.words||{}; S.words[w]={r:c.r||"",m:meanOf(c),t:Date.now(),c:""}; markDirty(); b.disabled=true; b.textContent="Đã đưa vào từ mới"; return toast("Từ này sẽ nằm đầu danh sách từ mới") }
  }catch(err){ console.error("[v17]",err) }
});

/* nạp nền: dữ liệu kanji/1800 từ (để có mẹo ngay ở thẻ đầu tiên) và dữ liệu mở rộng */
setTimeout(()=>{ safe(()=>kxLoad().catch(()=>{})); xLoad() },3500);
try{ render() }catch(e){ console.error("[v17]",e) }
})();
