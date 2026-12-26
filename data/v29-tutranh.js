/* Sổ luyện N3 — v29: 🖼 HỌC TỪ BẰNG TRANH (dùng tranh chữ KJTRANH để học TỪ GHÉP, không chỉ chữ lẻ)
   - Mỗi từ hiện dải tranh của từng chữ Hán trong từ: 花火 = [tranh 花 bông hoa] + [tranh 火 đống lửa] → pháo hoa,
     kèm câu chuyện nối các tranh, cách đọc, nút nghe, thêm vào lịch ôn.
   - 7 bài từ ghép theo chủ đề (~100 từ N5–N3), bộ sưu tập 80 tranh chữ, xem viết nét trên tranh,
     kiểm tra: nhìn tranh đoán nghĩa / đoán cách đọc / nhìn tranh (ẩn nét) đoán chữ.
   - Tự chèn dải tranh vào thẻ nhớ từ vựng (.m17-memo) và khối tranh + từ ghép vào thẻ chữ Hán (.kxcard).
   Mở: nút 🖼 ở thanh từ vựng, ô "Học từ bằng tranh" ở trang Hôm nay, hoặc window.TUTRANH.open(). Dữ liệu tự soạn cho sổ. */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=(f,d)=>{ try{ return f() }catch(e){ return d } };
const KT=()=>window.KJTRANH||null;
const isK=c=>/[\u3400-\u9fff\uf900-\ufaff]/.test(c);
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const M=()=>{ const m=safe(()=>window.V18&&V18.M(),null); if(!m) return MEM; if(!m.kjt||typeof m.kjt!=="object") m.kjt={seen:[],best:{}}; if(!Array.isArray(m.kjt.seen)) m.kjt.seen=[]; if(!m.kjt.best) m.kjt.best={}; return m.kjt };
const MEM={seen:[],best:{}};
const dirty=()=>safe(()=>V18.dirty&&V18.dirty());
const say=(w,r)=>safe(()=>{ if(typeof kxSay==="function") kxSay(w,r); else if(typeof lkSay==="function") lkSay(r||w); else { const u=new SpeechSynthesisUtterance(r||w); u.lang="ja-JP"; speechSynthesis.cancel(); speechSynthesis.speak(u) } });
const hvOf=c=>safe(()=>typeof kxHvOf==="function"?kxHvOf(c):"","")||safe(()=>KT().hv(c),"")||"";
const viOf=c=>{ const k=KT(); const g=k&&k.gl(c); if(g) return g; const v=safe(()=>typeof kxViOf==="function"?kxViOf(c):"",""); return safe(()=>typeof kxShort==="function"?kxShort(v,14):String(v||"").split(/[;,]/)[0],"") };

/* ================= BÀI HỌC & TỪ GHÉP ================= */
const LS=[["tn","🌿","Thiên nhiên & thời tiết"],["dv","🐟","Con vật"],["tg","📅","Ngày & thời gian"],["ng","👨‍👩‍👧","Con người & gia đình"],["ct","✋","Cơ thể & hành động"],["nc","🏠","Nơi chốn & đồ vật"],["vt","↕️","Vị trí, số lượng, tính chất"]];
/* [từ, cách đọc, nghĩa, bài, câu chuyện nối tranh] */
const WD=[
["天気","てんき","thời tiết","tn","Hơi thở (気) của bầu trời (天) → thời tiết. いい天気ですね = trời đẹp nhỉ."],
["空気","くうき","không khí","tn","Hơi (気) lơ lửng khắp khoảng trời trống (空) → không khí."],
["大雨","おおあめ","mưa to","tn","Mưa (雨) thật to (大)."],
["大雪","おおゆき","tuyết rơi dày","tn","Tuyết (雪) rơi thật lớn (大)."],
["雨天","うてん","trời mưa","tn","Bầu trời (天) đang mưa (雨). 雨天中止 = trời mưa thì huỷ."],
["火山","かざん","núi lửa","tn","Ngọn núi (山) phun ra lửa (火)."],
["花火","はなび","pháo hoa","tn","Bông hoa (花) làm bằng lửa (火), nở bung trên trời đêm hè."],
["火花","ひばな","tia lửa","tn","Lửa (火) toé ra như hoa (花) → tia lửa. Đảo hai chữ của 花火 mà nghĩa khác hẳn!"],
["雪山","ゆきやま","núi tuyết","tn","Ngọn núi (山) phủ đầy tuyết (雪)."],
["森林","しんりん","rừng rậm","tn","Ba cây (森) cộng hai cây (林) → rừng cây bạt ngàn."],
["竹林","ちくりん","rừng tre","tn","Khu rừng (林) toàn là tre (竹)."],
["水田","すいでん","ruộng nước","tn","Thửa ruộng (田) ngập nước (水) để cấy lúa."],
["日光","にっこう","ánh nắng","tn","Ánh sáng (光) của mặt trời (日). Cũng là tên vùng Nikko nổi tiếng."],
["月光","げっこう","ánh trăng","tn","Ánh sáng (光) của mặt trăng (月)."],
["雨雲","あまぐも","mây mưa","tn","Đám mây (雲) chứa đầy mưa (雨). 雨 đứng đầu từ đọc là あま."],
["夕日","ゆうひ","mặt trời lặn","tn","Mặt trời (日) lúc chiều tối (夕) đỏ rực."],
["小石","こいし","hòn sỏi","tn","Hòn đá (石) nhỏ (小) → sỏi."],
["金魚","きんぎょ","cá vàng","dv","Con cá (魚) màu vàng kim (金)."],
["人魚","にんぎょ","nàng tiên cá","dv","Nửa người (人) nửa cá (魚) → nàng tiên cá."],
["白鳥","はくちょう","thiên nga","dv","Con chim (鳥) màu trắng (白) → thiên nga."],
["小鳥","ことり","chim nhỏ","dv","Con chim (鳥) nhỏ (小)."],
["子犬","こいぬ","chó con","dv","Con (子) của chó (犬) → cún con."],
["子牛","こうし","con bê","dv","Con (子) của bò (牛) → con bê."],
["牛肉","ぎゅうにく","thịt bò","dv","Thịt (肉) của con bò (牛)."],
["木馬","もくば","ngựa gỗ","dv","Con ngựa (馬) làm bằng gỗ (木)."],
["竹馬","たけうま","cà kheo","dv","‘Con ngựa’ (馬) bằng tre (竹) — đồ chơi đi cà kheo."],
["馬車","ばしゃ","xe ngựa","dv","Chiếc xe (車) do ngựa (馬) kéo."],
["貝がら","かいがら","vỏ sò","dv","Phần vỏ (がら) của con sò (貝)."],
["日本","にほん","Nhật Bản","tg","Gốc (本) của mặt trời (日) — nơi mặt trời mọc."],
["月日","つきひ","tháng ngày, thời gian","tg","Mặt trăng (月) và mặt trời (日) thay nhau mọc → năm tháng trôi qua."],
["休日","きゅうじつ","ngày nghỉ","tg","Ngày (日) để nghỉ ngơi (休)."],
["土日","どにち","thứ Bảy và Chủ nhật","tg","土 (thứ Bảy) + 日 (Chủ nhật) → cuối tuần."],
["明日","あした","ngày mai","tg","Ngày (日) sáng (明) hôm sau → ngày mai (còn đọc là あす)."],
["毎日","まいにち","hằng ngày","tg","Mỗi (毎) ngày (日)."],
["先月","せんげつ","tháng trước","tg","Tháng (月) đi trước (先)."],
["先日","せんじつ","hôm trước","tg","Một ngày (日) trước (先) đây."],
["三日月","みかづき","trăng lưỡi liềm","tg","Mặt trăng (月) của ngày (日) mùng ba (三) → trăng lưỡi liềm."],
["夕方","ゆうがた","chiều tối","tg","Phía (方) buổi chiều tối (夕)."],
["月曜日","げつようび","thứ Hai","tg","Ngày (曜日) của Mặt trăng (月)."],
["火曜日","かようび","thứ Ba","tg","Ngày của Lửa (火) — sao Hoả."],
["水曜日","すいようび","thứ Tư","tg","Ngày của Nước (水) — sao Thuỷ."],
["木曜日","もくようび","thứ Năm","tg","Ngày của Cây (木) — sao Mộc."],
["金曜日","きんようび","thứ Sáu","tg","Ngày của Vàng (金) — sao Kim."],
["土曜日","どようび","thứ Bảy","tg","Ngày của Đất (土) — sao Thổ."],
["日曜日","にちようび","Chủ nhật","tg","Ngày của Mặt trời (日)."],
["大人","おとな","người lớn","ng","Người (人) đã lớn (大)."],
["人口","じんこう","dân số","ng","Đếm người (人) bằng số miệng (口) cần ăn → dân số."],
["人気","にんき","được yêu thích","ng","Khí thế (気) của mọi người (人) đổ dồn vào → được ưa chuộng."],
["男女","だんじょ","nam nữ","ng","Đàn ông (男) và phụ nữ (女)."],
["男子","だんし","con trai, nam sinh","ng","Đứa trẻ (子) là con trai (男)."],
["女子","じょし","con gái, nữ sinh","ng","Đứa trẻ (子) là con gái (女)."],
["男の子","おとこのこ","bé trai","ng","Đứa trẻ (子) của (の) phái nam (男)."],
["女の子","おんなのこ","bé gái","ng","Đứa trẻ (子) của (の) phái nữ (女)."],
["父母","ふぼ","cha mẹ","ng","Bố (父) và mẹ (母). Nói hằng ngày thường dùng 両親 りょうしん."],
["兄弟","きょうだい","anh em","ng","Anh trai (兄) và em trai (弟); cũng dùng chung cho anh chị em."],
["姉妹","しまい","chị em gái","ng","Chị gái (姉) và em gái (妹)."],
["友人","ゆうじん","bạn bè","ng","Người (人) là bạn (友). Trang trọng hơn 友だち."],
["大好き","だいすき","rất thích","ng","Thích (好) thật nhiều (大)! 大好きです = mình rất thích."],
["王子","おうじ","hoàng tử","ng","Con trai (子) của vua (王)."],
["女王","じょおう","nữ hoàng","ng","Vị vua (王) là phụ nữ (女)."],
["先生","せんせい","thầy cô giáo","ng","Người sinh ra (生) trước (先), biết trước nên dạy mình."],
["学生","がくせい","học sinh, sinh viên","ng","Người sống (生) để học (学)."],
["大学","だいがく","đại học","ng","Trường học (学) lớn (大)."],
["小学生","しょうがくせい","học sinh tiểu học","ng","Học sinh (学生) của trường nhỏ (小) → tiểu học."],
["名人","めいじん","bậc thầy, cao thủ","ng","Người (人) nổi danh (名) vì giỏi một nghề."],
["少女","しょうじょ","cô bé, thiếu nữ","ng","Cô gái (女) còn ít (少) tuổi."],
["少年","しょうねん","cậu bé, thiếu niên","ng","Còn ít (少) năm (年) tuổi → cậu bé."],
["手足","てあし","tay chân","ct","Bàn tay (手) và bàn chân (足)."],
["上手","じょうず","giỏi","ct","Tay (手) nghề ở bậc trên (上) → giỏi. 日本語が上手ですね!"],
["下手","へた","kém, vụng","ct","Tay (手) nghề ở bậc dưới (下) → vụng về."],
["入口","いりぐち","lối vào","ct","Cái cửa (口) để đi vào (入)."],
["出口","でぐち","lối ra","ct","Cái cửa (口) để đi ra (出)."],
["花見","はなみ","ngắm hoa anh đào","ct","Ngắm nhìn (見) hoa (花) anh đào nở mùa xuân."],
["安心","あんしん","yên tâm","ct","Trái tim (心) được bình an (安)."],
["中心","ちゅうしん","trung tâm","ct","Trái tim (心) nằm chính giữa (中) → trung tâm."],
["目上","めうえ","người bề trên","ct","Người ở phía trên (上) tầm mắt (目) mình → cấp trên, người lớn tuổi."],
["名言","めいげん","danh ngôn","ct","Câu nói (言) nổi danh (名)."],
["一言","ひとこと","một lời","ct","Một (一) lời nói (言). 一言で言うと = nói tóm lại."],
["夕食","ゆうしょく","bữa tối","ct","Bữa ăn (食) lúc chiều tối (夕)."],
["新聞","しんぶん","báo","ct","Những tin mới (新) nghe (聞) được → tờ báo."],
["見本","みほん","hàng mẫu","ct","Thứ để nhìn (見) làm gốc (本) → vật mẫu."],
["人力車","じんりきしゃ","xe kéo","ct","Chiếc xe (車) chạy bằng sức (力) người (人)."],
["電車","でんしゃ","tàu điện","nc","Chiếc xe (車) chạy bằng điện (電)."],
["電気","でんき","điện, đèn","nc","Khí (気) của tia chớp (電) → điện. 電気をつける = bật đèn."],
["本店","ほんてん","cửa hàng chính","nc","Cửa hàng (店) gốc (本)."],
["店員","てんいん","nhân viên cửa hàng","nc","Thành viên (員) của cửa hàng (店)."],
["入門","にゅうもん","nhập môn","nc","Bước vào (入) cổng (門) → bắt đầu học một môn."],
["入学","にゅうがく","nhập học","nc","Bước vào (入) trường học (学)."],
["学校","がっこう","trường học","nc","Ngôi trường (校) để học (学)."],
["お金","おかね","tiền","nc","金 là vàng; thêm お cho lịch sự → tiền."],
["日本円","にほんえん","yên Nhật","nc","Đồng tiền tròn (円) của Nhật Bản (日本)."],
["米国","べいこく","nước Mỹ","nc","Người Nhật viết America là 亜米利加, nên 米 = Mỹ, 米国 = nước Mỹ."],
["竹の子","たけのこ","măng tre","nc","Đứa con (子) của (の) cây tre (竹) → măng."],
["毛糸","けいと","len","nc","Sợi chỉ (糸) làm từ lông (毛) → len."],
["東口","ひがしぐち","cửa phía Đông","nc","Cửa (口) phía đông (東) của nhà ga."],
["上下","じょうげ","trên dưới","vt","Phía trên (上) và phía dưới (下)."],
["大小","だいしょう","lớn nhỏ","vt","To (大) và nhỏ (小)."],
["多少","たしょう","ít nhiều","vt","Nhiều (多) và ít (少) → phần nào, hơi hơi."],
["水中","すいちゅう","dưới nước","vt","Ở giữa (中) làn nước (水)."],
["山中","さんちゅう","trong núi","vt","Ở giữa (中) núi (山)."],
["大きい","おおきい","to","vt","大 to lớn + きい → tính từ ‘to’."],
["小さい","ちいさい","nhỏ","vt","小 nhỏ + さい → tính từ ‘nhỏ’."],
["多い","おおい","nhiều","vt","多 nhiều + い → tính từ ‘nhiều’."],
["少ない","すくない","ít","vt","少 ít + ない → tính từ ‘ít’ (không phải phủ định!)."],
["明るい","あかるい","sáng sủa","vt","明 sáng + るい → tính từ ‘sáng sủa’."],
["白い","しろい","trắng","vt","白 trắng + い → tính từ ‘trắng’."]
];
const BYW=new Map(WD.map(x=>[x[0],x]));

/* ================= TRANH KỂ CHUYỆN (kiểu mới v31): ô TRANH to + ô CHỮ tô màu theo bộ phận ================= */
const isV3=c=>{ const k=KT(); return !!(k&&k.isV3&&k.isV3(c)) };
const isA3=c=>{ const k=KT(); return !!(k&&k.isAuto3&&safe(()=>k.isAuto3(c),false)) };
function duo(c,o){ o=o||{}; const k=KT(); return `<div class="kjt-duo"><figure><button type="button" class="kjt-zb" data-kjt="zoom" title="Bấm để phóng to / thu nhỏ">${k.svg(c,{view:"pic"})}</button><figcaption>${o.cap1||"① Tranh kể chuyện"}</figcaption></figure><i class="kjt-arrow" aria-hidden="true">→</i><figure><div class="${o.cls||"kjt-kpic"}">${k.svg(c,{view:"kan"})}</div><figcaption>② Chữ — mỗi màu là một bộ phận</figcaption></figure></div>` }
function eqRow(c){ const k=KT(); const L=safe(()=>k.legend(c),[]); if(!L.length) return "";
  return `<div class="kjt-eq">${L.map(l=>`<span class="kjt-lgi" style="--c:${l.c}">${l.e?`<span class="kjt-eqe">${l.e}</span> `:""}${l.k?`<b class="jp">${esc(l.k)}</b> `:""}${esc(l.n)}</span>`).join("<i>+</i>")}<i>→</i><span class="kjt-eqr"><b class="jp">${esc(c)}</b> ${esc(hvOf(c))} · ${esc(viOf(c))}</span></div>` }

/* ================= DẢI TRANH CỦA MỘT TỪ ================= */
function tile(c,o){ o=o||{}; const k=KT(); const hv=hvOf(c), vi=viOf(c);
  const cap=o.bare?"":`<b>${esc(hv)}</b><small>${esc(vi)}</small>`;
  if(k&&k.has(c)) return `<button type="button" class="kjt-t" data-kjt="det" data-k="${esc(c)}" title="${esc(c+" "+hv+" · "+vi)}">${k.svg(c)}${cap}</button>`;
  if(k&&autoOK()&&k.canAuto(c)) return `<button type="button" class="kjt-t kjt-auto" data-kjt="det" data-k="${esc(c)}" title="${esc(c+" "+hv+" · "+vi)}">${k.autoSvg(c)}${cap}</button>`;
  if(isK(c)) return `<button type="button" class="kjt-t kjt-plain" data-kjt="kx" data-k="${esc(c)}" title="${esc(c+" "+hv)}"><span class="kjt-pc jp">${esc(c)}</span>${cap}</button>`;
  return `<span class="kjt-kana jp">${esc(c)}</span>` }
function strip(w,o){ o=o||{}; const cs=[...String(w)]; let h="";
  cs.forEach((c,i)=>{ if(i&&isK(c)&&isK(cs[i-1])) h+=`<i class="kjt-plus">+</i>`; h+=tile(c,o) });
  return `<div class="kjt-strip${o.sm?" kjt-sm":""}${o.lg?" kjt-lg2":""}">${h}${o.after||""}</div>` }
/* ô kết quả của từ: hình của cả từ (nếu sổ có) + nghĩa ngắn — để nhìn một dòng là thấy "tranh + tranh = nghĩa" */
function resTile(w,vi){ const p=safe(()=>window.V20VOC&&V20VOC.pic(w),null); const own=p&&(p.src==="word"||p.src==="mine"||p.src==="img");
  const sh=String(vi||"").split(/[(（]/)[0].replace(/[.。]\s*$/,"").trim(); if(!sh&&!own) return "";
  const pic=!own?"":p.img?`<img src="${esc(p.img)}" alt="">`:p.e?`<span class="kjt-rese" aria-hidden="true">${esc(p.e)}</span>`:"";
  return `<i class="kjt-plus kjt-eqs">=</i><span class="kjt-res${pic?"":" kjt-res-t"}">${pic}<b>${esc(sh.length>34?sh.slice(0,32)+"…":sh)}</b></span>` }
const hasPic=w=>[...String(w)].some(isK);
const autoOK=()=>safe(()=>!!(window.KXS&&typeof KX!=="undefined"&&KX&&KX.ready),false);
const ready=()=>safe(()=>KT().ready(),Promise.resolve(false));
const needAuto=w=>{ const k=KT(); return [...String(w)].some(c=>isK(c)&&!(k&&k.has(c))) };
function autoStory(w,vi){ const ks=[...String(w)].filter(isK); if(!ks.length) return ""; return ks.map(c=>`${c} ${hvOf(c)} (${viOf(c)})`).join(" + ")+(vi?` → ${vi}`:"") }
function wcard(x,o){ o=o||{}; return `<div class="kjt-w"><div class="kjt-wh"><span class="kjt-ww jp">${esc(x[0])}</span><span class="jp kjt-wr">${esc(x[1])}</span><b>${esc(x[2])}</b><button type="button" class="kjt-say" data-kjt="say" data-w="${esc(x[0])}" data-r="${esc(x[1])}" aria-label="Nghe">🔊</button></div>${strip(x[0],{sm:o.sm})}<p class="kjt-st">💡 ${esc(x[4]||autoStory(x[0],x[2]))}</p></div>` }
/* từ có chữ ch: từ soạn sẵn trước, rồi lấy thêm từ thẻ chữ Hán */
function wordsOf(ch,max){ const out=WD.filter(x=>x[0].includes(ch)); const seen=new Set(out.map(x=>x[0]));
  const ev=safe(()=>KX.ready&&KX.BY[ch]?KX.BY[ch].v:[],[])||[];
  ev.forEach(v=>{ if(out.length>=(max||99)) return; const w=v[0]; if(!w||w.length<2||seen.has(w)) return; seen.add(w); out.push([w,v[1],v[2],"",""]) });
  return out.slice(0,max||99) }

/* ================= CỬA SỔ "HỌC TỪ BẰNG TRANH" ================= */
const ST={tab:"bai",les:"tn",det:null,mode:0,qz:null,qs:"all",body:null};
const MODES=["Tranh + nét chữ","Chỉ nét chữ","Chỉ tranh (đoán chữ)"];
function tabsHTML(){ return `<div class="kjt-tabs">${[["bai","📚 Bài từ ghép"],["tranh","🎨 Bộ tranh chữ"],["kt","📝 Kiểm tra"]].map(([k,t])=>`<button type="button" class="kjt-tab${ST.tab===k?" on":""}" data-kjt="tab" data-t="${k}">${t}</button>`).join("")}</div>` }
function baiHTML(){ const ws=WD.filter(x=>x[3]===ST.les); const m=M();
  return `<div class="kjt-chips">${LS.map(l=>`<button type="button" class="kjt-chip${ST.les===l[0]?" on":""}" data-kjt="les" data-l="${l[0]}">${l[1]} ${esc(l[2])}${m.best[l[0]]!=null?` <i>${m.best[l[0]]}/8</i>`:""}</button>`).join("")}</div>
  <div class="kjt-find"><input type="text" class="jp" placeholder="Gõ từ bất kỳ (vd 制限, 帰宅) để xem bằng tranh" aria-label="Từ cần xem bằng tranh"><button type="button" class="btn small primary" data-kjt="find">🖼 Xem</button></div>
  <p class="kjt-hint">Mỗi chữ Hán trong từ là một bức tranh — ghép các tranh lại là ra nghĩa của từ. Bấm vào tranh để xem to và xem viết từng nét. Từ nào trong sổ cũng có nút <b>🖼 Học bằng tranh</b> cạnh nút Thẻ nhớ.</p>
  <div class="kjt-ws">${ws.map(x=>wcard(x)).join("")}</div>
  <div class="kjt-acts"><button type="button" class="btn small" data-kjt="rev" data-l="${ST.les}">➕ Thêm ${ws.length} từ vào lịch ôn</button><button type="button" class="btn primary small" data-kjt="quiz" data-l="${ST.les}">📝 Kiểm tra bài này (8 câu)</button></div>` }
function galHTML(){ const k=KT(); if(!k) return `<p class="muted">Chưa tải được bộ tranh.</p>`; const m=M();
  return `<p class="kjt-hint">${k.list().length} chữ đã có tranh · bạn đã xem ${m.seen.filter(c=>k.has(c)).length}. Bấm một tranh để xem to, xem viết nét trên tranh và các từ ghép.</p>`+
    Object.keys(k.GR).map(g=>{ const cs=k.list().filter(c=>k.T[c].g===g); if(!cs.length) return ""; return `<h4 class="kjt-gh">${k.GR[g][2]} ${esc(k.GR[g][0])}</h4><div class="kjt-grid">${cs.map(c=>`<button type="button" class="kjt-g${m.seen.includes(c)?" seen":""}" data-kjt="det" data-k="${esc(c)}">${k.svg(c)}<span><b class="jp">${esc(c)}</b> <small>${esc(hvOf(c))}</small></span><small class="kjt-gv">${esc(viOf(c))}</small></button>`).join("")}</div>` }).join("") }
function detHTML(c){ const k=KT(); const d=k&&k.info(c); if(!d) return k&&k.canAuto(c)?`<div class="kjt-nav"><button type="button" class="btn ghost small" data-kjt="back">← Bộ tranh</button></div>${kpanel(c,1)}${(()=>{ const ws=wordsOf(c,8); return ws.length?`<h4 class="kjt-gh">Từ ghép có chữ <span class="jp">${esc(c)}</span></h4><div class="kjt-ws">${ws.map(x=>wcard(x,{sm:1})).join("")}</div>`:"" })()}`:galHTML(); const e=safe(()=>KX.ready?KX.BY[c]:null,null); const L=k.list(); const i=L.indexOf(c);
  const o=ST.mode===1?{noArt:1}:ST.mode===2?{noInk:1}:{};
  const ws=wordsOf(c,8);
  return `<div class="kjt-nav"><button type="button" class="btn ghost small" data-kjt="back">← Bộ tranh</button><span style="flex:1"></span>${i>0?`<button type="button" class="btn ghost small" data-kjt="det" data-k="${esc(L[i-1])}">← ${esc(L[i-1])}</button>`:""}${i<L.length-1?`<button type="button" class="btn ghost small" data-kjt="det" data-k="${esc(L[i+1])}">${esc(L[i+1])} →</button>`:""}</div>
  <div class="kjt-det${isV3(c)?" kjt-det3":""}">${isV3(c)?(ST.mode===0?duo(c,{cls:"kjt-big"})+eqRow(c):`<div class="kjt-big kjt-big1">${k.svg(c,{view:ST.mode===1?"ink":"pic"})}</div>`):`<div class="kjt-big">${k.svg(c,o)}</div>`}<div class="kjt-info">
    <div class="kjt-chrow">${ST.mode===2?`<span class="kjt-ch jp kjt-hide">?</span>`:`<span class="kjt-ch jp">${esc(c)}</span>`}<div><div class="kjt-hv">${ST.mode===2?"…":esc(hvOf(c))}</div><div>${ST.mode===2?"Nhìn tranh, đoán xem là chữ gì?":esc(viOf(c))}</div>${e&&ST.mode!==2?`<div class="small muted">On: <span class="jp">${esc((e.on||[]).join("、")||"—")}</span> · Kun: <span class="jp">${esc((e.kun||[]).join("、")||"—")}</span></div>`:""}</div></div>
    <p class="kjt-title">🖼 ${esc(d.t)}</p>${ST.mode===2?"":`<p class="kjt-story">${esc(d.s)}</p>`}
    <div class="kjt-acts"><button type="button" class="btn small primary" data-kjt="write">✍ Xem viết nét trên tranh</button><button type="button" class="btn small" data-kjt="mode">👁 ${esc(MODES[(ST.mode+1)%3])}</button><button type="button" class="btn ghost small" data-kjt="kx" data-k="${esc(c)}">📖 Thẻ chữ Hán</button></div>
  </div></div>
  ${ws.length?`<h4 class="kjt-gh">Từ ghép có chữ <span class="jp">${esc(c)}</span></h4><div class="kjt-ws">${ws.map(x=>wcard(x,{sm:1})).join("")}</div>`:""}` }
/* ---------- kiểm tra ---------- */
function ktHTML(){ const z=ST.qz; const m=M();
  if(!z) return `<p class="kjt-hint">Chọn phạm vi rồi bắt đầu: 8 câu trộn 3 kiểu — nhìn tranh đoán nghĩa từ, đoán cách đọc, và nhìn tranh (đã ẩn nét) đoán chữ.</p>
    <div class="kjt-chips"><button type="button" class="kjt-chip${ST.qs==="all"?" on":""}" data-kjt="qs" data-l="all">🌈 Tất cả${m.best.all!=null?` <i>${m.best.all}/8</i>`:""}</button>${LS.map(l=>`<button type="button" class="kjt-chip${ST.qs===l[0]?" on":""}" data-kjt="qs" data-l="${l[0]}">${l[1]} ${esc(l[2])}${m.best[l[0]]!=null?` <i>${m.best[l[0]]}/8</i>`:""}</button>`).join("")}</div>
    <div class="kjt-acts"><button type="button" class="btn primary" data-kjt="quiz" data-l="${ST.qs}">Bắt đầu 8 câu</button></div>`;
  if(z.i>=z.qs.length){ const miss=z.miss.filter((w,i,a)=>a.indexOf(w)===i);
    return `<div class="kjt-res"><div class="kjt-score">${z.ok}/${z.qs.length}</div><p>${z.ok===z.qs.length?"Tuyệt vời, nhớ tranh hết rồi! 🎉":z.ok>=6?"Giỏi lắm! Xem lại vài từ sai bên dưới nhé.":"Ôn lại tranh và câu chuyện rồi thử lần nữa nha."}</p>
      ${miss.length?`<h4 class="kjt-gh">Từ / chữ cần xem lại</h4><div class="kjt-ws">${miss.map(w=>BYW.get(w)).filter(Boolean).map(x=>wcard(x,{sm:1})).join("")}</div>`:""}
      <div class="kjt-acts">${miss.filter(w=>BYW.has(w)).length?`<button type="button" class="btn small" data-kjt="revw" data-ws="${esc(miss.filter(w=>BYW.has(w)).join(","))}">➕ Thêm từ sai vào lịch ôn</button>`:""}<button type="button" class="btn primary small" data-kjt="quiz" data-l="${z.scope}">Làm lại</button><button type="button" class="btn ghost small" data-kjt="qx">Chọn phạm vi khác</button></div></div>` }
  const q=z.qs[z.i]; const k=KT(); let top="";
  if(q.t==="k") top=`<div class="kjt-qbig">${k.svg(q.c,{noInk:z.pick==null})}</div><p class="kjt-qq">Bức tranh này là chữ Hán nào?</p>`;
  else top=`${strip(q.x[0],{bare:z.pick==null})}<div class="kjt-qw jp">${esc(q.x[0])}</div><p class="kjt-qq">${q.t==="m"?"Ghép các tranh lại — từ này nghĩa là gì?":"Từ này đọc thế nào?"}</p>`;
  const lab=o=>q.t==="k"?`<span class="jp kjt-qk">${esc(o)}</span>`:q.t==="r"?`<span class="jp">${esc(o)}</span>`:esc(o);
  return `<div class="kjt-q"><div class="kjt-qn">Câu ${z.i+1}/${z.qs.length} · đúng ${z.ok}</div>${top}
    <div class="kjt-qo${q.t==="k"?" kjt-qok":""}">${q.o.map((o,j)=>`<button type="button" class="${z.pick==null?"":o===q.a?"ok":j===z.pick?"bad":""}" data-kjt="qa" data-j="${j}" ${z.pick==null?"":"disabled"}>${lab(o)}</button>`).join("")}</div>
    ${z.pick!=null?`<p class="${q.o[z.pick]===q.a?"kjt-okt":"kjt-bdt"}">${q.o[z.pick]===q.a?"Đúng rồi!":"Chưa đúng — đáp án: "+esc(q.a)}</p>${q.t==="k"?`<p class="kjt-st">💡 ${esc(k.info(q.c).s)}</p>`:`<p class="kjt-st"><span class="jp">${esc(q.x[0])}</span> <span class="jp">${esc(q.x[1])}</span> — <b>${esc(q.x[2])}</b>. ${esc(q.x[4])}</p>`}<button type="button" class="btn primary small" data-kjt="qn">${z.i+1<z.qs.length?"Câu tiếp":"Xem kết quả"}</button>`:""}</div>` }
function quizStart(scope){ const k=KT(); const pool=scope==="all"?WD:WD.filter(x=>x[3]===scope); if(!k||pool.length<4) return;
  const ord=shuf(pool); const kan=shuf([...new Set(pool.flatMap(x=>[...x[0]].filter(c=>k.has(c))))]); const allK=k.list(); const qs=[]; let wi=0, ki=0;
  for(let n=0;n<8;n++){ const t=n%3===2&&kan.length?"k":n%3===1?"r":"m";
    if(t==="k"){ const c=kan[ki++%kan.length]; qs.push({t,c,a:c,o:shuf([c,...shuf(allK.filter(x=>x!==c)).slice(0,3)])}); continue }
    const x=ord[wi++%ord.length]; const f=t==="m"?2:1; const others=shuf(WD.filter(y=>y[f]!==x[f]).map(y=>y[f])).filter((v,i,a)=>a.indexOf(v)===i).slice(0,3);
    qs.push({t,x,a:x[f],o:shuf([x[f],...others])}) }
  ST.qz={scope,qs,i:0,ok:0,pick:null,miss:[]}; ST.tab="kt"; paint() }
/* ---------- vẽ cửa sổ ---------- */
function html(){ const k=KT(); const m=M(); const nk=k?k.list().length:0;
  const body=ST.tab==="bai"?baiHTML():ST.tab==="tranh"?(ST.det?detHTML(ST.det):galHTML()):ktHTML();
  return `<div class="kjt"><div class="kjt-top"><b>🖼 Học từ bằng tranh</b><small>${WD.length} từ ghép · ${nk} tranh chữ · đã xem ${m.seen.length}</small></div>${tabsHTML()}<div class="kjt-body">${body}</div></div>` }
function paint(scrollTop){ if(!(ST.body&&document.body.contains(ST.body))){ if(typeof kxModal!=="function") return; ST.body=kxModal(html(),"kjt-dlg") } else ST.body.innerHTML=html();
  if(scrollTop!==false) safe(()=>{ const d=ST.body.closest(".kxdlg"); if(d) d.scrollTop=0 }) }
function open(tab,arg){ if(tab) ST.tab=tab; if(tab==="tranh") ST.det=arg||null; if(tab==="bai"&&arg) ST.les=arg;
  if(ST.det){ const m=M(); if(!m.seen.includes(ST.det)){ m.seen.push(ST.det); dirty() } }
  safe(()=>typeof kxLoad==="function"&&kxLoad().then(()=>{ if(ST.body&&document.body.contains(ST.body)&&ST.tab==="tranh"&&ST.det) paint(false) }));
  paint() }
function showDet(c){ ST.mode=0; open("tranh",c) }

/* ================= XEM MỘT TỪ BẤT KỲ BẰNG TRANH ================= */
function winfo(w){ const x=BYW.get(w); if(x) return {r:x[1],vi:x[2],st:x[4]};
  const X=safe(()=>window.V17X&&V17X.W&&V17X.W[w],null)||safe(()=>window.V17X2&&V17X2.W&&V17X2.W[w],null);
  const e=safe(()=>{ if(typeof lkFind!=="function") return null; const r=lkFind(w).find(y=>y.e[0]===w)||lkFind(w)[0]; return r?r.e:null },null);
  const t=safe(()=>KX.ready&&KX.TB?KX.TB[w]:null,null);
  return {r:(X&&X[0])||(e&&e[1])||(t&&t.r)||"",vi:(X&&X[2])||(t&&t.vi)||(e&&e[3])||"",st:""} }
function kpanel(c,big){ const k=KT(); if(!k) return ""; const hand=k.has(c); const d=hand&&k.info(c); const A=!hand&&k.autoInfo(c); const why=safe(()=>window.KJART&&KJART.why(c),null); const e=safe(()=>KX.ready?KX.BY[c]:null,null);
  if(hand&&isV3(c)) return `<div class="kjt-kp kjt-kp3${big?" big":""}" data-c="${esc(c)}">${duo(c)}${eqRow(c)}<div class="kjt-kpi">
    <div class="kjt-chrow"><span class="kjt-ch2 jp">${esc(c)}</span><div><div class="kjt-hv">${esc(hvOf(c))}</div><div>${esc(viOf(c))}</div>${e?`<div class="small muted">On: <span class="jp">${esc((e.on||[]).join("、")||"—")}</span> · Kun: <span class="jp">${esc((e.kun||[]).join("、")||"—")}</span></div>`:""}</div></div>
    <p class="kjt-title">🖼 ${esc(d.t)}</p><p class="kjt-story">${esc(d.s)}</p>
    <div class="kjt-acts"><button type="button" class="btn small primary" data-kjt="kanim">✍ Xem viết nét</button><button type="button" class="btn ghost small" data-kjt="kx" data-k="${esc(c)}">📖 Thẻ chữ Hán</button></div></div></div>`;
  if(!hand&&isA3(c)) return `<div class="kjt-kp kjt-kp3${big?" big":""}" data-c="${esc(c)}">${duo(c,{cap1:"① Tranh ghép từ bộ phận"})}${eqRow(c)}<div class="kjt-kpi">
    <div class="kjt-chrow"><span class="kjt-ch2 jp">${esc(c)}</span><div><div class="kjt-hv">${esc(hvOf(c))}</div><div>${esc(viOf(c))}</div>${e?`<div class="small muted">On: <span class="jp">${esc((e.on||[]).join("、")||"—")}</span> · Kun: <span class="jp">${esc((e.kun||[]).join("、")||"—")}</span></div>`:""}</div></div>
    <p class="kjt-title">🧩 Ghép chữ từ các bộ phận</p>${why&&why.text?`<p class="kjt-why">${why.badge||""} ${why.text}</p>`:""}
    <div class="kjt-acts"><button type="button" class="btn small primary" data-kjt="kanim">✍ Xem viết nét</button><button type="button" class="btn ghost small" data-kjt="kx" data-k="${esc(c)}">📖 Thẻ chữ Hán</button></div></div></div>`;
  return `<div class="kjt-kp${big?" big":""}" data-c="${esc(c)}"><div class="kjt-kpic">${k.pic(c)||`<span class="kjt-pc jp">${esc(c)}</span>`}</div><div class="kjt-kpi">
    <div class="kjt-chrow"><span class="kjt-ch2 jp">${esc(c)}</span><div><div class="kjt-hv">${esc(hvOf(c))}</div><div>${esc(viOf(c))}</div>${e?`<div class="small muted">On: <span class="jp">${esc((e.on||[]).join("、")||"—")}</span> · Kun: <span class="jp">${esc((e.kun||[]).join("、")||"—")}</span></div>`:""}</div></div>
    ${hand?`<p class="kjt-title">🖼 ${esc(d.t)}</p><p class="kjt-story">${esc(d.s)}</p>`:`<p class="kjt-title">🧩 Tranh bộ phận — mỗi màu là một phần của chữ</p>`}
    ${A&&A.legend.length?`<div class="kjt-lg">${A.legend.map(l=>`<span class="kjt-lgi" style="--c:${l.col}"><b class="jp">${esc(l.c||"…")}</b> ${esc(String(l.vi).split("—").slice(-1)[0].trim())}</span>`).join("")}</div>`:""}
    ${!hand&&why&&why.text?`<p class="kjt-why">${why.badge||""} ${why.text}</p>`:""}
    <div class="kjt-acts"><button type="button" class="btn small primary" data-kjt="kanim">✍ Xem viết nét</button><button type="button" class="btn ghost small" data-kjt="kx" data-k="${esc(c)}">📖 Thẻ chữ Hán</button></div></div></div>` }
function wordHTML(w){ const I=winfo(w); const ks=[...new Set([...w].filter(isK))]; const st=I.st||autoStory(w,I.vi);
  return `<div class="kjt kjt-wv"><div class="kjt-top"><b>🖼 Học bằng tranh</b><small>bấm vào một tranh để xem viết từng nét</small></div>
    <div class="kjt-wvh"><span class="kjt-wvw jp">${esc(w)}</span>${I.r?`<span class="jp kjt-wr">${esc(I.r)}</span>`:""}${I.vi?`<b>${esc(I.vi)}</b>`:""}<button type="button" class="kjt-say" data-kjt="say" data-w="${esc(w)}" data-r="${esc(I.r)}" aria-label="Nghe">🔊</button></div>
    ${strip(w,{lg:1,after:safe(()=>resTile(w,I.vi),"")})}<p class="kjt-st">💡 ${esc(st)}</p>
    <div class="kjt-acts"><button type="button" class="btn small" data-kjt="revw" data-ws="${esc(w)}">➕ Thêm vào lịch ôn</button><button type="button" class="btn ghost small kjt-nomark" data-m17="memo" data-w="${esc(w)}">🧠 Thẻ nhớ</button><button type="button" class="btn ghost small" data-kjt="open" data-t="bai">📚 Bài học từ bằng tranh</button></div>
    ${ks.length?`<h4 class="kjt-gh">Từng chữ trong từ</h4>${ks.map(c=>kpanel(c)).join("")}`:""}</div>` }
function word(w){ if(!w||typeof kxModal!=="function") return; ST.body=null; const b=kxModal(`<div class="kjt"><p class="muted">Đang vẽ tranh cho <span class="jp">${esc(w)}</span>…</p></div>`,"kjt-dlg");
  ready().then(()=>{ if(document.body.contains(b)) b.innerHTML=safe(()=>wordHTML(w),"<p>Chưa vẽ được tranh cho từ này.</p>") }) }

/* ================= SỰ KIỆN ================= */
document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-kjt]"); if(!b) return; const a=b.dataset.kjt;
  if(a==="open"){ e.preventDefault(); safe(()=>kxUnlock()); open(b.dataset.t||ST.tab||"bai",b.dataset.k||null); return }
  if(a==="zoom"){ e.preventDefault(); const dq=b.closest(".kjt-duo"); if(dq) dq.classList.toggle("kjt-zoom"); return }
  if(a==="tab"){ ST.tab=b.dataset.t; if(ST.tab!=="tranh") ST.det=null; paint(); return }
  if(a==="les"){ ST.les=b.dataset.l; paint(false); return }
  if(a==="det"){ e.preventDefault(); const wv=b.closest(".kjt-wv"); if(wv){ const pn=wv.querySelector(`.kjt-kp[data-c="${b.dataset.k}"]`); if(pn){ pn.scrollIntoView({behavior:"smooth",block:"center"}); setTimeout(()=>safe(()=>KT().anim(pn.querySelector(".kjt-kpic .kjt-svg"))),350) } return } showDet(b.dataset.k); return }
  if(a==="word"){ e.preventDefault(); safe(()=>kxUnlock()); word(b.dataset.w); return }
  if(a==="kanim"){ const pn=b.closest(".kjt-kp"); safe(()=>KT().anim(pn&&pn.querySelector(".kjt-kpic .kjt-svg"))); return }
  if(a==="find"){ const inp=b.closest(".kjt-find")&&b.closest(".kjt-find").querySelector("input"); const w=inp&&inp.value.trim(); if(w) word(w); return }
  if(a==="back"){ ST.det=null; paint(); return }
  if(a==="mode"){ ST.mode=(ST.mode+1)%3; paint(false); return }
  if(a==="write"){ if(ST.mode===2){ ST.mode=0; paint(false) } const sv=document.querySelector(".kjt-big .kjt-svg"); safe(()=>KT().anim(sv)); return }
  if(a==="kwrite"){ const sv=b.closest(".kjt-kx")&&b.closest(".kjt-kx").querySelector(".kjt-kxpic .kjt-svg"); safe(()=>KT().anim(sv)); return }
  if(a==="kx"){ const k=b.dataset.k; ST.body=null; safe(()=>kxOpen(k)); return }
  if(a==="say"){ say(b.dataset.w,b.dataset.r); return }
  if(a==="rev"){ const ws=WD.filter(x=>x[3]===b.dataset.l).map(x=>x[0]); const n=safe(()=>V18.addToReview(ws),0); safe(()=>toast(n?`Đã thêm ${n} từ vào lịch ôn`:"Các từ này đã có trong lịch ôn")); return }
  if(a==="revw"){ const ws=String(b.dataset.ws||"").split(",").filter(Boolean); const n=safe(()=>V18.addToReview(ws),0); safe(()=>toast(n?`Đã thêm ${n} từ vào lịch ôn`:"Các từ này đã có trong lịch ôn")); return }
  if(a==="qs"){ ST.qs=b.dataset.l; paint(false); return }
  if(a==="quiz"){ quizStart(b.dataset.l||"all"); return }
  if(a==="qx"){ ST.qz=null; paint(); return }
  if(a==="qa"){ const z=ST.qz; if(!z||z.pick!=null) return; z.pick=+b.dataset.j; const q=z.qs[z.i]; if(q.o[z.pick]===q.a) z.ok++; else z.miss.push(q.t==="k"?q.c:q.x[0]); if(q.t!=="k") safe(()=>V18.gradeQ({key:q.x[0]},q.o[z.pick]===q.a));
    if(q.t==="k"){ const m=M(); if(!m.seen.includes(q.c)){ m.seen.push(q.c) } } paint(false); return }
  if(a==="qn"){ const z=ST.qz; if(!z) return; z.i++; z.pick=null; if(z.i>=z.qs.length){ const m=M(); if(m.best[z.scope]==null||z.ok>m.best[z.scope]) m.best[z.scope]=z.ok; dirty() } paint(false); return }
});

/* ================= CHÈN VÀO THẺ TỪ VỰNG, THẺ CHỮ HÁN, TRANG HÔM NAY ================= */
function kxSection(ch){ const k=KT(); if(!k) return ""; if(!k.has(ch)) return kxAuto(ch); const d=k.info(ch); if(!d||!k.svg(ch)) return "";
  const ws=wordsOf(ch,4);
  return `<div class="kxsec kjt-kx"><div class="eyebrow">🖼 Tranh chữ — nhìn tranh nhớ chữ, ghép tranh nhớ từ</div>
    ${isV3(ch)?`${duo(ch,{cls:"kjt-kxpic kjt-kxpic3"})}${eqRow(ch)}<div class="kjt-kxinfo"><b>${esc(d.t)}</b><p class="small" style="margin:4px 0">${esc(d.s)}</p>
      <div class="row" style="gap:6px"><button type="button" class="btn small" data-kjt="kwrite">✍ Xem viết nét</button><button type="button" class="btn ghost small" data-kjt="open" data-t="tranh" data-k="${esc(ch)}">🖼 Mở bộ tranh</button></div></div>`:`<div class="kjt-kxrow"><div class="kjt-kxpic">${k.svg(ch)}</div><div class="kjt-kxinfo"><b>${esc(d.t)}</b><p class="small" style="margin:4px 0">${esc(d.s)}</p>
      <div class="row" style="gap:6px"><button type="button" class="btn small" data-kjt="kwrite">✍ Viết trên tranh</button><button type="button" class="btn ghost small" data-kjt="open" data-t="tranh" data-k="${esc(ch)}">🖼 Mở bộ tranh</button></div></div></div>`}
    ${ws.length?`<div class="kjt-kxws">${ws.map(x=>`<div class="kjt-kxw">${strip(x[0],{sm:1})}<div><span class="jp kjt-ww2">${esc(x[0])}</span> <span class="jp small">${esc(x[1])}</span> · <b>${esc(x[2])}</b><button type="button" class="kjt-say" data-kjt="say" data-w="${esc(x[0])}" data-r="${esc(x[1])}" aria-label="Nghe">🔊</button><div class="small muted">💡 ${esc(x[4]||autoStory(x[0],x[2]))}</div></div></div>`).join("")}</div>`:""}
  </div>` }
function kxAuto(ch){ const k=KT(); if(!autoOK()||!k.canAuto(ch)) return ""; const A=k.autoInfo(ch); const ws=wordsOf(ch,4);
  return `<div class="kxsec kjt-kx"><div class="eyebrow">🧩 Tranh bộ phận — mỗi màu là một phần của chữ</div>
    ${isA3(ch)?duo(ch,{cap1:"① Tranh ghép từ bộ phận"})+eqRow(ch):""}<div class="kjt-kxrow">${isA3(ch)?"":`<div class="kjt-kxpic">${k.autoSvg(ch)}</div>`}<div class="kjt-kxinfo">${A&&A.legend.length?`<div class="kjt-lg">${A.legend.map(l=>`<span class="kjt-lgi" style="--c:${l.col}"><b class="jp">${esc(l.c||"…")}</b> ${esc(String(l.vi).split("—").slice(-1)[0].trim())}</span>`).join("")}</div>`:""}
      <p class="small muted" style="margin:6px 0">Nhìn màu để tách chữ thành từng phần; tranh mờ phía sau là hình của phần đó.</p>
      <div class="row" style="gap:6px"><button type="button" class="btn small" data-kjt="kwrite">✍ Viết trên tranh</button></div></div></div>
    ${ws.length?`<div class="kjt-kxws">${ws.map(x=>`<div class="kjt-kxw">${strip(x[0],{sm:1})}<div><span class="jp kjt-ww2">${esc(x[0])}</span> <span class="jp small">${esc(x[1])}</span> · <b>${esc(x[2])}</b><button type="button" class="kjt-say" data-kjt="say" data-w="${esc(x[0])}" data-r="${esc(x[1])}" aria-label="Nghe">🔊</button> <button type="button" class="kjt-lnk" style="margin:0" data-kjt="word" data-w="${esc(x[0])}">xem bằng tranh →</button><div class="small muted">💡 ${esc(x[4]||autoStory(x[0],x[2]))}</div></div></div>`).join("")}</div>`:""}
  </div>` }
function memoBox(w){ if(!hasPic(w)) return ""; const x=BYW.get(w);
  return `<div class="kjt-memo"><div class="kjt-memoh">🖼 <b>Nhìn tranh nhớ từ</b> <button type="button" class="kjt-lnk" data-kjt="word" data-w="${esc(w)}">Xem to & viết nét →</button></div>${strip(w)}<p class="kjt-st">💡 ${esc(x?x[4]:autoStory(w,winfo(w).vi))}</p></div>` }
let WAIT=0;
function deco(){
  const ok=autoOK(); const later=()=>{ if(WAIT) return; WAIT=1; ready().then(r=>{ if(r) safe(deco) }) };
  document.querySelectorAll('[data-m17="memo"][data-w]:not([data-kjt2])').forEach(b=>{ b.setAttribute("data-kjt2","1"); const w=b.dataset.w; if(!hasPic(w)||b.closest(".kjt,.kjt-memo")||b.classList.contains("kjt-nomark")) return;
    b.insertAdjacentHTML("afterend",`<button type="button" class="${esc(String(b.className||"btn ghost small").replace(/\bkjt-\S+/g,""))} kjt-wbtn" data-kjt="word" data-w="${esc(w)}">🖼 Học bằng tranh</button>`) });
  document.querySelectorAll(".m17-memo[data-w]:not([data-kjt1])").forEach(box=>{ if(!ok&&needAuto(box.dataset.w)){ later(); return } box.setAttribute("data-kjt1","1"); const h=safe(()=>memoBox(box.dataset.w),""); if(!h) return;
    const p=box.querySelector(".m20-pic")||box.querySelector(".m17-head"); if(p) p.insertAdjacentHTML("afterend",h); else box.insertAdjacentHTML("afterbegin",h) });
  document.querySelectorAll(".kxcard:not([data-kjt1])").forEach(c=>{ const b=c.querySelector(".kxbig"); const ch=b&&b.textContent.trim(); if(!ch) return; const k=KT(); if(!ok&&!(k&&k.has(ch))){ later(); return } c.setAttribute("data-kjt1","1");
    const h=safe(()=>kxSection(ch),""); if(!h) return; const hd=c.querySelector(".kxhead"); if(hd) hd.insertAdjacentHTML("afterend",h); else c.insertAdjacentHTML("afterbegin",h) });
  document.querySelectorAll(".m20-bar:not([data-kjt1])").forEach(bar=>{ bar.setAttribute("data-kjt1","1"); bar.insertAdjacentHTML("beforeend",`<button type="button" class="btn small" data-kjt="open" data-t="bai">🖼 Học từ bằng tranh</button>`) });
  safe(()=>{ if(typeof view!=="undefined"&&view==="today"){ const t=document.querySelector("#main .v18-today"); if(t&&!t.querySelector("[data-kjt='open']")){ const m=M(); t.insertAdjacentHTML("beforeend",`<button type="button" data-kjt="open" data-t="bai"><span>🖼</span><b>Học từ bằng tranh</b><small>${WD.length} từ · đã xem ${m.seen.length} tranh</small></button>`) } } });
}
let RAF=0; safe(()=>new MutationObserver(()=>{ if(RAF) return; RAF=requestAnimationFrame(()=>{ RAF=0; safe(deco) }) }).observe(document.body,{childList:true,subtree:true}));
safe(deco);

/* ================= GIAO DIỆN (theo biến màu của sổ: sáng / tối đều rõ) ================= */
const css=document.createElement("style"); css.textContent=`
.kjt-svg{display:block;width:100%;height:auto}
:root[data-theme="dark"] .kjt-svg{filter:brightness(.9) saturate(.95)}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .kjt-svg{filter:brightness(.9) saturate(.95)}}
.kjt{color:var(--ink)}
.kjt-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 8px;padding-right:80px}
.kjt-top b{font-size:18px}.kjt-top small{color:var(--muted)}
.kjt-tabs,.kjt-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.kjt-tab,.kjt-chip{border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:999px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}
.kjt-chip{font-size:13px;padding:5px 10px}
.kjt-tab.on,.kjt-chip.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.kjt-chip i{font-style:normal;opacity:.8;font-size:12px}
.kjt-hint{color:var(--muted);font-size:13px;margin:0 0 10px}
.kjt-ws{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
.kjt-w{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--sheet);min-width:0}
.kjt-wh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.kjt-ww{font-size:26px;font-weight:700;line-height:1.1}.kjt-wr{color:var(--muted)}
.kjt-ww2{font-size:18px;font-weight:700}
.kjt-say{border:0;background:none;cursor:pointer;font-size:16px;padding:0 2px;color:var(--ink)}
.kjt-st{margin:6px 0 0;font-size:14px;line-height:1.45}
.kjt-strip{display:flex;align-items:flex-start;gap:4px;flex-wrap:wrap;margin:8px 0 2px}
.kjt-t{border:0;background:none;padding:0;width:86px;display:flex;flex-direction:column;align-items:center;cursor:pointer;color:var(--ink);font:inherit}
.kjt-t .kjt-svg{width:86px;height:86px;border-radius:14px}
.kjt-t b{font-size:12px;margin-top:3px;letter-spacing:.02em}.kjt-t small{font-size:11px;color:var(--muted);text-align:center;line-height:1.2}
.kjt-pc{width:86px;height:86px;display:grid;place-items:center;font-size:46px;border:2px dashed var(--line);border-radius:14px;background:var(--paper);color:var(--ink)}
.kjt-plus{align-self:center;margin-top:-30px;font-style:normal;color:var(--muted);font-weight:700;font-size:18px}
.kjt-kana{align-self:center;margin-top:-30px;font-size:24px;color:var(--ink)}
.kjt-sm .kjt-t{width:64px}.kjt-sm .kjt-t .kjt-svg,.kjt-sm .kjt-pc{width:64px;height:64px;border-radius:11px}.kjt-sm .kjt-pc{font-size:34px}
.kjt-sm .kjt-plus,.kjt-sm .kjt-kana{margin-top:-24px}
.kjt-acts{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
.kjt-gh{margin:14px 0 8px;font-size:15px}
.kjt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}
.kjt-g{border:1px solid var(--line);border-radius:14px;background:var(--sheet);padding:6px;color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:3px;align-items:center;font:inherit;position:relative}
.kjt-g .kjt-svg{border-radius:10px}.kjt-g b{font-size:18px}.kjt-g small{color:var(--muted);font-size:11px}.kjt-gv{line-height:1.15;text-align:center}
.kjt-g.seen::after{content:"✓";position:absolute;top:4px;right:6px;font-size:12px;color:var(--ok);font-weight:700}
.kjt-nav{display:flex;gap:6px;align-items:center;margin:0 0 10px;flex-wrap:wrap}
.kjt-det{display:grid;grid-template-columns:minmax(210px,320px) 1fr;gap:16px;align-items:start}
@media (max-width:640px){.kjt-det{grid-template-columns:1fr}.kjt-big{max-width:320px;margin:0 auto;width:100%}}
.kjt-big .kjt-svg{border-radius:18px}
.kjt-chrow{display:flex;gap:12px;align-items:center}
.kjt-ch{font-size:60px;line-height:1;font-weight:700}.kjt-hide{color:var(--muted)}
.kjt-hv{font-weight:700;letter-spacing:.04em}
.kjt-title{font-weight:700;margin:10px 0 2px}.kjt-story{margin:4px 0 0;line-height:1.5}
.kjt-q{max-width:620px}.kjt-q .kjt-t{pointer-events:none}.kjt-qn{color:var(--muted);font-size:13px;margin-bottom:6px}
.kjt-qbig{max-width:230px}.kjt-qbig .kjt-svg{border-radius:16px}
.kjt-qw{font-size:30px;font-weight:700;margin:6px 0 0}.kjt-qq{font-weight:600;margin:6px 0}
.kjt-qo{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.kjt-qo button{border:1px solid var(--line);background:var(--sheet);color:var(--ink);border-radius:12px;padding:10px;font:inherit;cursor:pointer;text-align:left}
.kjt-qok{grid-template-columns:repeat(4,1fr)}.kjt-qok button{text-align:center}.kjt-qk{font-size:34px}
.kjt-qo button.ok{border-color:var(--ok);box-shadow:inset 0 0 0 2px var(--ok)}
.kjt-qo button.bad{border-color:var(--warn);box-shadow:inset 0 0 0 2px var(--warn);opacity:.85}
.kjt-okt{color:var(--ok);font-weight:700;margin:8px 0 0}.kjt-bdt{color:var(--warn);font-weight:700;margin:8px 0 0}
.kjt-res{text-align:left}.kjt-score{font-size:44px;font-weight:800;color:var(--accent)}
.kjt-kx .kjt-kxrow{display:flex;gap:12px;align-items:flex-start}
.kjt-kxpic{width:150px;flex:0 0 150px}.kjt-kxpic .kjt-svg{border-radius:16px}
.kjt-kxinfo{min-width:0;flex:1}
@media (max-width:520px){.kjt-kx .kjt-kxrow{flex-direction:column}.kjt-kxpic{width:180px;flex-basis:auto}}
.kjt-kxws{display:grid;gap:8px;margin-top:10px}
.kjt-kxw{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px dashed var(--line);padding-top:8px}
.kjt-kxw .kjt-strip{margin:0}
.kjt-memo{border:1px solid var(--line);border-radius:14px;padding:8px 10px;margin:8px 0;background:var(--paper)}
.kjt-memoh{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap;font-size:14px}
.kjt-lg2 .kjt-t{width:136px}.kjt-lg2 .kjt-t .kjt-svg,.kjt-lg2 .kjt-pc{width:136px;height:136px;border-radius:18px}.kjt-lg2 .kjt-pc{font-size:72px}.kjt-lg2 .kjt-t b{font-size:14px}.kjt-lg2 .kjt-t small{font-size:12px}
.kjt-lg2 .kjt-plus,.kjt-lg2 .kjt-kana{margin-top:-40px;font-size:26px}
@media (max-width:480px){.kjt-lg2 .kjt-t{width:112px}.kjt-lg2 .kjt-t .kjt-svg,.kjt-lg2 .kjt-pc{width:112px;height:112px}}
.kxdlg.kjt-dlg{max-width:780px}
.kjt-res{align-self:flex-start;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:136px;min-height:136px;box-sizing:border-box;border:2px dashed var(--line);border-radius:18px;background:var(--paper);color:var(--ink);padding:8px;text-align:center}
.kjt-res b{font-size:14px;line-height:1.25}.kjt-res-t b{font-size:17px}
.kjt-res img{width:84px;height:84px;border-radius:12px;object-fit:cover}
.kjt-rese{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif;font-size:58px;line-height:1.1}
.kjt-lg2 .kjt-eqs{margin-top:-40px}
@media (max-width:480px){.kjt-res{width:112px;min-height:112px}.kjt-rese{font-size:46px}}
.kjt-duo{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:start;max-width:700px}
.kjt-duo figure{margin:0;min-width:0}
.kjt-duo figcaption{font-size:12px;color:var(--muted);text-align:center;margin-top:4px;line-height:1.25}
.kjt-duo .kjt-svg{border-radius:18px}
.kjt-arrow{font-style:normal;font-weight:800;font-size:24px;color:var(--muted);align-self:center;margin-top:-18px}
.kjt-zb{border:0;background:none;padding:0;margin:0;display:block;width:100%;cursor:zoom-in;font:inherit;color:inherit}
.kjt-duo.kjt-zoom{grid-template-columns:minmax(0,1fr);max-width:520px}
.kjt-duo.kjt-zoom .kjt-arrow{transform:rotate(90deg);justify-self:center;margin:0}
.kjt-duo.kjt-zoom .kjt-zb{cursor:zoom-out}
@media (max-width:560px){
  .kjt-duo{grid-template-columns:minmax(0,1fr);max-width:340px;margin-left:auto;margin-right:auto}
  .kjt-duo .kjt-arrow{transform:rotate(90deg);justify-self:center;margin:0}
  .kjt-duo.kjt-zoom{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);max-width:none}
  .kjt-duo.kjt-zoom .kjt-arrow{transform:none;align-self:center;margin-top:-18px}
}
.kjt-eq{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0 2px}
.kjt-eq i{font-style:normal;color:var(--muted);font-weight:800}
.kjt-eq .kjt-lgi{font-size:14px;padding:4px 9px}
.kjt-eqe{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif;font-size:17px;line-height:1}
.kjt-eqr{border:2px solid var(--accent);border-radius:8px;padding:3px 9px;font-size:14px;color:var(--ink);background:var(--sheet)}
.kjt-eqr b{font-size:17px}
.kjt-kp.kjt-kp3{display:block}
.kjt-kp3 .kjt-kpi{margin-top:10px}
.kjt-kp3 .kjt-kpic,.kjt-duo .kjt-kpic{max-width:none}
.kjt-det.kjt-det3{display:block}
.kjt-det3 .kjt-info{margin-top:12px}
.kjt-det3 .kjt-big{max-width:none;margin:0;width:auto}
.kjt-det3 .kjt-big1{max-width:380px}
.kjt-kxpic.kjt-kxpic3{width:auto;flex:none}
.kjt-kx .kjt-duo{margin-top:6px}
.kjt-wvh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.kjt-wvw{font-size:40px;font-weight:800;line-height:1.1}
.kjt-kp{display:grid;grid-template-columns:minmax(150px,230px) 1fr;gap:14px;align-items:start;border-top:1px dashed var(--line);padding:12px 0}
.kjt-kp.big{grid-template-columns:minmax(200px,300px) 1fr;border-top:0}
@media (max-width:560px){.kjt-kp,.kjt-kp.big{grid-template-columns:1fr}.kjt-kpic{max-width:300px}}
.kjt-kpic .kjt-svg{border-radius:16px}.kjt-ch2{font-size:46px;line-height:1;font-weight:700}
.kjt-lg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.kjt-lgi{border:1px solid var(--line);border-left:5px solid var(--c);border-radius:8px;padding:3px 8px;font-size:13px;color:var(--ink);background:var(--sheet)}
.kjt-why{font-size:13px;margin:6px 0;line-height:1.45}
.kjt-find{display:flex;gap:6px;margin:0 0 8px}.kjt-find input{flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--sheet);color:var(--ink);font:inherit;font-size:15px}
.kjt-lnk{border:0;background:none;color:var(--accent);cursor:pointer;font:inherit;font-size:13px;padding:0;margin-left:auto}
`; document.head.appendChild(css);

document.addEventListener("keydown",e=>{ if(e.key!=="Enter") return; const inp=e.target&&e.target.closest&&e.target.closest(".kjt-find input"); if(!inp) return; e.preventDefault(); const w=inp.value.trim(); if(w) word(w) });
window.TUTRANH={open,word,showDet,strip,wcard,WD,LS,wordsOf,quizStart};
})();
