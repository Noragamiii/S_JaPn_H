/* Sổ luyện N3 — v41: Tháp Bài bằng khối 3D và ba cách học thêm (window.THAP41)
   Hình: dựng khối và kết xuất riêng cho sổ bằng Blender (data/thap3).
   名   tên quái vừa hạ: nghĩa → cách đọc → tự gọi tên, đúng 3 lần thì thuộc
   話   chuyện kể bên lửa trại: mỗi lần dừng chân một đoạn 3 câu, nghe, đọc, rồi trả lời
   敵   đọc câu tả đòn sắp tới của địch để chọn cách đỡ (câu ở data/v39-truyen.js) */
(function(){
"use strict";
const U=window.G2U; if(!U) return; const D=()=>window.TRUYEN||{Y:[],T:[]};
const H=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuf=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const rb=s=>H(s).replace(/\[([^\[\]|]+)\|([^\[\]]+)\]/g,(m,k,r)=>`<ruby>${k}<rt>${r}</rt></ruby>`), tron=s=>String(s).replace(/\[([^\[\]|]+)\|[^\[\]]+\]/g,"$1"), doc=s=>String(s).replace(/\[[^\[\]|]+\|([^\[\]]+)\]/g,"$1");

/* ---------- tên quái là từ thật: cách nhớ + một câu có hoàn cảnh ---------- */
const TEN={
 slime:["沼 (ぬま) đầm lầy + 怪物 (かいぶつ) quái vật","この[沼|ぬま]は[深|ふか]いから、[入|はい]ってはいけない。","Đầm này sâu lắm, không được xuống."],
 kingslime:["沼 đầm lầy + 王 (おう) vua. 王様 là nhà vua","[王様|おうさま]はとても[怒|おこ]っている。","Nhà vua đang rất giận."],
 shroom:["毒 (どく) độc + きのこ nấm","この[山|やま]には[毒|どく]きのこがあるから、[食|た]べないで。","Núi này có nấm độc, đừng ăn nhé."],
 bat:["Hay viết katakana コウモリ. 蝙蝠傘 là cái ô đen, xoè ra như cánh dơi","[夜|よる]になると、こうもりが[飛|と]び[始|はじ]める。","Trời tối là dơi bắt đầu bay."],
 frog:["蛙 (かえる) ếch + 侍 (さむらい) võ sĩ","[雨|あめ]の[日|ひ]は[蛙|かえる]の[声|こえ]がよく[聞|き]こえる。","Ngày mưa nghe rõ tiếng ếch."],
 wisp:["幽 mờ ảo + 霊 (れい) linh hồn","[古|ふる]い[病院|びょういん]に[幽霊|ゆうれい]が[出|で]るそうだ。","Nghe nói bệnh viện cũ có ma."],
 kappa:["河 (かわ) sông + 童 trẻ con: đứa trẻ sống dưới sông, đầu đội đĩa nước, mê dưa chuột","[河童|かっぱ]はきゅうりが[大好|だいす]きだ。","Kappa mê dưa chuột lắm."],
 goblin:["小 (こ) nhỏ + 鬼 (おに) quỷ","[鬼|おに]は[外|そと]、[福|ふく]は[内|うち]！","Quỷ ra ngoài, phúc vào nhà! (câu hô ngày Setsubun)"],
 rat:["鼠 hay viết ねずみ. Tuổi Tý là ねずみ年","[台所|だいどころ]にねずみが[出|で]た。","Có chuột trong bếp."],
 boar:["猪 (いのしし) lợn rừng. Người Nhật lấy 猪 cho tuổi Hợi","[山道|やまみち]で[猪|いのしし]に[会|あ]ったら、[走|はし]って[逃|に]げないで。","Gặp lợn rừng trên đường núi thì đừng bỏ chạy."],
 wolf:["狼 = bộ khuyển 犭 + 良","[日本|にほん]の[狼|おおかみ]は、もういないと[言|い]われている。","Người ta nói sói Nhật Bản không còn nữa."],
 silverwolf:["銀 (ぎん) bạc + 狼 đọc âm Hán là ろう","[銀色|ぎんいろ]の[毛|け]が[光|ひか]っている。","Bộ lông màu bạc lấp lánh."],
 hornet:["雀 (すずめ) chim sẻ + 蜂 (はち) ong: con ong to như chim sẻ","[蜂|はち]に[刺|さ]されて、[腕|うで]が[腫|は]れた。","Bị ong đốt, tay sưng lên."],
 croc:["鰐: bộ cá 魚. Hay viết ワニ","この[川|かわ]には[鰐|わに]がいるから、[泳|およ]がないでください。","Sông này có cá sấu, xin đừng bơi."],
 cat:["化ける (ばける) biến hình + 猫 (ねこ) mèo","[狐|きつね]は[人|ひと]に[化|ば]けると[言|い]われる。","Người ta bảo cáo biến được thành người."],
 golem:["岩 (いわ) đá tảng + 巨人 (きょじん) người khổng lồ","[大|おお]きな[岩|いわ]が[道|みち]をふさいでいる。","Tảng đá lớn đang chắn đường."],
 spider:["大 (おお) lớn + 蜘蛛 (くも) nhện. Cùng âm với 雲 (くも) mây","[壁|かべ]に[蜘蛛|くも]がいる！","Có con nhện trên tường!"],
 jinn:["雷 (らい) sấm + 神 (じん) thần. 雷 đứng một mình đọc là かみなり","[近|ちか]くに[雷|かみなり]が[落|お]ちた。","Sét đánh ngay gần."],
 skeleton:["骸 hài cốt + 骨 (こつ) xương. 骨 đứng một mình đọc là ほね","[転|ころ]んで[骨|ほね]を[折|お]ってしまった。","Tôi ngã gãy xương mất rồi."],
 scorpion:["蠍 hay viết サソリ. Cung Bọ Cạp là さそり座","[私|わたし]はさそり[座|ざ]です。","Tôi cung Bọ Cạp."],
 mummy:["Từ tiếng Bồ Đào Nha mirra, nên viết katakana","[博物館|はくぶつかん]でミイラを[見|み]た。","Tôi xem xác ướp ở viện bảo tàng."],
 ghoul:["唐傘 (からかさ) ô giấy + お化け (おばけ) ma","[傘|かさ]を[電車|でんしゃ]に[忘|わす]れてしまった。","Tôi để quên ô trên tàu."],
 salamander:["火 (ひ) lửa + 鳥 (とり) chim","[鳥|とり]が[窓|まど]から[飛|と]んで[行|い]った。","Con chim bay ra khỏi cửa sổ."],
 wyvern:["飛 (ひ) bay + 竜 (りゅう) rồng. 飛行機 cũng có 飛","[飛行機|ひこうき]が[遅|おく]れて、[会議|かいぎ]に[間|ま]に[合|あ]わなかった。","Máy bay trễ nên không kịp họp."],
 darkknight:["鎧 (よろい) áo giáp + 武者 (むしゃ) võ sĩ","[博物館|はくぶつかん]に[侍|さむらい]の[鎧|よろい]が[飾|かざ]ってある。","Viện bảo tàng có trưng bộ giáp samurai."],
 lavagolem:["溶岩 (ようがん) dung nham: 溶 tan chảy + 岩 đá","[氷|こおり]が[溶|と]けて、[水|みず]になった。","Đá tan thành nước."],
 tengu:["天 (てん) trời + 狗 chó. 天狗になる là vênh váo, tự phụ","[試験|しけん]で[一番|いちばん]になって、[天狗|てんぐ]になっている。","Đứng nhất kỳ thi nên nó đang vênh lắm."],
 rider:["輪 (わ) bánh xe, vòng + 入道 sư đầu trọc","[指輪|ゆびわ]をなくしてしまった。","Tôi làm mất nhẫn rồi."],
 yeti:["雪 (ゆき) tuyết + 男 (おとこ) đàn ông","[雪|ゆき]で[電車|でんしゃ]が[止|と]まった。","Tàu dừng vì tuyết."],
 spectre:["亡霊 (ぼうれい) vong hồn + 武者 võ sĩ. 亡 cũng có trong 亡くなる (qua đời)","[祖父|そふ]は[去年|きょねん][亡|な]くなった。","Ông tôi mất năm ngoái."],
 dragon:["火 (か) lửa + 竜 (りゅう) rồng. 火 đọc か như trong 火曜日","[火事|かじ]だ！ [早|はや]く[逃|に]げて！","Cháy! Chạy mau!"]};
const TK=Object.keys(TEN).filter(k=>U.TM[k]);
/* câu hỏi tên: bậc 0 nhìn chữ có cách đọc → nghĩa; bậc 1 nhìn chữ → cách đọc; bậc 2 nhìn hình và nghĩa → chữ */
function tenQ(k,s){ const M=U.TM[k]; if(!M||!TEN[k]) return null; const kata=M.r===M.jp||!/[一-鿿]/.test(M.jp); if(s===1&&kata) s=2; const ot=shuf(TK.filter(x=>x!==k)); const g=TEN[k];
  const info=`<b class="jp t41-n">${H(M.jp)}</b> <span class="jp">${H(M.r)}</span> · ${H(M.vi)}<br>${H(g[0])}<div class="t41-vd jp">${rb(g[1])}</div><small>${H(g[2])}</small>`;
  const mk=(label,prompt,ok,L,f)=>{ const op=shuf([ok].concat(L.slice(0,3))); return {label,prompt,opts:op.map(f),ans:op.indexOf(ok),info,say:M.r,sp:k,s} };
  if(s===0) return mk("Tên con vừa hạ nghĩa là gì?",M.r===M.jp?H(M.jp):`<ruby>${H(M.jp)}<rt>${H(M.r)}</rt></ruby>`,M.vi,[...new Set(ot.map(x=>U.TM[x].vi))],x=>H(x));
  if(s===1){ const d=ot.map(x=>U.TM[x]).filter(x=>x.r!==x.jp).sort((a,b)=>Math.abs(a.r.length-M.r.length)-Math.abs(b.r.length-M.r.length)); return mk(`Đọc tên nó thế nào? (${M.vi})`,H(M.jp),M.r,shuf(d.slice(0,6)).map(x=>x.r),x=>`<span class="jp">${H(x)}</span>`) }
  return mk("Gọi tên nó bằng tiếng Nhật",`<small class="t41-vi">${H(M.vi)}</small>`,M.jp,ot.map(x=>U.TM[x].jp),x=>`<span class="jp">${H(x)}</span>`) }

/* ---------- đọc ý địch để đỡ đòn ---------- */
const NE={nhay:["跳ぶ","nhảy lên","↑"],cui:["しゃがむ","cúi xuống","↓"],lui:["下がる","lùi lại","←"],ne:["よける","né sang bên","↔"],do:["受け止める","đứng đỡ","◆"],ap:["近づく","áp sát","→"]};
const XA={nhay:["ap","do","cui"],cui:["nhay","ap","do"],lui:["ap","do","cui"],ne:["do","ap","cui"],do:["ap","nhay","ne"],ap:["lui","do","cui"]}; let gd=[];
/* K: sổ nhớ của riêng Tháp Bài {i:[gặp,đúng]}; câu đúng từ 2 lần thì bỏ furigana */
function yQ(K){ if(!D().Y.length) return null; const n=i=>K[i]||[0,0]; const L=D().Y.map((y,i)=>i).filter(i=>!gd.includes(i)); L.sort((a,b)=>(n(a)[1]-n(b)[1])+(Math.random()-.5)*1.6); const i=L[0]; gd.unshift(i); gd.length=Math.min(gd.length,10); const [k,jp,vi]=D().Y[i], op=shuf([k].concat(shuf(XA[k]).slice(0,2))), quen=n(i)[1]>=2;
  return {yd:i,label:"Nó định làm gì?",prompt:`<div class="k8-sen jp hc-y">${quen?H(tron(jp)):rb(jp)}</div>`,opts:op.map(x=>`<span class="hc-ne"><i>${NE[x][2]}</i><b class="jp">${NE[x][0]}</b><small>${NE[x][1]}</small></span>`),ans:op.indexOf(k),info:`<span class="jp">${rb(jp)}</span><br>${H(vi)} → <b class="jp">${NE[k][0]}</b> ${NE[k][1]}`,say:tron(jp),extra:3,xong:ok=>{ const c=K[i]||(K[i]=[0,0]); c[0]++; c[1]=ok?c[1]+1:Math.max(0,c[1]-1) }} }

/* ---------- chuyện kể bên lửa trại ---------- */
const PH=3; /* số câu mỗi đoạn */
const doan=(t,p)=>D().T[t].d.slice(p*PH,p*PH+PH), soDoan=t=>Math.ceil(D().T[t].d.length/PH);
const info=w=>{ try{ const o=window.KT&&KT.info(w); return o&&o.vi?o:null }catch(e){ return null } };
/* từ khoá có mặt trong đoạn (so theo phần thân, để bắt cả dạng đã chia) */
function tuDoan(t,p){ const tx=doan(t,p).map(x=>tron(x[0])).join(" "); return D().T[t].tu.filter(w=>{ const g=/[ぁ-ん]$/.test(w)&&w.length>1&&/[一-鿿]/.test(w)?w.replace(/[ぁ-ん]+$/,""):w; return tx.includes(g) }).map(info).filter(Boolean) }
function hoiDoan(t,p){ const T=D().T[t], L=doan(t,p), out=[]; if(p===soDoan(t)-1&&T.q&&T.q.length){ T.q.forEach(([jp,vi,ok,a,b])=>{ const op=shuf([ok,a,b]); out.push({label:vi,prompt:`<div class="k8-sen jp">${rb(jp)}</div>`,opts:op.map(x=>`<span class="jp">${rb(x)}</span>`),ans:op.indexOf(ok),info:`<span class="jp">${rb(jp)}</span> → <b class="jp">${rb(ok)}</b>`,say:tron(ok)}) }); return out }
  const c=L[Math.floor(Math.random()*L.length)], op=shuf([c].concat(shuf(L.filter(x=>x!==c)).slice(0,2))); out.push({label:"Nghe lại một câu trong đoạn. Câu đó nói gì?",auto:1,prompt:`<button type="button" class="g2-btn t41-loa" data-v18="g2trnghe">🔊 Nghe lại</button>`,opts:op.map(x=>H(x[1])),ans:op.indexOf(c),info:`<span class="jp">${rb(c[0])}</span><br>${H(c[1])}`,say:tron(c[0])});
  const W=tuDoan(t,p).filter(o=>L.some(x=>tron(x[0]).includes(o.b))); if(W.length){ const o=W[Math.floor(Math.random()*W.length)], cau=L.find(x=>tron(x[0]).includes(o.b)), kh=D().T[t].tu.map(info).filter(x=>x&&x.b!==o.b&&x.vi!==o.vi); if(kh.length>=2){ const q=shuf([o].concat(shuf(kh).slice(0,2))); const ch=tron(cau[0]).replace(o.b,"＿＿＿"); out.push({label:"Điền từ còn thiếu",key:o.w,prompt:`<div class="k8-sen jp">${H(ch)}</div><div class="k8-dv">${H(cau[1])}</div>`,opts:q.map(x=>`<ruby class="jp">${H(x.b)}<rt>${H(x.r)}</rt></ruby>`),ans:q.indexOf(o),info:`<span class="jp">${rb(cau[0])}</span><br><b class="jp">${H(o.b)}</b> (<span class="jp">${H(o.r)}</span>) ${H(o.vi)}`,say:tron(cau[0])}) } }
  return out }
window.THAP41={TEN,TK,tenQ,yQ,doan,soDoan,tuDoan,hoiDoan,rb,tron,doc,get co(){ return D().T.length>0 },T:()=>D().T};
})();
