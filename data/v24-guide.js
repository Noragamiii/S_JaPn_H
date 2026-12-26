/* Sổ luyện N3 — v24: 📘 Hướng dẫn cho người mới (Rừng Linh thú 言霊の森)
   Dành cho người chưa từng chơi Pokémon: 12 chương ngắn, có hình minh hoạ màn trận, nút chiêu,
   bảng hệ bấm thử được, từ điển thuật ngữ và bài kiểm tra nhanh có thưởng.
   Nạp sau v20-lt.js. Mở bằng nút 📘 Hướng dẫn chơi (màn "ltguide"). */
(function(){
"use strict";
const V=window.V18, A=window.LTART, G=window.LTGAME;
if(!V||!A||!G){ console.warn("[v24 guide] thiếu V18 / LTART / LTGAME"); return }
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=(f,d)=>{ try{ return f() }catch(e){ return d } };
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const B=(t,sz)=>safe(()=>A.badge(t,sz||11),H(t));
const TN=t=>A.TY[t]?`${A.TY[t].k} ${A.TY[t].n}`:t;
const ST={ch:0,atk:"water",def:["fire"],qz:null};

/* ---------- hình minh hoạ ---------- */
const flow=()=>`<div class="gd-flow">${[["🌿","Gặp","linh thú hoang trong bụi cỏ"],["⚔","Đánh","mỗi đòn = trả lời 1 câu tiếng Nhật"],["🎴","Bắt","ném bùa khi nó yếu"],["🍙","Nuôi","lên cấp, học chiêu, thân thiết"],["✨","Tiến hoá","đổi dạng, mạnh hơn"],["⛩","Thách đấu","thắng người giữ đền → vùng mới"]].map(([i,t,d],k)=>`${k?'<b class="gd-arr">→</b>':""}<div class="gd-step"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join("")}</div>`;
const mark=n=>`<i class="gd-n">${n}</i>`;
const battleMock=()=>`<div class="gd-mock">
  <div class="gd-scn"><div class="gd-hud foe">${mark(1)}<div><b class="jp">旋風</b> <small>Lv 30</small></div><div>${B("air",10)} <span class="gd-chip">加速</span>${mark(2)} <span class="gd-chip up">Né 7%</span>${mark(3)}</div><div class="gd-hp"><b style="width:70%"></b></div><div class="gd-int">Sắp dùng: <b class="jp">返し技</b> ${B("fight",10)}${mark(4)}</div></div>
  <div class="gd-hud me"><div><b class="jp">雷</b> <span class="gd-hrt">♥♥♥</span>${mark(5)} <small>Lv 30</small></div><div>${B("elec",10)} ${B("air",10)}</div><div class="gd-hp"><b style="width:90%"></b></div><div class="gd-kz"><span class="jp">絆</span><i><b style="width:60%"></b></i>${mark(6)}</div></div></div>
  <div class="gd-menu"><span class="kz">✨ Hợp lực${mark(7)}</span><span class="big">⚔ Chiêu thức${mark(8)}</span><span>🎴 Ném bùa${mark(9)}</span><span>🔁 Đổi</span><span>🎒 Túi</span><span>🏃 Chạy</span></div></div>
  <ol class="gd-legend">
  <li><b>Đối thủ</b>: tên (là một từ tiếng Nhật thật), cấp, thanh máu. Máu về 0 là thắng.</li>
  <li><b>Hệ và đặc tính</b> của nó. Hệ quyết định khắc chế, đặc tính là khả năng luôn bật (rê chuột để đọc).</li>
  <li><b>Né x%</b>: xác suất nó né đòn của bạn. Trả lời <b>nhanh</b> thì chắc chắn trúng.</li>
  <li><b>Sắp dùng</b>: lượt tới nó đánh chiêu gì. Đây là thông tin quý: nếu chiêu đó khắc bạn, cân nhắc đổi con.</li>
  <li><b>Linh thú của bạn</b> và độ thân thiết ♥ (tối đa 5 tim).</li>
  <li><b>Thanh 絆</b> gắn kết: đầy khi bạn trả lời đúng nhiều.</li>
  <li><b>Hợp lực</b>: chỉ hiện khi thanh 絆 đầy.</li>
  <li><b>Chiêu thức</b>: chọn đòn đánh, rồi trả lời câu hỏi.</li>
  <li><b>Ném bùa</b> để bắt linh thú hoang (không bắt được con của người giữ đền).</li></ol>`;
const moveMock=()=>`<div class="gd-mvwrap"><div class="gd-mv" style="--c:${A.TY.elec?A.TY.elec.c:"#fc0"}"><b class="jp">稲妻</b>${mark(1)}<small class="jp">いなずま</small><span>tia chớp</span><em><samp class="gd-cat s">特殊</samp>${mark(2)} 雷 · sức 70${mark(3)} · 100%${mark(4)} · câu vừa${mark(5)}</em><samp class="gd-pp">PP 15/15${mark(6)}</samp><i class="gd-x2">×2${mark(7)}</i></div>
  <ol class="gd-legend">
  <li><b>Tên chiêu</b> là một từ tiếng Nhật, kèm cách đọc và nghĩa. Dùng chiêu cũng là học từ.</li>
  <li><b>Loại chiêu</b>: <span class="jp">物理</span> Vật lý (dùng Công, đối thủ đỡ bằng Thủ) · <span class="jp">特殊</span> Đặc biệt (dùng Công ĐB, đối thủ đỡ bằng Thủ ĐB) · <span class="jp">変化</span> Trạng thái (không gây sát thương: tăng/giảm chỉ số, gây trạng thái, đổi thời tiết…).</li>
  <li><b>Hệ và sức</b>: sức càng cao đòn càng đau. Chiêu <b>cùng hệ</b> với linh thú dùng nó mạnh thêm 50%.</li>
  <li><b>Chính xác</b>: 100% là gần như chắc trúng (trừ khi đối thủ né), 80% là thỉnh thoảng trượt.</li>
  <li><b>Độ khó câu hỏi</b>: chiêu sức ≤ 50 hỏi câu dễ, 55–80 câu vừa, ≥ 85 câu khó. Chiêu mạnh phải trả lời câu khó!</li>
  <li><b>PP</b>: số lần dùng trong một trận. Hết PP thì trả lời đúng 1 câu để hồi (không mất lượt).</li>
  <li><b>×2</b> nghĩa là chiêu này đang khắc đối thủ trước mặt. ×½ là bị kháng, ×0 là vô dụng.</li></ol></div>`;

/* ---------- bảng hệ bấm thử ---------- */
function typeLab(){ const T=A.TYPES||Object.keys(A.TY); const at=ST.atk; const ch=A.CH[at]||[[],[],[]];
  const df=ST.def.filter(t=>A.TY[t]); const m=df.length?A.mult(at,df):null;
  const res=m==null?"":m===0?`<b class="dn">×0 — không có tác dụng!</b>`:m>=4?`<b class="up">×${m} — cực kỳ hiệu quả!</b>`:m>1?`<b class="up">×${m} — hiệu quả tuyệt vời!</b>`:m<1?`<b class="dn">×${m} — không hiệu quả lắm…</b>`:`<b>×1 — bình thường</b>`;
  return `<div class="gd-lab"><p><b>1. Chọn hệ của CHIÊU</b> (bên tấn công):</p><div class="gd-tys">${T.map(t=>`<button type="button" class="gd-ty${t===at?" on":""}" data-v18="ltgty" data-t="${t}">${B(t,11)}</button>`).join("")}</div>
  <div class="gd-res"><div><b>Chiêu ${TN(at)}</b> đánh vào:</div><div class="up">×2 mạnh với: ${ch[0].length?ch[0].map(t=>B(t,10)).join(" "):"—"}</div><div class="dn">×½ bị kháng bởi: ${ch[1].length?ch[1].map(t=>B(t,10)).join(" "):"—"}</div><div class="dn">×0 vô dụng với: ${(ch[2]||[]).length?ch[2].map(t=>B(t,10)).join(" "):"—"}</div></div>
  <p><b>2. Chọn hệ của LINH THÚ bị đánh</b> (tối đa 2 hệ):</p><div class="gd-tys">${T.map(t=>`<button type="button" class="gd-ty${df.includes(t)?" on":""}" data-v18="ltgdf" data-t="${t}">${B(t,11)}</button>`).join("")}</div>
  <div class="gd-res big">${df.length?`Chiêu ${B(at,11)} → linh thú ${df.map(t=>B(t,11)).join(" ")}: ${res}`:"Chọn 1–2 hệ ở trên để xem kết quả."}</div></div>` }
V.act("ltgty",b=>{ ST.atk=b.dataset.t; V.show("ltguide") });
V.act("ltgdf",b=>{ const t=b.dataset.t; if(ST.def.includes(t)) ST.def=ST.def.filter(x=>x!==t); else ST.def=ST.def.concat(t).slice(-2); V.show("ltguide") });

/* ---------- các chương ---------- */
const STL=[["火傷","やけど","Bỏng","mất 1/16 máu mỗi lượt; đòn Vật lý chỉ còn ½"],["麻痺","まひ","Tê","Tốc giảm ½, 25% đứng im (trả lời nhanh thì vượt qua)"],["眠り","ねむり","Ngủ","không đánh được vài lượt; linh thú của bạn tỉnh ngay khi bạn trả lời đúng"],["毒","どく","Độc","mất 1/8 máu mỗi lượt"],["猛毒","もうどく","Độc nặng","mất máu tăng dần mỗi lượt"],["氷","こおり","Đóng băng","đứng im; chiêu lửa hoặc trả lời nhanh làm tan băng"],["混乱","こんらん","Lú lẫn","33% tự đánh mình, hết sau vài lượt"]];
const PRBTX=()=>{ const P=G.PRB||[]; const src={eva:"Tốc",acc:"Công ĐB",crit:"Công + Tốc",pierce:"Công",block:"Thủ",res:"Thủ ĐB",endure:"Máu"}; const ef={eva:"đòn của đối thủ trượt",acc:"giảm né của đối thủ; chiêu dễ trượt vẫn có cơ hội trúng",crit:"đòn ×1.5",pierce:"bỏ qua một nửa Thủ của đối thủ, xuyên cả chặn đòn",block:"chỉ nhận 60% sát thương",res:"không bị trúng trạng thái xấu",endure:"trụ lại với 1 máu (1 lần mỗi trận)"};
  return `<table class="gd-tb"><tr><th>Chỉ số cao</th><th>Tăng xác suất</th><th>Khi xảy ra</th></tr>${P.map(([k,jp,r,n,i,mx])=>`<tr><td>${src[k]}</td><td><b class="jp">${jp}</b>（${r}）${n} <small>tối đa ~${Math.round(mx*100)}%</small></td><td>${ef[k]}</td></tr>`).join("")}</table>` };
const GLOS=[["Linh thú","言霊（ことだま）","sinh vật bạn bắt và nuôi (như \"Pokémon\")"],["Người nuôi / bạn","","người chỉ huy linh thú (như \"trainer\")"],["Hệ","タイプ","thuộc tính (lửa, nước…), quyết định khắc chế"],["Chiêu","技（わざ）","đòn đánh; mỗi linh thú dùng 4 chiêu"],["Sức","威力（いりょく）","độ mạnh của chiêu"],["PP","","số lần dùng chiêu trong một trận"],["Cùng hệ","","chiêu cùng hệ với linh thú: ×1.5"],["Chí mạng","急所（きゅうしょ）","đòn trúng chỗ hiểm ×1.5"],["Trạng thái","状態（じょうたい）","bỏng, tê, ngủ, độc… kéo dài nhiều lượt"],["Đặc tính","特性（とくせい）","khả năng riêng luôn bật"],["Tính cách","性格（せいかく）","+10% một chỉ số, −10% một chỉ số"],["Cấp / KN","レベル・経験値","thắng trận thì nhận kinh nghiệm, đủ thì lên cấp"],["Tiến hoá","進化（しんか）","đổi sang dạng mạnh hơn khi đủ điều kiện"],["Thân thiết","なつき","♥ tăng khi bạn trả lời đúng lúc nó ra trận"],["Màu hiếm","色違い（いろちがい）","con khác màu, rất hiếm gặp (✦)"],["Bùa","お札（おふだ）","ném để bắt linh thú hoang (như \"Poké Ball\")"],["Người giữ đền","","đối thủ mạnh ở mỗi vùng (như \"Gym Leader\")"],["Huy hiệu","バッジ","thắng người giữ đền thì nhận, mở vùng mới"],["Sổ linh thú","図鑑（ずかん）","danh sách các loài đã gặp và đã bắt (như \"Pokédex\")"],["絆","きずな","thanh gắn kết trong trận, đầy thì Hợp lực"]];
const CH=[
 ["👋","Bắt đầu",()=>`<h3>Game này là gì?</h3>
  <p>Bạn là người nuôi <b>linh thú</b> trong khu rừng <span class="jp">言霊の森</span>. Mỗi linh thú là linh hồn của một <b>từ tiếng Nhật</b>: bắt được con nào là học thêm một từ. Khi đánh nhau, <b>mỗi đòn phải trả lời đúng một câu tiếng Nhật</b>. Vì vậy càng chơi bạn càng ôn được nhiều từ, kanji và ngữ pháp.</p>
  ${flow()}
  <div class="gd-3"><div><b>① Mỗi đòn = 1 câu hỏi</b><small>Đúng thì ra đòn, sai thì trượt và bạn thấy ngay đáp án đúng.</small></div><div><b>② Hệ khắc nhau</b><small>Như oẳn tù tì: <span class="jp">水</span> thắng <span class="jp">火</span>, <span class="jp">火</span> thắng <span class="jp">草</span>, <span class="jp">草</span> thắng <span class="jp">水</span>.</small></div><div><b>③ Nhanh là mạnh</b><small>Trả lời trong 1/3 thời gian đầu: chắc chắn trúng và chí mạng.</small></div></div>
  <p class="gd-tip">Chưa chơi Pokémon bao giờ cũng không sao. Đọc lần lượt các chương (mỗi chương khoảng 1 phút), hoặc vào chơi ngay rồi quay lại khi thắc mắc. Cuối hướng dẫn có bài kiểm tra nhanh, đạt thì được quà.</p>`],
 ["⚔","Một trận đánh",()=>`<h3>Màn hình trận đấu</h3>${battleMock()}
  <h3>Một lượt diễn ra thế nào?</h3><ol class="gd-ol">
  <li><b>Bạn chọn việc</b>: dùng chiêu, ném bùa, đổi linh thú, dùng đồ trong túi, hoặc chạy (chỉ với linh thú hoang).</li>
  <li><b>Trả lời câu hỏi</b> (nếu dùng chiêu hoặc ném bùa). Có đồng hồ đếm: câu dễ 12 giây, vừa 15 giây, khó 18 giây.</li>
  <li><b>Ai nhanh hơn đánh trước</b>: so chỉ số <b>Tốc</b>. Riêng chiêu ghi "đánh trước" luôn đi trước, chiêu ghi "đánh sau cùng" luôn đi sau.</li>
  <li><b>Đối thủ ra đòn</b> (chính chiêu ở dòng "Sắp dùng").</li>
  <li><b>Cuối lượt</b>: tính độc, bỏng, thời tiết… rồi sang lượt mới.</li></ol>
  <p><b>Thắng</b> khi máu đối thủ về 0 (với người giữ đền: hạ hết cả đội của họ). <b>Thua</b> khi cả đội bạn hết máu: không mất gì cả, đội được đưa về suối nước nóng hồi phục, lần sau người giữ đền còn nương tay hơn.</p>
  <p class="gd-tip">Đổi linh thú hay dùng thuốc thì <b>mất lượt</b>: đối thủ vẫn đánh bạn trong lượt đó. Nên đổi khi con đang đứng bị khắc nặng.</p>`],
 ["🌀","Né đòn, khí, tuyệt kỹ",()=>`<h3>Sân đấu mới: né, bay, phản đòn, tuyệt kỹ</h3>
  <ol class="gd-ol"><li><b>Tới lượt đối thủ ra chiêu</b>, bạn có vài giây trả lời một câu 3 đáp án để <b>né</b>. Đúng và nhanh thì né hẳn, đúng thì chỉ nhận 45%, sai thì trúng đủ đòn.</li>
  <li><b>Mỗi câu đúng tích khí <span class="jp">気</span></b>. Dùng khí để Bay vút, Thủ thế hoặc Liên kích, không mất lượt. Mẹo: thấy dòng "Sắp dùng" là chiêu hệ <span class="jp">土</span> thì Bay vút là né trọn.</li>
  <li><b>Thanh <span class="jp">絆</span> đầy</b> thì bấm nút lớn <b class="jp">奥義</b> để linh thú tung tuyệt kỹ riêng của nó.</li></ol>${safe(()=>G.help32(),"")}`],
 ["🔥","Hệ khắc chế",()=>`<h3>Oẳn tù tì của linh thú</h3>
  <p>Mỗi linh thú có 1 hoặc 2 <b>hệ</b>, mỗi chiêu có 1 hệ. Ba con khởi đầu tạo thành vòng khắc dễ nhớ nhất:</p>
  <div class="gd-tri"><span>${B("water",12)} nước</span><b>dập</b><span>${B("fire",12)} lửa</span><b>đốt</b><span>${B("plant",12)} cỏ</span><b>hút</b><span>${B("water",12)} nước</span></div>
  <ul class="gd-ul"><li><b>×2</b> khắc: đòn mạnh gấp đôi. <b>×½</b> bị kháng: còn một nửa. <b>×0</b> miễn nhiễm: không gây gì cả (ví dụ chiêu <span class="jp">雷</span> Lôi (điện) không đánh được linh thú <span class="jp">土</span> Thổ (đất), vì đất cách điện).</li>
  <li>Linh thú <b>hai hệ</b> thì nhân cả hai: có thể thành ×4 hoặc ×¼.</li>
  <li>Chiêu <b>cùng hệ</b> với linh thú dùng nó: mạnh thêm 50%.</li>
  <li>Không cần thuộc lòng: nút chiêu trong trận luôn ghi sẵn <b>×2 / ×½ / ×0</b> với đối thủ đang đứng.</li></ul>
  <h3>Tên 18 hệ</h3><p class="small">Trong game, hệ ghi bằng chữ Hán và âm Hán Việt:</p><div class="gd-tymap">${[["none","bình thường"],["plant","cỏ, cây"],["fire","lửa"],["water","nước"],["elec","sấm, điện"],["earth","đất"],["air","gió, bay lượn"],["light","ánh sáng, tiên"],["shadow","bóng tối"],["ice","băng"],["poison","độc"],["fight","võ, chiến đấu"],["bug","côn trùng"],["rock","đá"],["ghost","ma, linh hồn"],["dragon","rồng"],["steel","thép"],["psychic","siêu năng lực"]].map(([t,v])=>`<span>${B(t,11)} ${v}</span>`).join("")}</div><h3>Thử ngay</h3>${typeLab()}
  <p class="gd-tip">Đội nên có 3 hệ khác nhau, để gặp đối thủ nào cũng có con khắc được.</p>`],
 ["📊","Chỉ số",()=>`<h3>6 chỉ số của linh thú</h3>
  <table class="gd-tb"><tr><th>Chỉ số</th><th>Hiểu nôm na</th><th>Dùng để</th></tr>
  <tr><td>Máu</td><td>sức bền</td><td>về 0 là kiệt sức</td></tr><tr><td>Công</td><td>sức đấm</td><td>đòn <span class="jp">物理</span> Vật lý đau hơn</td></tr><tr><td>Thủ</td><td>áo giáp</td><td>chịu đòn Vật lý</td></tr>
  <tr><td>Công ĐB</td><td>phép thuật</td><td>đòn <span class="jp">特殊</span> Đặc biệt đau hơn</td></tr><tr><td>Thủ ĐB</td><td>kháng phép</td><td>chịu đòn Đặc biệt</td></tr><tr><td>Tốc</td><td>nhanh nhẹn</td><td>ai cao hơn đánh trước</td></tr></table>
  <p class="gd-tip">Mẹo chọn chiêu: con có <b>Công</b> cao thì ưu tiên chiêu <span class="jp">物理</span>, con có <b>Công ĐB</b> cao thì ưu tiên chiêu <span class="jp">特殊</span>. Xem chỉ số ở 👥 Đội & kho.</p>
  <h3>Chỉ số cao → xác suất cao</h3><p>Không có gì chắc chắn 100%: chỉ số nào cao thì xác suất tương ứng cao hơn một chút.</p>${PRBTX()}
  <h3>Cấp, tính cách, đặc tính</h3><ul class="gd-ul"><li><b>Cấp</b> càng cao, mọi chỉ số càng lớn. Thắng trận thì nhận kinh nghiệm; con ra trận nhận đủ, cả đội nhận một nửa.</li>
  <li><b>Tính cách</b> <span class="jp">性格</span>: mỗi con tăng 10% một chỉ số và giảm 10% một chỉ số (ví dụ "Dũng cảm": Công +10%, Tốc −10%).</li>
  <li><b>Đặc tính</b> <span class="jp">特性</span>: khả năng riêng luôn bật, ví dụ vào trận làm đối thủ giảm Công, hoặc hút đòn 水 để hồi máu.</li>
  <li>Hai con cùng loài vẫn khác nhau chút ít (tư chất cá thể), nên bắt thêm con cùng loài cũng có ích.</li></ul>`],
 ["🎯","Chiêu thức",()=>`<h3>Đọc nút chiêu</h3>${moveMock()}
  <h3>Chiêu trạng thái <span class="jp">変化</span> làm được gì?</h3><ul class="gd-ul">
  <li><b>Tăng chỉ số mình / giảm chỉ số đối thủ</b>: mỗi bậc khoảng +50% / −33%, cộng dồn tối đa ±6 bậc. Đổi linh thú là mất hết bậc.</li>
  <li><b>Gây trạng thái</b>: ngủ, tê, độc… (chương sau).</li>
  <li><b>Thời tiết</b> 5 lượt: mưa làm chiêu 水 mạnh, nắng làm chiêu 火 mạnh…</li>
  <li><b>Bảo vệ</b> <span class="jp">守る</span>: chặn mọi đòn trong lượt (dùng liên tiếp dễ hỏng).</li></ul>
  <h3>Chiêu đặc biệt nên biết</h3><ul class="gd-ul">
  <li><span class="jp">とんぼ返り・一撃離脱・引き潮</span>: đánh xong <b>đổi</b> sang con khác.</li>
  <li><span class="jp">突風・雄叫び</span>: <b>thổi bay</b> đối thủ (hoang thì bỏ chạy, người giữ đền thì buộc đổi con). <span class="jp">投げ飛ばす</span>: đánh rồi hất văng.</li>
  <li><span class="jp">返し技・鏡返し・倍返し</span>: <b>phản đòn</b>, trả lại gấp đôi sát thương vừa nhận. Nhìn dòng "Sắp dùng": nếu đối thủ sắp phản đòn Vật lý, hãy dùng chiêu Đặc biệt hoặc chiêu trạng thái.</li>
  <li><span class="jp">嘲る</span>: <b>chế nhạo</b>, 3 lượt đối thủ chỉ dùng được chiêu gây sát thương.</li>
  <li><span class="jp">恩返し</span>: càng <b>thân thiết</b> càng mạnh.</li>
  <li>Chiêu "đánh trước" luôn ra đòn trước; chiêu "tích lực" mất 1 lượt chuẩn bị; chiêu "nghỉ" đánh xong phải nghỉ 1 lượt.</li></ul>`],
 ["🤕","Trạng thái & thời tiết",()=>`<h3>Trạng thái xấu</h3><p>Mỗi linh thú chỉ mắc <b>một</b> trạng thái chính tại một lúc (lú lẫn có thể đi kèm). Trạng thái tên là từ tiếng Nhật, học luôn nhé:</p>
  <table class="gd-tb"><tr><th>Trạng thái</th><th>Tác dụng</th></tr>${STL.map(([k,r,n,d])=>`<tr><td><b class="jp">${k}</b>（${r}）${n}</td><td>${d}</td></tr>`).join("")}</table>
  <ul class="gd-ul"><li>Chữa: <span class="jp">薬</span> thuốc hồi máu và giải trạng thái. Linh thú thân thiết ♥♥♥♥ đôi khi tự giải.</li>
  <li>Miễn nhiễm theo hệ: hệ <span class="jp">火</span> không bị bỏng, <span class="jp">雷</span> không bị tê, <span class="jp">氷</span> không bị đóng băng, <span class="jp">毒</span> và <span class="jp">鋼</span> không bị độc.</li>
  <li>Linh thú đang ngủ, đóng băng, tê hay lú lẫn: <b>trả lời nhanh</b> là vượt qua được.</li></ul>
  <h3>Thời tiết</h3><table class="gd-tb"><tr><td><b class="jp">雨</b>（あめ）Mưa</td><td>chiêu 水 ×1.5, chiêu 火 ×½</td></tr><tr><td><b class="jp">晴れ</b>（はれ）Nắng gắt</td><td>chiêu 火 ×1.5, chiêu 水 ×½</td></tr><tr><td><b class="jp">砂嵐</b>（すなあらし）Bão cát</td><td>trừ máu mọi con không phải hệ 土 / 岩 / 鋼</td></tr><tr><td><b class="jp">雪</b>（ゆき）Tuyết</td><td>hệ 氷 chịu đòn Vật lý tốt hơn</td></tr></table><p class="small muted">Ở 雷山 Núi Sấm, trời luôn mưa lúc vào trận.</p>`],
 ["🌱","Nuôi & tiến hoá",()=>`<h3>Bắt linh thú</h3><ul class="gd-ul">
  <li>Đánh cho máu linh thú hoang xuống thấp (thanh <b>vàng</b> hoặc <b>đỏ</b>), rồi bấm 🎴 <b>Ném bùa</b> và trả lời đúng một câu vừa.</li>
  <li>Đang ngủ hoặc đóng băng ×2, tê / độc ×1.5: <b>dễ bắt hơn</b>. Bùa chuông <span class="jp">鈴</span> ×1.6, bùa vàng ×2.6.</li>
  <li>Đội mang theo tối đa <b>6</b> con, còn lại vào <b>kho</b>. Con trong kho có thể đi làm ở 🏡 Làng.</li></ul>
  <h3>Lớn lên</h3><ul class="gd-ul">
  <li>Lên cấp thì học <b>chiêu mới</b>. Mỗi con dùng tối đa 4 chiêu; thay chiêu ở 👥 Đội & kho.</li>
  <li><span class="jp">飴</span> kẹo chữ: +1 cấp ngay. Nhận 2 viên mỗi ngày khi xong nhiệm vụ học trong sổ.</li>
  <li><b>Thân thiết ♥</b> tăng khi bạn trả lời đúng lúc con đó ra trận, khi thắng và khi ôn bài cùng nó.</li></ul>
  <h3>Tiến hoá <span class="jp">進化</span></h3><table class="gd-tb"><tr><th>Điều kiện</th><th>Cách đạt</th></tr>
  <tr><td>Đủ cấp</td><td>lên tới cấp ghi trong 👥 Đội & kho</td></tr><tr><td>Ban ngày / ban đêm</td><td>đủ cấp và đang đúng giờ (đêm là sau 18h)</td></tr><tr><td><span class="jp">進化の石</span> Đá tiến hoá</td><td>đủ cấp rồi dùng đá (nhận khi thắng người giữ đền lần đầu, chuỗi đúng 20, trứng nở)</td></tr><tr><td>Thân thiết ♥♥♥</td><td>đủ cấp và thân thiết từ 160/255</td></tr><tr><td>Nhiều nhánh</td><td>game hỏi bạn muốn tiến hoá thành dạng nào</td></tr></table>
  <h3>Thêm</h3><ul class="gd-ul"><li>🥚 <b>Trứng</b>: nở sau 30 câu đúng trong trận, ra con có tư chất tốt và thân thiết sẵn.</li><li>✦ <b>Màu hiếm</b>: rất hiếm gặp, chuỗi trả lời đúng càng dài càng dễ gặp.</li><li>🎨 Bạn có thể <b>tự vẽ linh thú</b> và thêm vào game.</li></ul>`],
 ["🤝","Bạn & linh thú cùng học",()=>`<h3>Cùng chiến đấu</h3><ul class="gd-ul">
  <li><b class="jp">絆</b>（きずな）<b>thanh gắn kết</b>: trả lời đúng +20 (nhanh +30), sai vẫn +8.</li>
  <li>Từ 30 điểm: bấm <b>💡 Nhờ linh thú gợi ý</b> trong câu hỏi, nó loại bớt 2 đáp án sai (đổi lại không được tính là trả lời nhanh).</li>
  <li>Đầy 100: bấm <b>✨ Hợp lực</b> <span class="jp">合わせ技</span>, trả lời câu khó hơn một bậc. Đúng thì chiêu ×1.5 và chắc chắn trúng; sai thì linh thú vẫn tự ra đòn bình thường.</li>
  <li>Linh thú thân thiết đôi khi <b>vẫn gắng ra đòn</b> (sức ½) dù bạn trả lời sai, có khi trụ lại 1 máu vì bạn.</li></ul>
  <h3>Câu hỏi hợp với bạn</h3><ul class="gd-ul">
  <li>Game ưu tiên <b>từ bạn hay sai</b> (cả trong game lẫn phần luyện chính), từ đến hạn ôn, dạng bài bạn còn yếu và ngữ pháp của tuần đang học.</li>
  <li>Chế độ <b>Tự điều chỉnh</b>: đúng ít thì câu dễ hơn một bậc, đúng nhiều thì thỉnh thoảng có <b>câu vượt cấp</b> (sát thương ×1.2). Sai 2 câu liền thì có câu gỡ và linh thú nhắc lại đúng từ bạn vừa sai.</li>
  <li>Trả lời đúng một từ bạn từng sai là <b>sửa được điểm yếu</b>. Sửa đủ 6 từ: lần gặp tới là <b>linh thú hiếm, màu lạ</b> ✦.</li>
  <li>Sau trận: <b>🔁 Ôn lại cùng linh thú</b> các từ vừa sai, đúng thì linh thú nhận kinh nghiệm và thân thiết.</li></ul>
  <p class="gd-tip">Mỗi câu bạn trả lời trong game cũng được ghi vào sổ như khi học: từ sai sẽ quay lại đúng lúc để bạn nhớ lâu.</p>`],
 ["🗺","Hành trình",()=>`<h3>7 vùng đất</h3><table class="gd-tb"><tr><th>Vùng</th><th>Linh thú</th><th>Câu hỏi</th></tr>${(G.AREA||[]).map(a=>`<tr><td><b class="jp">${a.jp}</b> ${H(a.n)}</td><td>Lv ${a.L[0]}–${a.L[1]}</td><td>${a.src.toUpperCase()}</td></tr>`).join("")}</table>
  <ul class="gd-ul"><li>Mỗi vùng có <b>người giữ đền</b>. Thắng lần đầu nhận <b>huy hiệu</b>, kẹo, bùa, đá tiến hoá và mở vùng tiếp theo. Truyện có 8 chương, ô "Việc tiếp theo" trong sảnh luôn chỉ bạn nên làm gì.</li>
  <li><b>Ban đêm</b> (sau 18h) có linh thú khác xuất hiện.</li>
  <li>♨ <b>Suối nước nóng</b> trong mỗi vùng: hồi đầy máu cả đội, miễn phí.</li>
  <li>🏡 <b>Làng</b>: giao việc cho linh thú trong kho để thu hoạch đồ theo thời gian thật; học trong sổ thì làng làm nhanh hơn.</li>
  <li>🛍 <b>Cửa hàng</b>: mua bùa, thuốc bằng xu kiếm được khi học trong sổ.</li>
  <li><span class="jp">登竜門</span> <b>Vượt Vũ Môn</b>: chế độ thử thách 50 đợt. Chọn đội khởi đầu từ những con đã bắt, sau mỗi đợt chọn 1 trong 3 phần thưởng, cứ 10 đợt có boss.</li>
  <li>🔄 <b>Chơi lại từ đầu</b> (cuối sảnh) nếu muốn chọn linh thú khởi đầu khác; sổ linh thú và hình tự vẽ vẫn giữ.</li></ul>`],
 ["💡","Mẹo người mới",()=>`<h3>10 mẹo để chơi vui và học nhiều</h3><ol class="gd-ol">
  <li>Đọc dòng <b>"Sắp dùng"</b> của đối thủ trước khi chọn chiêu.</li>
  <li>Ưu tiên chiêu có nhãn <b>×2</b>; tránh chiêu ×½ và ×0.</li>
  <li><b>Trả lời nhanh</b> = chắc trúng + chí mạng. Đọc kỹ nhưng đừng chần chừ.</li>
  <li>Gặp câu khó? Dùng chiêu sức thấp hơn để được câu dễ hơn, hoặc nhờ 💡 gợi ý.</li>
  <li>Giữ đội <b>3 hệ khác nhau</b> và luyện đều, đừng chỉ nuôi một con.</li>
  <li>Muốn bắt: hạ máu xuống vàng/đỏ, cho nó ngủ hoặc tê rồi mới ném bùa.</li>
  <li>Hết máu nhiều? Ghé ♨ suối nước nóng trước khi thách đấu.</li>
  <li>Thua người giữ đền: luyện thêm vài trận hoang, lần sau họ còn nương tay hơn.</li>
  <li>Sau trận bấm <b>🔁 Ôn lại</b>: vừa nhớ từ vừa được kinh nghiệm.</li>
  <li>Xong nhiệm vụ học mỗi ngày trong sổ để nhận kẹo và bùa miễn phí.</li></ol>`],
 ["📖","Từ điển",()=>`<h3>Thuật ngữ trong game</h3><table class="gd-tb"><tr><th>Trong game</th><th>Tiếng Nhật</th><th>Nghĩa</th></tr>${GLOS.map(([a,b,c])=>`<tr><td><b>${a}</b></td><td class="jp">${b}</td><td>${c}</td></tr>`).join("")}</table>`],
 ["📝","Kiểm tra nhanh",()=>quizHTML()]];

/* ---------- bài kiểm tra ---------- */
const QZ=[["Muốn linh thú ra đòn, bạn phải làm gì?","Chọn chiêu rồi trả lời đúng câu tiếng Nhật",["Bấm nút chiêu thật nhiều lần","Chờ đối thủ đánh trước","Dùng thuốc trước mỗi đòn"]],
 ["Chiêu hệ 水 Thủy (nước) đánh vào linh thú hệ 火 Hỏa (lửa) thì sao?","×2 — hiệu quả tuyệt vời",["×½ — bị kháng","×0 — không có tác dụng","×1 — bình thường"]],
 ["Trả lời nhanh (trong 1/3 thời gian đầu) có lợi gì?","Chắc chắn trúng và chí mạng",["Được thêm xu","Linh thú lên cấp ngay","Đối thủ mất lượt"]],
 ["Khi nào nên ném bùa để bắt?","Khi máu linh thú hoang còn thấp hoặc nó đang ngủ / tê",["Ngay lượt đầu tiên","Khi đấu với người giữ đền","Khi linh thú của bạn sắp kiệt sức"]],
 ["Chiêu 物理 Vật lý dựa vào chỉ số nào để gây sát thương?","Công (đối thủ đỡ bằng Thủ)",["Công ĐB (đối thủ đỡ bằng Thủ ĐB)","Tốc","Máu"]],
 ["Chiêu hệ 雷 Lôi (điện) đánh vào linh thú hệ 土 Thổ (đất) thì sao?","×0 — không có tác dụng",["×2 — hiệu quả tuyệt vời","×4","×1 — bình thường"]],
 ["Thanh 絆 đầy thì làm được gì?","Hợp lực: câu khó hơn, đúng thì chiêu ×1.5 và chắc trúng",["Bắt chắc chắn được linh thú hoang","Hồi đầy máu cả đội","Đổi linh thú không mất lượt"]],
 ["Thua người giữ đền thì sao?","Không mất gì; đội được hồi máu và lần sau họ nương tay hơn",["Mất hết linh thú","Mất huy hiệu đã có","Phải chơi lại từ đầu"]]];
function quizHTML(){ const l=G.LS(); if(!ST.qz) ST.qz={i:0,ok:0,ord:shuf(QZ.map((x,i)=>i)),pick:null,opts:null};
  const z=ST.qz; if(z.i>=z.ord.length){ const pass=z.ok>=6; let gift="";
    if(pass&&!l.gq){ l.gq=1; l.bag.fuda=(l.bag.fuda||0)+5; l.bag.suzu=(l.bag.suzu||0)+1; l.bag.ame=(l.bag.ame||0)+1; G.save(); gift=`<p class="gd-gift">🎁 Quà người mới: 5 <span class="jp">お札</span> bùa giấy, 1 <span class="jp">鈴</span> bùa chuông, 1 <span class="jp">飴</span> kẹo chữ đã vào túi!</p>` }
    return `<h3>Kết quả: ${z.ok}/${z.ord.length}</h3>${pass?`<p>Tuyệt! Bạn đã nắm được cách chơi.</p>${gift||(l.gq?`<p class="small muted">(Quà người mới chỉ nhận một lần, bạn đã nhận rồi.)</p>`:"")}`:`<p>Gần được rồi! Cần đúng từ 6/8. Xem lại các chương rồi làm lại nhé.</p>`}<div class="gd-nav"><button type="button" class="v18-btn2" data-v18="ltgqr">Làm lại</button><button type="button" class="v18-btn2 buy" data-v18="ltgo" data-s="lt">Vào chơi thôi!</button></div>` }
  const q=QZ[z.ord[z.i]]; if(!z.opts) z.opts=shuf([q[1]].concat(q[2]));
  return `<h3>Câu ${z.i+1}/${z.ord.length}</h3><p class="gd-q">${H(q[0])}</p><div class="gd-qo">${z.opts.map((o,j)=>`<button type="button" class="${z.pick==null?"":o===q[1]?"ok":j===z.pick?"bad":""}" data-v18="ltgqa" data-j="${j}" ${z.pick==null?"":"disabled"}>${H(o)}</button>`).join("")}</div>
  ${z.pick!=null?`<p class="${z.opts[z.pick]===q[1]?"up":"dn"}"><b>${z.opts[z.pick]===q[1]?"Đúng rồi!":"Chưa đúng."}</b> Đáp án: ${H(q[1])}.</p><div class="gd-nav"><button type="button" class="v18-btn2 buy" data-v18="ltgqn">${z.i+1<z.ord.length?"Câu tiếp":"Xem kết quả"}</button></div>`:""}
  <p class="small muted">Đúng từ 6/8 câu: nhận quà người mới (một lần).${l.gq?" Bạn đã nhận quà rồi.":""}</p>` }
V.act("ltgqa",b=>{ const z=ST.qz; if(!z||z.pick!=null) return; z.pick=+b.dataset.j; const q=QZ[z.ord[z.i]]; if(z.opts[z.pick]===q[1]){ z.ok++; safe(()=>V.sfx.ok()) } else safe(()=>V.sfx.bad()); V.show("ltguide") });
V.act("ltgqn",()=>{ const z=ST.qz; if(!z) return; z.i++; z.pick=null; z.opts=null; V.show("ltguide") });
V.act("ltgqr",()=>{ ST.qz=null; V.show("ltguide") });

/* ---------- màn hướng dẫn ---------- */
V.screen("ltguide",function(m,arg){ if(arg!=null&&!isNaN(+arg)) ST.ch=+arg; const l=G.LS(); if(arg==null&&typeof l.gch==="number") ST.ch=l.gch; ST.ch=Math.max(0,Math.min(CH.length-1,ST.ch|0));
  V.title(`<span class="jp">言霊の森</span> Hướng dẫn chơi`); const c=CH[ST.ch];
  m.innerHTML=`<div class="v18-wrap lt-wrap gd"><div class="gd-tabs">${CH.map(([i,t],k)=>`<button type="button" class="gd-tab${k===ST.ch?" on":""}${(l.gseen||[]).includes(k)?" seen":""}" data-v18="ltgch" data-k="${k}"><span>${i}</span>${t}</button>`).join("")}</div>
  <div class="gd-body"><div class="gd-h"><span class="gd-i">${c[0]}</span><div><small>Chương ${ST.ch+1}/${CH.length}</small><h2>${c[1]}</h2></div></div>${safe(c[2],"<p>Không tải được chương này.</p>")}</div>
  <div class="gd-nav">${ST.ch>0?`<button type="button" class="v18-btn2" data-v18="ltgch" data-k="${ST.ch-1}">← ${CH[ST.ch-1][1]}</button>`:""}<span class="gd-sp"></span>${ST.ch<CH.length-1?`<button type="button" class="v18-btn2 buy" data-v18="ltgch" data-k="${ST.ch+1}">${CH[ST.ch+1][1]} →</button>`:""}</div>
  <p class="small muted gd-foot">Cần tra cứu chi tiết hơn? <button type="button" class="gd-link" data-v18="ltgo" data-s="lthelp">📚 Bảng tra cứu đầy đủ</button> · <button type="button" class="gd-link" data-v18="ltgo" data-s="lt">Về sảnh</button></p></div>`;
  l.gch=ST.ch; l.gseen=[...new Set((l.gseen||[]).concat(ST.ch))]; safe(()=>G.save()) });
V.screen("ltguideBack",()=>V.show("lt"));
V.act("ltgch",b=>{ ST.ch=+b.dataset.k; V.show("ltguide",ST.ch); const r=document.querySelector("#v18"); safe(()=>{ (r&&r.querySelector(".v18-body")||r||document.documentElement).scrollTop=0; window.scrollTo(0,0) }) });

/* ---------- giao diện ---------- */
const css=document.createElement("style"); css.textContent=`
.gd-tabs{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 10px}.gd-tab{display:flex;align-items:center;gap:4px;padding:5px 9px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:12px;cursor:pointer}
.gd-tab.seen{border-color:rgba(126,224,195,.45)}.gd-tab.on{background:#ffd27a;color:#2a1d00;border-color:#ffd27a;font-weight:700}
.gd-body{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);line-height:1.6}
.gd-body h3{margin:14px 0 6px;font-size:15px;color:#ffd27a}.gd-h{display:flex;align-items:center;gap:10px}.gd-h h2{margin:0;font-size:20px}.gd-h small{opacity:.7}.gd-i{font-size:30px}
.gd-tip{padding:8px 12px;border-radius:12px;background:rgba(126,224,195,.12);border:1px solid rgba(126,224,195,.35);font-size:13px}
.gd-flow{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:10px 0}.gd-step{display:flex;flex-direction:column;align-items:center;text-align:center;width:104px;padding:8px 4px;border-radius:12px;background:rgba(255,255,255,.07)}
.gd-step>span{font-size:24px}.gd-step small{font-size:11px;opacity:.8;line-height:1.3}.gd-arr{opacity:.6}
.gd-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin:10px 0}.gd-3>div{padding:10px;border-radius:12px;background:rgba(255,210,122,.1);border:1px solid rgba(255,210,122,.3);display:flex;flex-direction:column;gap:4px}.gd-3 small{opacity:.85}
.gd-mock{border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.15);margin:8px 0}.gd-scn{position:relative;height:200px;background:linear-gradient(#3b4a7a,#26304f)}
.gd-hud{position:absolute;width:46%;max-width:240px;padding:6px 9px;border-radius:10px;background:#fbfaff;color:#222;font-size:12px;line-height:1.4}.gd-hud.foe{left:10px;top:10px}.gd-hud.me{right:10px;bottom:10px}
.gd-hp{height:6px;border-radius:4px;background:#ddd;overflow:hidden;margin:3px 0}.gd-hp b{display:block;height:100%;background:#3cb371}.gd-chip{display:inline-block;padding:0 5px;border-radius:5px;background:#fff1c9;font-size:10px}.gd-chip.up{background:#2f9e44;color:#fff}
.gd-int{font-size:11px;border-top:1px dashed #ccc;padding-top:2px}.gd-hrt{color:#e64980;font-size:10px}.gd-kz{display:flex;align-items:center;gap:4px;font-size:11px}.gd-kz span{color:#d9467a;font-weight:700}.gd-kz i{flex:1;height:6px;border-radius:4px;background:#ddd;overflow:hidden;display:block}.gd-kz i b{display:block;height:100%;width:60%;background:linear-gradient(90deg,#ff9ec7,#ffd27a)}
.gd-menu{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:6px;background:#1b2140}.gd-menu span{padding:6px;border-radius:8px;text-align:center;background:#2e3770;font-size:12px}.gd-menu .big{background:#e8590c;color:#fff}.gd-menu .kz{background:linear-gradient(135deg,#ff8fb8,#ffcf6b);color:#3a1d2c}
.gd-n{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#e8590c;color:#fff;font-style:normal;font-size:10px;font-weight:700;margin:0 2px;vertical-align:middle}
.gd-legend{font-size:13px;padding-left:22px}.gd-legend li::marker{color:#ff8a3d;font-weight:700}
.gd-mvwrap{margin:8px 0}.gd-mv{position:relative;max-width:330px;padding:8px 10px;border-radius:12px;border:2px solid var(--c);background:#232b55;display:flex;flex-direction:column;gap:1px}.gd-mv>b{font-size:17px}.gd-mv small{opacity:.7}.gd-mv em{font-style:normal;font-size:11px;opacity:.9}.gd-cat{padding:0 4px;border-radius:4px;background:#1c7ed6;color:#fff;font-size:10px}
.gd-pp{position:absolute;right:8px;bottom:6px;font-size:10px;font-weight:700}.gd-x2{position:absolute;right:8px;top:6px;font-style:normal;background:#e03131;color:#fff;border-radius:6px;padding:0 5px;font-size:11px;font-weight:700}
.gd-ol,.gd-ul{padding-left:20px;font-size:13.5px}.gd-ol li,.gd-ul li{margin:3px 0}
.gd-tb{width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0}.gd-tb th,.gd-tb td{padding:5px 7px;border-bottom:1px solid rgba(255,255,255,.1);text-align:left;vertical-align:top}.gd-tb th{color:#ffd27a;font-weight:600}
.gd-tri{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0;font-size:13px}.gd-tri>b{opacity:.75;font-weight:400}.gd-tri>b::after{content:" →"}
.gd-lab{padding:10px;border-radius:12px;background:rgba(0,0,0,.18)}.gd-tys{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px}.gd-ty{padding:2px;border-radius:8px;border:2px solid transparent;background:none;cursor:pointer;opacity:.6}.gd-ty.on{border-color:#ffd27a;opacity:1}
.gd-res{font-size:13px;margin:4px 0 10px;display:flex;flex-direction:column;gap:3px}.gd-res.big{font-size:14px;padding:8px;border-radius:10px;background:rgba(255,255,255,.07);display:block}.gd .up{color:#8ce99a}.gd .dn{color:#ffa8a8}
.gd-nav{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.gd-sp{flex:1}.gd-foot{margin-top:8px}.gd-link{background:none;border:none;color:#ffd27a;text-decoration:underline;cursor:pointer;font:inherit;padding:0}
.gd-q{font-size:15px;font-weight:600}.gd-qo{display:grid;gap:6px}.gd-qo button{text-align:left;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;font:inherit;cursor:pointer}.gd-qo button.ok{background:#2b8a3e;border-color:#69db7c}.gd-qo button.bad{background:#a61e4d;border-color:#ff8787}
.gd-gift{padding:8px 12px;border-radius:12px;background:rgba(255,210,122,.15);border:1px solid rgba(255,210,122,.5)}
.gd-tymap{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px 10px;font-size:12.5px;margin:4px 0 8px}
.lt-guidecta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 10px;padding:8px 12px;border-radius:12px;background:rgba(255,210,122,.12);border:1px solid rgba(255,210,122,.45)}`;
document.head.appendChild(css);
window.LTGUIDE={open:k=>V.show("ltguide",k)};
})();
