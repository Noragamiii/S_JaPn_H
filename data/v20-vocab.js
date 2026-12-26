/* Sổ luyện N3 — v20: Học từ bằng hình + tra cứu thông minh
   1. Mỗi từ có một "hình gợi nhớ" (emoji chọn theo nghĩa, hoặc ghép từ hình của từng chữ Hán). Đổi hình khác, tự gõ emoji,
      hoặc dùng ảnh của chính bạn (ảnh chỉ lưu trên máy này). Hình hiện trong thẻ nhớ, kho từ và kết quả tra.
   2. Tra cứu mọi cấp N5→N1 cùng lúc: chữ Hán, kana, romaji (kiểu Hepburn hay kunrei đều được), tiếng Việt không dấu,
      âm Hán Việt, thể đã chia (食べた → 食べる). Không thấy thì gợi ý từ gần giống.
   3. "Học theo hình": nhìn cảnh, tự nói ra từ tiếng Nhật rồi mới lật; kết quả ghi vào lịch ôn. */
(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const safe=(f,d)=>{ try{ const v=f(); return v==null?d:v }catch(e){ return d } };
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isKj=c=>/[㐀-鿿々]/.test(c);
const kata2hira=s=>String(s||"").replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
const noDau=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase();
const short=(s,n)=>{ s=String(s||"").split(/[;；]/)[0].trim(); return s.length>(n||40)?s.slice(0,(n||40)-1)+"…":s };

/* ================= lưu lựa chọn hình (đồng bộ) ================= */
function M(){ let m=S.m20; if(!m||typeof m!=="object") m=S.m20={}; if(!m.pic||typeof m.pic!=="object") m.pic={}; return m }
function dirty(){ M().t=Date.now(); safe(()=>markDirty()) }
const _ms=window.mergeState;
if(typeof _ms==="function") window.mergeState=function(inc){ const r=_ms.apply(this,arguments); try{ const x=inc&&inc.m20; if(x&&x.pic){ const m=M(); Object.entries(x.pic).forEach(([w,v])=>{ if(v&&(!m.pic[w]||(v.t||0)>(m.pic[w].t||0))) m.pic[w]=v }) } }catch(e){ console.error("[v20 vocab]",e) } return r };
const IMGK=w=>"sln3-img-"+w;
const myImg=w=>safe(()=>localStorage.getItem(IMGK(w)),null);

/* ================= dữ liệu hình ================= */
const P={w:null,g:null,k:null};
function picData(){ if(P.w) return P; P.w=new Map(); P.g=new Map(); P.k=new Map(); const D=window.V20PIC; if(!D) return P;
  String(D.W||"").split("\n").forEach(l=>{ const a=l.split("\t"); if(a[0]&&a[1]){ P.w.set(a[0],a[1]); P.g.set(a[0],+a[2]||0) } });
  String(D.K||"").split("\n").forEach(l=>{ if(!l) return; const ch=[...l][0]; let e=l.slice(ch.length); const rad=e.endsWith("*"); if(rad) e=e.slice(0,-1); if(e) P.k.set(ch,{e,rad}) });
  return P }
const GRP={0:"Cảm xúc",1:"Người & cơ thể",3:"Động vật & thiên nhiên",4:"Đồ ăn",5:"Nơi chốn & đi lại",6:"Hoạt động & lễ hội",7:"Đồ vật",8:"Ký hiệu & ý niệm"};
/* v28: hình theo NGHĨA của từng chữ Hán (không phải theo bộ phận cấu tạo) — bảng bổ sung cho những chữ mà dữ liệu cũ chỉ có hình của bộ thủ */
const KMSRC="立🧍外🌳何❓毎🔂週7️⃣同👯事📋自🤳民👥発🚀業💼回🔄場🏟️開🔓代⏳動🏃京🏯理🧠体💪主👑題📝意💭度🌡️区🗺️県🏞️進➡️産🤰教🏫元🥚考🤔集🧲別✂️物📦所📍私🙋運🚚住🏠町🏘️料🧂止🛑説🗣️転🔃究🔬声📢質💎族👪験🧪英🏅去👋味👅室🛏️館🏨顔😀習✍️曜🗓️堂⛪勉📚漢🀄政🏛️議💬連🔗部🧩内📥相🤝関🛂全💯表🌝経🛤️最🥇現🌅化🦋約💍法⚖️性🚻制🚦治🤴期📅加➕続⏭️初🐣権✊報📰原🌾共👫解🔑資💰向↗️際⏰勝🏆告📣認✅在📌件📁任🏋️求🤲次🔜論🗯️官👮増📈係🕴️感💓示👉変🔀打👊直📏両✌️式🎎容🏺必❗演🎭争⚔️談🗨️能🦸流🌊格🎖️疑🤨放🕊️状📄職👷供🎁役🎬構🏗️付🏷️由🗝️難😖収🧺断⛔違❌番🔢規📜術🛠️害⚠️配📬育🍼訪🔔残🥡念🧘労⛏️例📑然✔️限🔒追🐕商🛒伝📨形🔷落🍂退🔙渡🌉失💔差➖末🔚若🧒命💗福🍀望🔭非🙅察🕵️段📶横↔️様💃港⚓識🔎達🎯良👍程🎚️突💥科📗積🧱処🗑️否👎師🎓登🧗易🍰殺🗡️号#️⃣破🔨除🧹完☑️降⬇️責😤捕🕸️迎🙌具🧰辞📖富🤑彼👦未⏸️適👌込🈵類🗂️余🍕返↩️宿🛌頼🙏許🆗抜🦷留🧷罪⛓️努💦精✨散🌬️浮🎈絶🚫倒🎳等⚖️曲➰勤👔居🏡雑🧶招💌困😥更🆕刻🗿抱🤗犯🚓願🌠越🏔️欲🤤列🚃探🔍逃💨迷🌀折⤵️暮🌇晴🌞到🏁盗🚨吸🚬御🎮吹🎺誤❎慣👟昔🕰️貧📉祖👴皆👐才🌟偶🎲偉🗻幾❔不✖️互🔁義🎗️防🛡️型📐効🎯講🎤改♻️革👜技🤹離👋敬🙇掲📌公🏛️故🧐順⛵態📸製🏭整🗄️炭⚫鉄🔩統🎛️比⚖️囲⭕混🥣柱🏛️移🚚皮🍌膚🧴身🧍臣🙇専🎯径📐預🏦固🧊素🧪根🥕延⏩詰🥫溶🍦蒸♨️極🔝惑😵宛✉️瞬⚡響🔔拡🔍歓🎉管🚿貴💎希🌈競🏇漁🎣距📏憲📜障🚧源⛲導🧭締🎀宗🛐充🔋縮🗜️序1️⃣条📃功🏅造🔨党🚩葬⚰️尊🙏担🏋️刊📰査🔎提🤲偽🎭率💹幅↔️較⚖️久♾️評⭐貿🚢募📢翻🥞令📯模🖨️勇🦁量⚖️辺🔲坂⛰️販🏪隅📐域🗺️央🎯網🕸️免🆓片🧩庫🗄️渋🍵滞🚥踏👣痢🚽症🤒匂👃臭🤢肌🧴裸🛀児👶胃🥘肩🤷尻🍑胸💓委🤝籍📇個☝️司🎙️氏👤戚👪総🧮領🏰独🐺仲👫齢🎂孫🧒歴📜括📎弧🌈典📚詞🔤詩🖋️遣📤奨👏税💸賃💵枝🌿湿💧陸🏕️泥🐗避↪️災🌋湾🏖️臨🚨香🌷襟👔袖👕井🚰栄🏆養🥗麦🍞蛍🌟巾🧣盆🍽️器🥣掃🧹布🧵諦🏳️暖🧤編🧶慌😱裏🌚溺🆘傾↘️崩🏚️削✏️腰🕺超⏫捜🕵️誘🍬敷🧺縛🔗勧💁滑⛸️染🎨潰🍅照🔦殴👊握✊載📥挟🥪腫🤕繰🔁張🎪拭🧻膨🎈振📳譲🤲酔🍺汚🐷厳😠悔😣詳📋珍🦄異👽般🌍穏🕊️頑🐂盛🎆鮮🐟乏🕳️則📏秀🥇豊🍇第🔢接🔌召🛎️慮💭";
const KM=(()=>{ const m=new Map(); let k=""; for(const c of KMSRC){ if(/[\u4e00-\u9fff]/.test(c)){ k=c; m.set(k,"") } else if(k) m.set(k,m.get(k)+c) } return m })();
function kjEmo(c){ picData(); const o=KM.get(c); if(o&&eok(o)) return o; const x=P.k.get(c); return x&&x.e&&!x.rad&&eok(x.e)?x.e:"" }
function kjShort(v){ v=String(v||"").split(/[;；]/)[0].trim(); if(v.length>24) v=v.split(",")[0].trim(); return v }
function kjPics(w){ picData(); return [...new Set([...String(w)].filter(c=>isKj(c)&&c!=="々"))].map(c=>({c,e:kjEmo(c)||(P.k.get(c)||{}).e||"",me:kjEmo(c),hv:String(safe(()=>KX.BY[c].hv,"")||"").split(",")[0].trim(),vi:kjShort(safe(()=>KX.BY[c].vi,""))})) }
/* danh sách hình có thể dùng cho một từ (hình đầu tiên là mặc định) */
function cands(w){ picData(); const out=[]; const add=e=>{ e=String(e||"").trim(); if(e&&!out.includes(e)) out.push(e) };
  add(safe(()=>HINH45.e(w),"")); add(P.w.get(w)); const kp=kjPics(w).filter(x=>x.e); if(kp.length>1) add(kp.slice(0,3).map(x=>x.e).join("")); kp.forEach(x=>add(x.e));
  return out }
/* v25: emoji máy không vẽ được (ô vuông lỗi) thì bỏ qua; từ không có emoji riêng thì dùng hình tự vẽ theo cấu tạo chữ Hán (KJART) */
const KA=()=>window.KJART; const eok=e=>{ const k=KA(); return !k||k.emojiOK(e) };
function pic(w){ const m=M().pic[w]; if(m&&m.img&&myImg(w)) return {img:myImg(w),src:"img"}; if(m&&m.e&&eok(m.e)) return {e:m.e,src:"mine"};
  /* v45: chỉ dùng hình trong bảng soạn tay. Từ trừu tượng không gán hình: hình sai còn hại hơn không có hình */
  const h=safe(()=>HINH45.e(w),""); return h?{e:h,src:"word",lo:HINH45.loai(w)}:null }
const GS=safe(()=>new Intl.Segmenter("vi",{granularity:"grapheme"}),null);
const glen=e=>GS?[...GS.segment(e)].length:[...e].length;
function picHTML(w,cls){ const p=pic(w); if(!p) return ""; return p.img?`<img class="m20-img ${cls||""}" src="${p.img}" alt="">`:p.svg?`<span class="m20-e m20-svg ${cls||""}" aria-hidden="true">${p.svg}</span>`:`<span class="m20-e ${cls||""} g${Math.min(3,glen(p.e))}" aria-hidden="true">${H(p.e)}</span>` }
window.V20VOC={pic,picHTML,cands,kjEmo,HH:()=>HH};
{ const st=document.createElement("style"); st.id="m26css"; st.textContent=`.m20-pic.m26{display:block}
.m26-eq{display:flex;flex-wrap:wrap;align-items:stretch;gap:6px}.m26-rw{display:flex;align-items:stretch;gap:8px}.m26-eq em{font-style:normal;align-self:center;font-size:22px;font-weight:800;color:color-mix(in srgb,var(--ink) 45%,transparent)}
.m26-kc{flex:0 1 auto;min-width:86px;max-width:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:9px 10px 8px;border-radius:16px;background:var(--sheet,#fff);border:1px solid var(--line,rgba(0,0,0,.1));box-shadow:0 2px 0 rgba(0,0,0,.06);text-align:center}
.m26-im{font-size:46px;line-height:1.1;height:54px;display:grid;place-items:center}.m26-im svg{width:50px;height:50px}.m26-im img{width:54px;height:54px;border-radius:12px;object-fit:cover}
.m26-im.m26-cmp{opacity:.9}.m26-kb{font-size:40px;font-weight:700}
.m26-tx{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;justify-content:center}.m26-tx b{font-size:26px;line-height:1.1}
.m26-hv{font-size:11.5px;font-weight:800;letter-spacing:.04em;color:var(--accent,#2b8a3e)}
.m26-vi{font-size:14px;font-weight:700;line-height:1.3;color:var(--ink)}
.m26-cp{font-size:11.5px;line-height:1.3;color:color-mix(in srgb,var(--ink) 62%,transparent)}
.m26-res{background:color-mix(in srgb,var(--accent,#2b8a3e) 12%,var(--sheet,#fff));border-color:color-mix(in srgb,var(--accent,#2b8a3e) 45%,transparent);max-width:200px}
.m26-res .m26-tx b{font-size:28px}
.m26-tip{margin:10px 0 2px!important;font-size:14.5px;line-height:1.5}
.m26-why{margin:10px 0 6px;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--ink) 6%,transparent);border:1px dashed color-mix(in srgb,var(--ink) 22%,transparent)}
.m26-wh{font-weight:800;font-size:14px;margin-bottom:6px}
.m26-wr{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.55;padding:5px 0}.m26-wr+.m26-wr{border-top:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
.m26-wr>b{flex:none;font-size:30px;line-height:1.05;width:36px;text-align:center}.m26-wr .k25tb{font-size:11.5px;margin-right:2px;white-space:nowrap}
@media (max-width:520px){.m26-kc{min-width:88px;padding:8px}.m26-im{font-size:38px;height:46px}.m26-tx b{font-size:22px}}`; document.head.appendChild(st) }

/* ================= khung hình trong thẻ nhớ ================= */
/* v45: một cảnh duy nhất cho từ. Tranh từng chữ Hán để cho mục "Nhìn tranh nhớ từ", chuyện nguồn gốc chữ thu vào mục mở rộng */
function picPanel(w){ const p=pic(w), m=M().pic[w], kp=kjPics(w);
  const whys=kp.map(x=>({c:x.c,hv:x.hv,vi:x.vi,y:safe(()=>KA().why(x.c),null)})).filter(x=>x.y&&x.y.text);
  return {tren:p?`<div class="m20-pic m45"><div class="h45-c">${HINH45.tu(w)}</div>${p.lo==="goi"?`<span class="h45-nh">Hình gợi nhớ</span>`:p.src!=="word"?`<span class="h45-nh">Hình của bạn</span>`:""}</div>`:"",
    duoi:`<div class="m45-b">${whys.length?`<details class="h45-dt"><summary>🏺 Vì sao người xưa viết ${whys.map(x=>`<span class="jp">${H(x.c)}</span>`).join("、")} như thế?</summary>${whys.map(x=>`<div class="m26-wr"><b class="jp">${H(x.c)}</b><div>${x.y.badge} ${x.y.text}</div></div>`).join("")}${KA()?kp.map(x=>safe(()=>KA().card(x.c),"")).join(""):""}</details>`:""}
    <details class="h45-dt"><summary>🖼️ ${p?"Đổi hình của từ này":"Từ này chưa có hình, thêm hình của bạn"}</summary><p class="small muted">Hình tự chọn nhớ lâu nhất: một người quen, một chỗ quen, một chuyện của riêng bạn.</p><div class="m20-acts"><button type="button" class="btn ghost small" data-m20="next">🎲 Hình khác</button><button type="button" class="btn ghost small" data-m20="type">✏️ Gõ emoji</button><label class="btn ghost small m20-up">📷 Ảnh của bạn<input type="file" accept="image/*" data-m20="file" hidden></label>${m?`<button type="button" class="btn ghost small" data-m20="reset">↺ Hình mặc định</button>`:""}</div></details></div>`} }
function paintMemo(box){ const w=box.dataset.w; if(!w) return; const mo_=$(".m45-b details[open]",box)?1:0; $$(".m20-pic,.m45-b,.m17-big",box).forEach(x=>x.remove()); const q=picPanel(w), h=$(".m17-head",box); if(h) h.insertAdjacentHTML("afterend",q.tren+q.duoi); else box.insertAdjacentHTML("afterbegin",q.tren+q.duoi); if(mo_){ const d=$$(".m45-b details",box).pop(); if(d) d.open=true } }
function setPic(w,v){ const m=M(); if(v) m.pic[w]=Object.assign({t:Date.now()},v); else delete m.pic[w]; dirty() }
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-m20]"); if(!b) return; const a=b.dataset.m20; const box=b.closest(".m17-memo");
  if(box&&box.dataset.w){ const w=box.dataset.w;
    if(a==="next"){ const c=cands(w).filter(eok); const cur=pic(w); if(!c.length){ safe(()=>toast("Từ này chưa có hình gợi ý — hãy gõ emoji hoặc dùng ảnh của bạn")); return } const i=cur&&cur.e?c.indexOf(cur.e):-1; const nx=c[(i+1)%c.length]; setPic(w,nx===c[0]&&HINH45.e(w)?null:{e:nx}); paintMemo(box); return }
    if(a==="type"){ const v=prompt("Gõ (hoặc dán) 1–3 emoji gợi cho bạn nhớ từ "+w+":",(pic(w)||{}).e||""); if(v==null) return; const t=v.trim().slice(0,16); setPic(w,t?{e:t}:null); paintMemo(box); return }
    if(a==="reset"){ setPic(w,null); safe(()=>localStorage.removeItem(IMGK(w))); paintMemo(box); return } }
  if(a==="open"){ e.preventDefault(); const w=b.dataset.w; LAST.scroll=safe(()=>$("#m20res").scrollTop,0); BACK=1; safe(()=>V17.memo(w)); return }
  if(a==="srch"){ e.preventDefault(); openSearch(b.dataset.q||""); return }
  if(a==="tab"){ U.tab=b.dataset.t; drawSearch(); return }
  if(/^h(src|lv|moi|go|lat|nghe|them|ok|no)$/.test(a)){ hinhBam(a,b); return }
  if(a==="grp"){ U.g=+b.dataset.g; drawSearch(); return }
  if(a==="lv"){ U.lv=+b.dataset.lv; drawSearch(); return }
  if(a==="flip"){ if(!b.classList.contains("on")){ b.classList.add("on"); safe(()=>V18.say(b.dataset.w)); return } safe(()=>V17.memo(b.dataset.w)); return }
  if(a==="shuf"){ U.seed=Math.random(); drawSearch(); return } });
document.addEventListener("change",e=>{ const f=e.target; if(!f||f.dataset.m20!=="file"||!f.files||!f.files[0]) return; const box=f.closest(".m17-memo"); if(!box) return; const w=box.dataset.w;
  const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const s=Math.min(1,220/Math.max(im.width,im.height)); const c=document.createElement("canvas"); c.width=Math.round(im.width*s); c.height=Math.round(im.height*s); c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    try{ localStorage.setItem(IMGK(w),c.toDataURL("image/jpeg",.78)); setPic(w,{img:1}); paintMemo(box); safe(()=>toast("Đã lưu ảnh của bạn cho "+w+" (chỉ trên máy này)")) }catch(err){ safe(()=>toast("Bộ nhớ trình duyệt đã đầy, chưa lưu được ảnh")) } }; im.src=rd.result }; rd.readAsDataURL(f.files[0]) });

/* hình trong thẻ nhớ và trong danh sách kho từ */
let BACK=0;
function scan(){ $$(".m17-memo").forEach(box=>{ if(box.dataset.m20!=="1"){ box.dataset.m20="1"; paintMemo(box); if(BACK){ BACK=0; box.insertAdjacentHTML("afterbegin",`<button type="button" class="btn ghost small m20-goback" data-m20="srch" data-q="${H(LAST.q)}">← Về kết quả tra “${H(LAST.q)}”</button>`) } } });
  $$("#m17lib .m17-row[data-w]:not([data-m20]), .m17-row[data-w]:not([data-m20])").forEach(r=>{ r.dataset.m20="1"; const h=picHTML(r.dataset.w,"row"); if(h) r.insertAdjacentHTML("afterbegin",h) });
  const lib=$("#m17lib"); if(lib&&$(".empty",lib)&&!$(".m20-more",lib)){ const q=safe(()=>$("#m17q").value.trim(),""); if(q) lib.insertAdjacentHTML("beforeend",`<div class="m20-more"><button type="button" class="btn primary small" data-m20="srch" data-q="${H(q)}">🔎 Tìm “${H(q)}” ở mọi cấp, cả romaji, không dấu, Hán Việt, thể chia</button></div>`) }
  if(typeof view!=="undefined"&&view==="vocab"){ const m=$("#main"); if(m&&!$(".m20-bar",m)){ const el=document.createElement("section"); el.className="sheet m20-bar"; el.innerHTML=`<button type="button" class="m20-sbtn" data-m20="srch"><span>🔎</span><b>Tra mọi từ N5 → N1</b><small>chữ Hán · kana · romaji · tiếng Việt không dấu · Hán Việt · thể đã chia</small></button><button type="button" class="btn small" data-m20="srch" data-q="#hinh">🖼️ Học theo hình</button>`; m.prepend(el) } } }
let SCAN=0; safe(()=>new MutationObserver(()=>{ if(SCAN) return; SCAN=requestAnimationFrame(()=>{ SCAN=0; safe(scan) }) }).observe(document.body,{childList:true,subtree:true}));

/* ================= romaji ⇄ kana ================= */
const R2K=(()=>{ const t={a:"あ",i:"い",u:"う",e:"え",o:"お"}; const rows={k:"かきくけこ",s:"さしすせそ",t:"たちつてと",n:"なにぬねの",h:"はひふへほ",m:"まみむめも",y:"や-ゆ-よ",r:"らりるれろ",w:"わゐ-ゑを",g:"がぎぐげご",z:"ざじずぜぞ",d:"だぢづでど",b:"ばびぶべぼ",p:"ぱぴぷぺぽ",f:"ふぁふぃふふぇふぉ"};
  Object.entries(rows).forEach(([c,s])=>{ if(c==="f"){ ["a","i","u","e","o"].forEach((v,i)=>t["f"+v]=["ふぁ","ふぃ","ふ","ふぇ","ふぉ"][i]); return } "aiueo".split("").forEach((v,i)=>{ const k=s[i]; if(k&&k!=="-") t[c+v]=k }) });
  Object.assign(t,{shi:"し",chi:"ち",tsu:"つ",ji:"じ",fu:"ふ",wo:"を",n:"ん",nn:"ん","n'":"ん",du:"づ",di:"ぢ",ti:"ち",tu:"つ",si:"し",zi:"じ",hu:"ふ",la:"ぁ",li:"ぃ",lu:"ぅ",le:"ぇ",lo:"ぉ",xa:"ぁ",xi:"ぃ",xu:"ぅ",xe:"ぇ",xo:"ぉ",xtsu:"っ",ltu:"っ",vu:"ゔ"});
  const yo={k:"き",g:"ぎ",s:"し",z:"じ",t:"ち",d:"ぢ",n:"に",h:"ひ",b:"び",p:"ぴ",m:"み",r:"り"}; Object.entries(yo).forEach(([c,k])=>{ t[c+"ya"]=k+"ゃ"; t[c+"yu"]=k+"ゅ"; t[c+"yo"]=k+"ょ" });
  Object.assign(t,{sha:"しゃ",shu:"しゅ",sho:"しょ",she:"しぇ",cha:"ちゃ",chu:"ちゅ",cho:"ちょ",che:"ちぇ",ja:"じゃ",ju:"じゅ",jo:"じょ",je:"じぇ",cya:"ちゃ",cyu:"ちゅ",cyo:"ちょ"}); return t })();
function romaKana(s){ s=String(s||"").toLowerCase().replace(/[^a-z'\-]/g,""); let out="", i=0;
  while(i<s.length){ const c=s[i];
    if(c==="-"){ out+="ー"; i++; continue }
    if(i+1<s.length&&c===s[i+1]&&!"aiueon".includes(c)){ out+="っ"; i++; continue }
    let hit=false; for(const L of [4,3,2,1]){ const p=s.substr(i,L); if(p.length===L&&R2K[p]){ if(p==="n"&&i+1<s.length&&"aiueoy".includes(s[i+1])) continue; out+=R2K[p]; i+=L; hit=true; break } }
    if(!hit) return null }
  return out }
const K2R=(()=>{ const m={}; Object.entries(R2K).forEach(([r,k])=>{ if(!m[k]||r.length<m[k].length&&!["si","ti","tu","zi","hu","di","du"].includes(r)) m[k]=r }); Object.assign(m,{"し":"shi","ち":"chi","つ":"tsu","じ":"ji","ふ":"fu","を":"o","ん":"n","ぢ":"ji","づ":"zu"}); return m })();
function kanaRoma(s){ s=kata2hira(s); let out=""; for(let i=0;i<s.length;i++){ const two=s.substr(i,2); if(K2R[two]&&/[ゃゅょぁぃぅぇぉ]/.test(two[1])){ out+=K2R[two]; i++; continue } const c=s[i];
    if(c==="っ"){ const nx=K2R[s[i+1]]||""; out+=nx?nx[0]:""; continue } if(c==="ー"){ out+=out.slice(-1); continue } out+=K2R[c]||"" } return out }
const loose=s=>kata2hira(s).replace(/([おこそとのほもよろごぞどぼぽょ])う/g,"$1").replace(/([うくすつぬふむゆるぐずづぶぷゅ])う/g,"$1").replace(/([えけせてねへめれげぜでべぺ])い/g,"$1").replace(/ー/g,"").replace(/(.)\1/g,"$1");

/* ================= chỉ mục tra cứu (mọi cấp) ================= */
let IDX=null, LOADING=null;
function loadScript(src,test){ return new Promise(res=>{ if(test()) return res(true); const el=document.createElement("script"); el.src=src; el.onload=()=>res(!!test()); el.onerror=()=>res(false); document.head.appendChild(el) }) }
function ensure(){ if(IDX) return Promise.resolve(IDX); if(LOADING) return LOADING;
  LOADING=Promise.all([safe(()=>kxLoad(),null),loadScript("data/v17-x.js?v=17a",()=>!!window.V17X),loadScript("data/v17-x2.js?v=17a",()=>!!window.V17X2)].map(p=>Promise.resolve(p).catch(()=>null))).then(()=>{ build(); return IDX }); return LOADING }
function build(){ const E=new Map(); const lvOf={};
  safe(()=>[5,4,3].forEach(lv=>levelOrder(lv).forEach(i=>{ lvOf[wdW(i)]=lv })));
  const add=(w,r,vi,hv,lv)=>{ if(!w) return; let e=E.get(w); if(!e){ e={w,r:"",vi:"",hv:"",lv:0}; E.set(w,e) } if(!e.r&&r) e.r=r; if(vi&&(!e.vi||e.vi.length<4)) e.vi=vi; if(!e.hv&&hv) e.hv=hv; if(lv&&(!e.lv||lv>e.lv&&e.lv<3)) e.lv=lv };
  safe(()=>DIC.forEach(d=>add(d[0],d[1],d[3]||d[4],"",lvOf[d[0]]||0)));
  safe(()=>KX.T.forEach(t=>add(t.w,t.r,t.vi,t.hv,3)));
  [window.V17X,window.V17X2].forEach(X=>safe(()=>Object.entries(X.W||{}).forEach(([w,x])=>add(w,x[0],x[2],x[1],x[3]))));
  const kanjiByR=new Map(); E.forEach(e=>{ if(/[\u3400-\u9fff]/.test(e.w)){ const k=kata2hira(e.r); if(!kanjiByR.has(k)) kanjiByR.set(k,e) } });
  E.forEach((e,w)=>{ if(/^[\u3040-\u30ffー]+$/.test(w)){ const k=kanjiByR.get(kata2hira(w)); if(k&&(!e.vi||noDau(e.vi).slice(0,5)===noDau(k.vi).slice(0,5))){ if(!k.lv&&e.lv) k.lv=e.lv; E.delete(w) } } });
  IDX=[...E.values()].map((e,i)=>{ const rh=kata2hira(e.r||e.w); return Object.assign(e,{i,rh,rl:loose(rh),ro:kanaRoma(rh),vn:noDau(e.vi),hn:noDau(e.hv)}) });
  IDX.forms=new Map(); IDX.forEach(e=>{ [e.w,e.rh].forEach(k=>{ if(!IDX.forms.has(k)) IDX.forms.set(k,[]); IDX.forms.get(k).push(e) }) });
  return IDX }
const LVW={3:7,4:6,5:6,2:3,1:2,0:0};
function lev(a,b){ if(Math.abs(a.length-b.length)>2) return 9; const d=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p=d[0]; d[0]=i; for(let j=1;j<=b.length;j++){ const t=d[j]; d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t } } return d[b.length] }
function search(q){ const I=IDX; if(!I) return {list:[]}; q=String(q||"").trim(); if(!q) return {list:[]};
  const sc=new Map(); const hit=(e,s,why)=>{ s+=(LVW[e.lv]||0)+Math.max(0,8-e.i/800); const o=sc.get(e); if(!o||o.s<s) sc.set(e,{s,why:why||(o&&o.why)||""}) };
  const jp=/[぀-ヿ㐀-鿿々]/.test(q);
  if(jp){ const qh=kata2hira(q), ql=loose(qh);
    (I.forms.get(q)||[]).concat(I.forms.get(qh)||[]).forEach(e=>hit(e,100));
    safe(()=>lkDeinflect(q).slice(1).forEach(c=>{ (I.forms.get(c.w)||[]).concat(I.forms.get(kata2hira(c.w))||[]).forEach(e=>hit(e,92-4*((c.l||[]).length-1),"dạng gốc của "+q+(c.l&&c.l.length?" ("+c.l.join(" · ")+")":""))) }));
    I.forEach(e=>{ if(e.w.startsWith(q)||e.rh.startsWith(qh)) hit(e,70); else if(q.length>=2&&(e.w.includes(q)||e.rh.includes(qh))) hit(e,45); else if(ql.length>=2&&e.rl.startsWith(ql)) hit(e,40) }) }
  else { const qn=noDau(q), qa=qn.replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim(); const qk=/^[a-z' \-]+$/.test(qn)?romaKana(qn.replace(/\s+/g,"")):null; const qkl=qk?loose(qk):"";
    const re=qa?new RegExp("(^|[^a-z])"+qa.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z])"):null;
    if(qk&&qk.length>=3) safe(()=>lkDeinflect(qk).slice(1).forEach(c=>{ const k=kata2hira(c.w); const lab=" (romaji"+(c.l&&c.l.length?", "+c.l.join(" · "):"")+")"; (I.forms.get(k)||[]).forEach(e=>hit(e,90-4*((c.l||[]).length-1),"dạng gốc của "+qk+lab)); if(k.endsWith("する")) (I.forms.get(k.slice(0,-2))||[]).forEach(e=>hit(e,88,"dạng gốc của "+qk+lab)) }));
    I.forEach(e=>{ if(qk){ if(e.rh===qk) hit(e,96,"romaji"); else if(e.rl===qkl&&qkl.length>=2) hit(e,88,"romaji"); else if(qk.length>=2&&e.rh.startsWith(qk)) hit(e,62,"romaji") }
      if(qa&&e.vn){ const first=e.vn.split(/[,;(]/)[0].trim(); if(first===qa) hit(e,94); else if(re.test(e.vn)) hit(e,first.startsWith(qa)?72:60); else if(qa.length>=4&&e.vn.includes(qa)) hit(e,38) }
      if(qa&&e.hn){ if(e.hn===qa) hit(e,86,"Hán Việt"); else if(qa.length>=3&&re.test(e.hn)) hit(e,55,"Hán Việt") } }) }
  let list=[...sc.entries()].sort((a,b)=>b[1].s-a[1].s||a[0].w.length-b[0].w.length||a[0].i-b[0].i).slice(0,80).map(([e,o])=>Object.assign({},e,{why:o.why}));
  let near=[]; if(list.length<3&&q.length>=3){ const qn=jp?loose(kata2hira(q)):noDau(q); const pool=[];
    I.forEach(e=>{ const keys=jp?[e.rl]:[e.ro,e.vn.split(/[,;(]/)[0].trim()]; let best=9; keys.forEach(k=>{ if(k) best=Math.min(best,lev(qn,k)) }); if(best<=(qn.length>=6?2:1)) pool.push([best,e]) });
    near=pool.sort((a,b)=>a[0]-b[0]||(LVW[b[1].lv]||0)-(LVW[a[1].lv]||0)).slice(0,12).map(x=>x[1]).filter(e=>!list.some(l=>l.w===e.w)) }
  return {list,near} }
window.V20VOC.search=q=>ensure().then(()=>search(q));

/* ================= hộp tra cứu & học theo hình ================= */
const U={tab:"find",g:4,lv:0,seed:Math.random()}; const LAST={q:"",scroll:0};
function stLine(w){ const s=safe(()=>wsOf(w),null); return s?(s.b>=4?'<i class="m20-st ok">đã thuộc</i>':'<i class="m20-st lr">đang học</i>'):"" }
function rowHTML(e){ return `<button type="button" class="m20-r" data-m20="open" data-w="${H(e.w)}">${picHTML(e.w,"res")||'<span class="m20-e res dim">・</span>'}<span class="m20-rw"><b class="jp">${H(e.w)}</b>${e.r&&e.r!==e.w?` <small class="jp">${H(e.r)}</small>`:""}${e.hv?` <small class="m20-hv">${H(e.hv)}</small>`:""}${e.why?`<em>${H(e.why)}</em>`:""}</span><span class="m20-rv">${H(short(e.vi,60))}</span><span class="m20-lv">${e.lv?"N"+e.lv:"—"}${stLine(e.w)}</span></button>` }
function openSearch(q){ if(q==="#hinh"){ U.tab="pic"; q="" } else if(q) U.tab="find";
  const body=kxModal(`<div class="m20-srch"><div class="m20-tabs"><button type="button" data-m20="tab" data-t="find" aria-pressed="${U.tab==="find"}">🔎 Tra từ</button><button type="button" data-m20="tab" data-t="pic" aria-pressed="${U.tab==="pic"}">🖼️ Học theo hình</button></div><div id="m20body"></div></div>`,"m20-dlg");
  if(q) LAST.q=q; drawSearch(); ensure().then(()=>drawSearch()) }
window.V20VOC.open=openSearch;
function drawSearch(){ const b=$("#m20body"); if(!b) return; $$(".m20-tabs button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.t===U.tab)));
  if(U.tab==="find"){ if(!$("#m20q",b)){ b.innerHTML=`<div class="field"><input id="m20q" type="search" autocomplete="off" placeholder="Ví dụ: 食べた · taberu · an · thuc · 影響 · anh huong" value="${H(LAST.q)}"></div><p class="small muted m20-hint">Gõ chữ Hán, kana, romaji, tiếng Việt có hoặc không dấu, âm Hán Việt, hay cả từ đã chia như 食べた, 行かなかった.</p><div id="m20res" class="m20-res"></div>`;
      const inp=$("#m20q",b); let tm=null; inp.oninput=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ LAST.q=inp.value; paintRes() },160) }; setTimeout(()=>{ try{ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length) }catch(e){} },30) }
    paintRes(); return }
  if(!IDX){ b.innerHTML=`<p class="small muted">Đang nạp kho từ…</p>`; return } veHinh(b) }
/* ---------- v45: HỌC THEO HÌNH: nhìn cảnh → tự nói ra từ tiếng Nhật → lật → tự chấm, ghi vào lịch ôn ---------- */
const HH={src:"dang",lv:0,ds:null,i:0,mo:0,ok:0,sai:[],go:0};
const nhomE=(()=>{ let G=null; return e=>{ if(!G){ G=new Map(); const c=new Map(); P.w.forEach((em,w)=>{ const g=P.g.get(w); [...new Set(HINH45.tach(em))].forEach(x=>{ if(!c.has(x)) c.set(x,{}); const o=c.get(x); o[g]=(o[g]||0)+1 }) }); c.forEach((o,x)=>G.set(x,+Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0])) } for(const x of HINH45.tach(e).slice().reverse()) if(G.has(x)) return G.get(x); return 7 } })();
const coHinh=w=>{ const p=pic(w); return p&&(p.src!=="word"||p.lo==="ro") };
function dsHinh(){ picData(); const ws=safe(()=>S.ws,{})||{}; let L; const lv=w=>safe(()=>IDX.forms.get(w)[0].lv,0);
  if(HH.src==="dang"){ const T_=safe(()=>TODAY,0); L=Object.keys(ws).filter(coHinh).map(w=>({w,s:(ws[w].d<=T_&&ws[w].b<7?0:10)+ws[w].b+Math.random()*2})).sort((a,b)=>a.s-b.s).map(x=>x.w) }
  else { const g=+HH.src; L=[...HINH45.m.keys()].filter(w=>HINH45.loai(w)==="ro"&&nhomE(HINH45.e(w))===g).map(w=>[Math.random()+(ws[w]?0:.6),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]) }
  if(HH.lv) L=L.filter(w=>lv(w)===HH.lv); return L }
function moiHinh(){ const L=dsHinh(); HH.tong=L.length; HH.ds=L.slice(0,12); HH.i=0; HH.mo=0; HH.ok=0; HH.go=0; HH.sai=[] }
const tinTu=w=>{ const o=safe(()=>V37.info(w),null), e=safe(()=>IDX.forms.get(w)[0],null); return {b:o?o.b:w,r:(o&&o.r)||(e&&e.r)||"",vi:(o&&o.vi)||(e&&e.vi)||"",g:(o&&o.g)||short(e&&e.vi,40)} };
function veHinh(b){ if(!HH.ds) moiHinh(); const n=safe(()=>Object.keys(S.ws||{}).filter(coHinh).length,0); if(HH.src==="dang"&&n<4){ HH.src="3"; moiHinh() }
  const chip=`<div class="m20-chips h45-chips">${[["dang",`Đang học (${n})`]].concat(Object.entries(GRP).filter(([g])=>g!=="8")).map(([g,t])=>`<button type="button" data-m20="hsrc" data-g="${g}" aria-pressed="${HH.src===g}">${t}</button>`).join("")}</div>${HH.src==="dang"?"":`<div class="m20-chips h45-chips">${[0,5,4,3].map(l=>`<button type="button" data-m20="hlv" data-lv="${l}" aria-pressed="${l===HH.lv}">${l?"N"+l:"Mọi cấp"}</button>`).join("")}</div>`}`;
  const w=HH.ds[HH.i];
  if(!HH.ds.length){ b.innerHTML=chip+`<p class="small muted">Mục này chưa có từ nào có hình rõ nghĩa.</p>`; return }
  if(!w){ b.innerHTML=chip+`<div class="h45-xong"><b>${HH.ok}/${HH.ds.length} từ tự nói ra được</b><p class="small muted">Từ đang học thì kết quả đã ghi vào lịch ôn.</p>${HH.sai.length?`<div class="h45-sai">${HH.sai.map(x=>{ const t=tinTu(x); return `<button type="button" data-m20="open" data-w="${H(x)}"><span class="h45-c nho">${HINH45.tu(x)}</span><b class="jp">${H(t.b)}</b><small class="jp">${H(t.r!==t.b?t.r:"")}</small><span>${H(t.g)}</span></button>` }).join("")}</div>${HH.sai.some(x=>!safe(()=>wsOf(x),null))?`<button type="button" class="btn small" data-m20="hthem">Thêm các từ chưa nhớ vào lịch ôn</button>`:""}`:""}<button type="button" class="btn primary" data-m20="hmoi">${HH.sai.length?"Làm lại lượt mới":"Lượt nữa"}</button></div>`; return }
  const t=tinTu(w), hc=safe(()=>V37.hc(w),null), z=hc?null:safe(()=>V37._f.exBest(w),null), kana=[...t.r];
  b.innerHTML=chip+`<div class="h45-tien"><i style="width:${HH.i/HH.ds.length*100}%"></i></div><div class="h45-the${HH.mo?" mo":""}"><div class="h45-c">${HINH45.tu(w)}</div>
    ${HH.mo?`<div class="h45-d"><div class="h45-tu"><b class="jp">${H(t.b)}</b>${t.r&&t.r!==t.b?`<span class="jp">${H(t.r)}</span>`:""}<button type="button" class="n7-s" data-m20="hnghe" data-w="${H(w)}" aria-label="Nghe">🔊</button></div><div class="h45-ng">${H(t.vi)}</div>${hc?`<div class="h45-sc">${H(hc.sc)}</div><div class="h45-cau jp">${V37._f.senH(hc.jp)}</div><div class="h45-sc">${H(hc.vi)}</div>`:z?`<div class="h45-cau jp">${V37._f.senW(z[0],w)}</div><div class="h45-sc">${H(z[1])}</div>`:""}</div><div class="h45-nut"><button type="button" class="btn" data-m20="hno">Chưa nhớ ra</button><button type="button" class="btn primary" data-m20="hok">Nói đúng rồi</button></div>`
    :`<p class="h45-hoi">Nói to từ tiếng Nhật của cảnh này</p>${HH.go?`<div class="h45-go"><span>${H(t.g)}</span>${HH.go>1?`<b class="jp">${kana.map((c,i)=>i<Math.ceil(kana.length/3)?H(c):"＿").join("")}</b>`:""}</div>`:""}<div class="h45-nut"><button type="button" class="btn" data-m20="hgo" ${HH.go>1?"disabled":""}>${HH.go?"Gợi ý âm đầu":"Gợi ý nghĩa"}</button><button type="button" class="btn primary" data-m20="hlat">Lật xem</button></div>`}</div><p class="small muted">Thẻ ${HH.i+1}/${HH.ds.length} · mục này có ${HH.tong} từ có hình rõ nghĩa.</p>` }
function hinhBam(a,b){ if(a==="hsrc"){ HH.src=b.dataset.g; moiHinh() } else if(a==="hlv"){ HH.lv=+b.dataset.lv; moiHinh() } else if(a==="hmoi") moiHinh(); else if(a==="hgo") HH.go++; else if(a==="hlat"){ HH.mo=1; safe(()=>V18.say(tinTu(HH.ds[HH.i]).r||HH.ds[HH.i])) } else if(a==="hnghe"){ safe(()=>V18.say(tinTu(b.dataset.w).r||b.dataset.w)); return } else if(a==="hthem"){ const n=safe(()=>V18.addToReview(HH.sai.filter(x=>!wsOf(x))),0); safe(()=>toast(`Đã thêm ${n||0} từ vào lịch ôn`)) } else if(a==="hok"||a==="hno"){ const w=HH.ds[HH.i], ok=a==="hok"; if(ok) HH.ok++; else HH.sai.push(w); safe(()=>V18.gradeQ({key:w},ok&&HH.go<2)); HH.i++; HH.mo=0; HH.go=0 } drawSearch() }
function paintRes(){ const box=$("#m20res"); if(!box) return; const q=LAST.q.trim();
  if(!IDX){ box.innerHTML=`<p class="small muted">Đang nạp kho từ N5 → N1…</p>`; return }
  if(!q){ box.innerHTML=`<p class="small muted">Kho tra cứu: ${IDX.length.toLocaleString("vi-VN")} từ từ N5 đến N1.</p>`; return }
  const r=search(q); box.innerHTML=r.list.length?r.list.map(rowHTML).join(""):`<p class="small">Không thấy “${H(q)}”.</p>`;
  if(r.near&&r.near.length) box.insertAdjacentHTML("beforeend",`<p class="small muted" style="margin:10px 0 4px">${r.list.length?"Có thể bạn tìm:":"Có phải bạn tìm:"}</p>${r.near.map(rowHTML).join("")}`);
  if(LAST.scroll){ box.scrollTop=LAST.scroll; LAST.scroll=0 } }
/* phím “/” mở hộp tra cứu ở bất cứ đâu */
document.addEventListener("keydown",e=>{ if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey) return; const t=e.target; if(t&&(/input|textarea|select/i.test(t.tagName)||t.isContentEditable)) return; if($("#v18")&&!$("#v18").hidden) return; e.preventDefault(); openSearch("") });
})();
