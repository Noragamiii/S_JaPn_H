/* Sổ luyện N3 — v25: HÌNH GỢI NHỚ CHỮ HÁN TỰ VẼ (KJART)
   - Thư viện ~115 hình vẽ SVG cho các bộ phận hay gặp (người, cây, mặt trời, nước, lửa, miệng, tay, tim, lời nói…).
     Vẽ bằng nét, không dùng emoji, nên máy nào cũng hiện đúng (Windows cũ không còn ô vuông lỗi).
   - Ghép hình theo cấu tạo chữ trong KX.BY[ch].p: 亻 người + 木 cây → 休 nghỉ ngơi.
   - Kiểm tra emoji máy có vẽ được không (emojiOK); emoji lỗi thì dùng hình tự vẽ thay.
   - Tự chèn khối "Hình gợi nhớ" vào thẻ chữ Hán (.kxcard).
   Hình tự vẽ cho dự án này, dùng tự do trong sổ. */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe=(f,d)=>{ try{ return f() }catch(e){ return d } };
const SK="#ffd8b0";   // màu da
/* ---------- thư viện hình: khoá → [nhãn, nét vẽ trong khung 100×100] ---------- */
const I={
"人":["người",`<circle cx="50" cy="22" r="11" fill="${SK}"/><path d="M50 34v28M50 62l-16 26M50 62l16 26M50 42l-18 14M50 42l18 14"/>`],
"大":["người dang tay: to lớn",`<circle cx="50" cy="20" r="11" fill="${SK}"/><path d="M12 44h76M50 32v28M50 60l-22 30M50 60l22 30"/>`],
"立":["người đứng trên đất",`<circle cx="50" cy="18" r="10" fill="${SK}"/><path d="M50 29v32M50 61l-13 22M50 61l13 22M32 40h36"/><path d="M12 88h76" stroke="#8d6e63" stroke-width="7"/>`],
"女":["người phụ nữ",`<circle cx="50" cy="20" r="11" fill="${SK}"/><path d="M50 32L24 84h52z" fill="#ff8fab"/><path d="M34 50h32"/><path d="M39 12q11-10 22 0" stroke="#343a40" stroke-width="6"/>`],
"子":["đứa trẻ quấn tã",`<circle cx="50" cy="24" r="14" fill="${SK}"/><path d="M36 44h28l-6 42H42z" fill="#a5d8ff"/><path d="M26 52l48-6"/>`],
"儿":["đôi chân người",`<path d="M42 18q0 34-24 70M58 18v52q0 16 24 18"/>`],
"夫":["người đàn ông cài trâm",`<circle cx="50" cy="26" r="11" fill="${SK}"/><path d="M30 22h40" stroke="#c92a2a"/><path d="M50 38v26M26 48h48M50 64l-18 24M50 64l18 24"/>`],
"父":["người cha râu rậm",`<circle cx="50" cy="30" r="16" fill="${SK}"/><path d="M38 38q12 22 24 0z" fill="#8d6e63"/><rect x="28" y="56" width="44" height="32" rx="8" fill="#74c0fc"/>`],
"老":["ông già chống gậy",`<circle cx="42" cy="22" r="11" fill="${SK}"/><path d="M34 15q8-8 16 0" stroke="#ced4da"/><path d="M42 34q4 16-4 28l-8 26M38 62l14 26M42 44l22 8M64 50v40"/>`],
"尸":["thân người nằm",`<path d="M10 74h80" stroke="#8d6e63"/><circle cx="22" cy="60" r="9" fill="${SK}"/><path d="M32 62h46l8 12"/>`],
"卩":["người quỳ",`<circle cx="40" cy="22" r="10" fill="${SK}"/><path d="M40 33v28h24v26M40 44l20 6"/>`],
"欠":["há miệng ngáp",`<circle cx="46" cy="52" r="30" fill="${SK}"/><ellipse cx="46" cy="64" rx="9" ry="12" fill="#c92a2a"/><path d="M33 44h7M52 44h7M80 26l8-8M84 42h8"/>`],
"口":["cái miệng",`<rect x="16" y="28" width="68" height="46" rx="22" fill="#ff8787"/><path d="M26 50q24 14 48 0" stroke="#fff"/>`],
"目":["con mắt",`<path d="M8 50q42-38 84 0q-42 38-84 0z" fill="#fff"/><circle cx="50" cy="50" r="14" fill="#4dabf7"/><circle cx="50" cy="50" r="5" fill="#222" stroke="none"/>`],
"見":["con mắt có chân: nhìn",`<path d="M16 36q34-28 68 0q-34 28-68 0z" fill="#fff"/><circle cx="50" cy="36" r="10" fill="#4dabf7"/><path d="M40 58l-12 30M60 58v22q0 8 16 8"/>`],
"耳":["cái tai",`<path d="M40 12q38-6 38 32q0 18-14 28q-8 6-8 16q0 8-10 8q-12 0-14-12z" fill="${SK}"/><path d="M50 36q12-6 14 8q2 10-8 14"/>`],
"自":["cái mũi: tự mình",`<path d="M50 12q-6 30-18 44q-4 12 8 14q6 6 10 0q4 6 10 0q12-2 8-14q-12-14-18-44z" fill="${SK}"/><circle cx="42" cy="66" r="2.5" fill="#222" stroke="none"/><circle cx="58" cy="66" r="2.5" fill="#222" stroke="none"/>`],
"頁":["cái đầu",`<circle cx="50" cy="42" r="26" fill="${SK}"/><path d="M26 36q24-30 48 0" fill="#343a40"/><path d="M38 44h6M56 44h6M43 58q7 5 14 0M28 74l-6 16h56l-6-16"/>`],
"首":["cái đầu có tóc",`<circle cx="50" cy="54" r="24" fill="${SK}"/><path d="M36 32l-6-16M50 30V12M64 32l6-16M40 52h6M54 52h6M44 66h12"/>`],
"手":["bàn tay",`<rect x="26" y="48" width="48" height="40" rx="14" fill="${SK}"/><rect x="26" y="24" width="10" height="32" rx="5" fill="${SK}"/><rect x="38" y="12" width="10" height="42" rx="5" fill="${SK}"/><rect x="50" y="14" width="10" height="40" rx="5" fill="${SK}"/><rect x="62" y="24" width="10" height="32" rx="5" fill="${SK}"/><path d="M74 66l12-12" />`],
"又":["bàn tay phải",`<path d="M30 88q-6-26 8-42l-6-26M38 46l10-30M46 50l18-24M52 58l26-12" stroke-width="7"/><path d="M30 88q22 0 26-30" />`],
"寸":["tay bắt mạch: tấc",`<rect x="22" y="46" width="44" height="36" rx="12" fill="${SK}"/><rect x="22" y="22" width="9" height="30" rx="4" fill="${SK}"/><rect x="33" y="14" width="9" height="36" rx="4" fill="${SK}"/><rect x="44" y="16" width="9" height="34" rx="4" fill="${SK}"/><rect x="55" y="24" width="9" height="28" rx="4" fill="${SK}"/><circle cx="70" cy="80" r="7" fill="#e03131" stroke="none"/>`],
"足":["cái chân",`<path d="M42 10v54q0 12-14 16q-10 4-8 10h50q6 0 4-10l-10-18V10z" fill="${SK}"/>`],
"止":["dấu bàn chân: dừng",`<ellipse cx="50" cy="62" rx="18" ry="26" fill="${SK}"/><circle cx="33" cy="28" r="6" fill="${SK}"/><circle cx="45" cy="21" r="6" fill="${SK}"/><circle cx="58" cy="22" r="5" fill="${SK}"/><circle cx="68" cy="30" r="5" fill="${SK}"/>`],
"走":["người đang chạy",`<circle cx="58" cy="18" r="10" fill="${SK}"/><path d="M54 29l-8 26l18 12l-6 22M46 55l-22 14M52 37l20 8M52 37l-20 4"/><path d="M8 90h40" stroke="#adb5bd"/>`],
"彳":["những bước chân đi",`<ellipse cx="28" cy="78" rx="7" ry="11" fill="${SK}"/><ellipse cx="50" cy="54" rx="7" ry="11" fill="${SK}"/><ellipse cx="72" cy="28" rx="7" ry="11" fill="${SK}"/>`],
"辵":["con đường có bước chân: đi",`<path d="M8 84q30-6 40-36q10-30 44-36" stroke="#d4a373" stroke-width="13"/><ellipse cx="44" cy="58" rx="5" ry="8" fill="${SK}" stroke-width="3"/><ellipse cx="62" cy="30" rx="5" ry="8" fill="${SK}" stroke-width="3"/>`],
"夂":["bàn chân lê bước",`<path d="M30 30l30 20l-10 30h26" fill="none"/><ellipse cx="66" cy="80" rx="16" ry="8" fill="${SK}"/><path d="M14 60h12M10 72h14" stroke="#adb5bd"/>`],
"行":["ngã tư đường: đi",`<path d="M38 8v84M62 8v84M8 38h84M8 62h84" stroke="#d4a373" stroke-width="7"/>`],
"心":["trái tim",`<path d="M50 84L18 52q-14-16 0-30q14-12 32 6q18-18 32-6q14 14 0 30z" fill="#ff6b6b"/>`],
"力":["cánh tay gồng sức",`<path d="M18 84q2-28 22-38l8-26q4-6 10 0l-2 22q22-2 28 20q4 18-16 22z" fill="${SK}"/><path d="M40 62q10-8 22 0"/>`],
"肉":["miếng thịt",`<path d="M22 32q30-22 54 4q12 22-6 38q-24 16-44 0q-14-16-4-42z" fill="#e8590c"/><path d="M32 46q16-8 30 4" stroke="#fff"/><circle cx="76" cy="78" r="8" fill="#fff"/><path d="M62 64l10 10" stroke="#fff" stroke-width="8"/>`],
"歹":["khúc xương",`<path d="M28 72l44-44" stroke="#dee2e6" stroke-width="12"/><circle cx="23" cy="68" r="8" fill="#f1f3f5"/><circle cx="31" cy="77" r="8" fill="#f1f3f5"/><circle cx="69" cy="23" r="8" fill="#f1f3f5"/><circle cx="77" cy="31" r="8" fill="#f1f3f5"/>`],
"毛":["sợi lông",`<path d="M20 84q10-40 30-62M38 86q10-40 30-58M58 88q8-30 26-46" stroke="#8d6e63"/>`],
"羽":["đôi lông vũ",`<path d="M30 86q-16-40 8-72q16 32-8 72zM66 86q-16-40 8-72q16 32-8 72z" fill="#e7f5ff"/><path d="M30 86L37 34M66 86L73 34"/>`],
"皮":["tấm da thú",`<path d="M18 30q32-14 64 0q-6 20 4 40q-36 18-72 0q10-20 4-40z" fill="#c69c6d"/><path d="M30 48q20 8 40 0"/>`],
"角":["cái sừng",`<path d="M30 88q-6-50 40-74q-10 30-6 74z" fill="#f1e3c8"/><path d="M36 70h28M38 54h26"/>`],
"長":["mái tóc dài",`<circle cx="50" cy="24" r="12" fill="${SK}"/><path d="M38 18q-10 30-4 68M62 18q10 30 4 68M44 22q-6 30 0 62M56 22q6 30 0 62" stroke="#495057"/>`],
"日":["mặt trời",`<circle cx="50" cy="50" r="22" fill="#ffd43b"/><path d="M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9" stroke="#fab005"/>`],
"月":["mặt trăng",`<path d="M62 12a38 38 0 1 0 0 76a44 44 0 0 1 0-76z" fill="#ffe066"/>`],
"夕":["trăng lúc chiều tối",`<rect x="6" y="62" width="88" height="28" rx="8" fill="#ffa94d" stroke="none"/><path d="M60 14a28 28 0 1 0 0 56a33 33 0 0 1 0-56z" fill="#ffe066"/>`],
"山":["ngọn núi",`<path d="M6 86L34 30l14 26l14-38l32 68z" fill="#69db7c"/><path d="M56 32l6-12l6 12" stroke="#fff"/>`],
"川":["dòng sông",`<path d="M26 10q-12 40 4 80M50 10q-12 40 4 80M74 10q-12 40 4 80" stroke="#4dabf7" stroke-width="8"/>`],
"水":["giọt nước",`<path d="M50 10q26 30 26 48a26 26 0 0 1-52 0q0-18 26-48z" fill="#74c0fc"/><path d="M38 60q4 12 16 12" stroke="#fff"/>`],
"冫":["băng giá",`<path d="M50 12v76M18 30l64 40M82 30L18 70" stroke="#74c0fc"/><path d="M42 20l8 8l8-8M42 80l8-8l8 8" stroke="#74c0fc"/>`],
"火":["ngọn lửa",`<path d="M50 90q-30 0-30-30q0-20 14-30q0 14 8 16q-4-24 14-40q4 22 16 32q10 10 10 22q0 30-32 30z" fill="#ff922b"/><path d="M50 88q-12 0-12-14q0-10 12-18q12 8 12 18q0 14-12 14z" fill="#ffd43b"/>`],
"赤":["lửa đỏ rực",`<path d="M50 90q-30 0-30-30q0-20 14-30q0 14 8 16q-4-24 14-40q4 22 16 32q10 10 10 22q0 30-32 30z" fill="#e03131"/><path d="M50 88q-12 0-12-14q0-10 12-18q12 8 12 18q0 14-12 14z" fill="#ff8787"/>`],
"雨":["mây và mưa",`<path d="M24 56a14 14 0 0 1 4-28a18 18 0 0 1 34-6a14 14 0 0 1 16 34z" fill="#dee2e6"/><path d="M32 66l-4 10M50 66l-4 10M68 66l-4 10M40 80l-4 10M58 80l-4 10" stroke="#4dabf7"/>`],
"雲":["đám mây",`<path d="M20 70a16 16 0 0 1 4-32a20 20 0 0 1 38-8a16 16 0 0 1 18 40z" fill="#e9ecef"/>`],
"気":["hơi nước bốc lên",`<path d="M30 88q-12-14 0-28q12-14 0-28q-12-14 0-24M50 88q-12-14 0-28q12-14 0-28q-12-14 0-24M70 88q-12-14 0-28q12-14 0-28q-12-14 0-24" stroke="#adb5bd"/>`],
"風":["làn gió",`<path d="M8 40h54a12 12 0 1 0-12-12M8 58h68a12 12 0 1 1-12 12M8 76h30" stroke="#74c0fc"/>`],
"木":["cái cây",`<rect x="45" y="50" width="10" height="40" fill="#8d6e63"/><circle cx="50" cy="38" r="28" fill="#51cf66"/>`],
"竹":["cây tre",`<path d="M34 90V12M66 90V12" stroke="#40c057" stroke-width="9"/><path d="M28 40h12M28 64h12M60 34h12M60 60h12" stroke="#2b8a3e"/><path d="M34 24l-16 8M66 20l16 8" stroke="#40c057"/>`],
"艸":["ngọn cỏ",`<path d="M18 88q4-30-6-50M32 88q0-40 10-62M52 88q2-36-8-54M68 88q2-30 14-48M82 88q-2-20-12-30" stroke="#40c057" stroke-width="6"/>`],
"禾":["cây lúa trĩu bông",`<path d="M50 90V26q0-12 18-10" stroke="#82c91e"/><path d="M50 50l-22 14M50 50l22 14M50 68l-18 16M50 68l18 16" stroke="#82c91e"/><ellipse cx="72" cy="18" rx="10" ry="6" fill="#fcc419"/>`],
"米":["hạt gạo",`<path d="M50 10v80M10 50h80" stroke="#ced4da"/><ellipse cx="29" cy="29" rx="7" ry="11" fill="#fff"/><ellipse cx="71" cy="29" rx="7" ry="11" fill="#fff"/><ellipse cx="29" cy="71" rx="7" ry="11" fill="#fff"/><ellipse cx="71" cy="71" rx="7" ry="11" fill="#fff"/>`],
"田":["thửa ruộng",`<rect x="14" y="14" width="72" height="72" rx="6" fill="#94d82d"/><path d="M50 14v72M14 50h72" stroke="#5c940d"/>`],
"里":["làng quê: ruộng trên đất",`<rect x="26" y="10" width="48" height="40" fill="#94d82d"/><path d="M50 10v40M26 30h48" stroke="#5c940d"/><path d="M14 88h72M50 50v38M30 70h40" stroke="#8d6e63"/>`],
"土":["đất có mầm cây",`<path d="M16 86q34-40 68 0z" fill="#c69c6d"/><path d="M8 86h84" stroke="#8d6e63"/><path d="M50 52V30M50 40q-10-10-16-4M50 36q10-10 16-4" stroke="#40c057"/>`],
"石":["hòn đá dưới vách",`<path d="M14 14h62L44 52" stroke="#868e96"/><path d="M28 86q-8-22 14-28q24-6 30 10q8 18-12 20z" fill="#adb5bd"/>`],
"金":["thỏi vàng",`<path d="M18 72l10-20h44l10 20z" fill="#fcc419"/><path d="M30 52l8-16h24l8 16z" fill="#ffd43b"/><path d="M44 42h12" stroke="#fff"/>`],
"玉":["viên ngọc",`<path d="M50 12l28 22l-10 42H32L22 34z" fill="#63e6be"/><path d="M38 38l12 12l12-12" stroke="#fff"/>`],
"生":["mầm cây mọc lên: sống",`<path d="M10 86h80" stroke="#8d6e63"/><path d="M50 86V40" stroke="#40c057"/><path d="M50 58q-24 0-26-22q24 0 26 22zM50 46q24 0 26-24q-24 2-26 24z" fill="#69db7c"/>`],
"穴":["cái hang",`<path d="M8 88q0-70 42-70q42 0 42 70z" fill="#a1887f"/><path d="M32 88q0-30 18-30q18 0 18 30z" fill="#343a40"/>`],
"白":["ánh sáng trắng",`<circle cx="50" cy="50" r="28" fill="#fff"/><path d="M50 8v10M50 82v10M8 50h10M82 50h10" stroke="#ffd43b"/>`],
"青":["mầm xanh",`<path d="M50 84V40" stroke="#2f9e44"/><path d="M50 58q-26-2-28-26q26 0 28 26zM50 46q26-2 28-28q-26 2-28 28z" fill="#38d9a9"/><rect x="20" y="80" width="60" height="8" rx="4" fill="#4dabf7" stroke="none"/>`],
"犬":["con chó",`<ellipse cx="44" cy="58" rx="26" ry="16" fill="#e0a96d"/><circle cx="74" cy="40" r="13" fill="#e0a96d"/><path d="M68 30l-4-12M82 30l6-10M28 72v16M58 72v16M18 54l-10-12"/><circle cx="78" cy="38" r="2.5" fill="#222" stroke="none"/>`],
"牛":["con bò",`<path d="M30 30q20 10 40 0v30q0 26-20 26q-20 0-20-26z" fill="#fff"/><path d="M30 30q-16-4-18-20M70 30q16-4 18-20"/><ellipse cx="50" cy="74" rx="14" ry="9" fill="#ffc9c9"/><circle cx="40" cy="46" r="3" fill="#222" stroke="none"/><circle cx="60" cy="46" r="3" fill="#222" stroke="none"/>`],
"羊":["con cừu",`<circle cx="50" cy="54" r="24" fill="#f8f9fa"/><path d="M30 36q-16-2-14 14q2 10 12 6M70 36q16-2 14 14q-2 10-12 6" stroke="#c69c6d"/><circle cx="42" cy="54" r="3" fill="#222" stroke="none"/><circle cx="58" cy="54" r="3" fill="#222" stroke="none"/>`],
"馬":["con ngựa",`<path d="M30 88V52q0-30 26-38l6-6l4 10q20 10 22 34q-12 6-22-4l-8 40z" fill="#c08457"/><path d="M40 18q-10 20-10 40" stroke="#5c3d2e" stroke-width="8"/><circle cx="66" cy="34" r="3" fill="#222" stroke="none"/>`],
"魚":["con cá",`<path d="M10 50q32-30 64 0q-32 30-64 0z" fill="#74c0fc"/><path d="M74 50l16-14v28z" fill="#74c0fc"/><circle cx="26" cy="46" r="3" fill="#222" stroke="none"/>`],
"鳥":["con chim",`<ellipse cx="46" cy="56" rx="26" ry="18" fill="#ffa8a8"/><circle cx="68" cy="36" r="12" fill="#ffa8a8"/><path d="M80 36l10 4l-10 4z" fill="#fab005"/><path d="M30 52q10 14 26 4M40 74l-4 14M52 74l4 14"/><circle cx="70" cy="34" r="2.5" fill="#222" stroke="none"/>`],
"隹":["chú chim nhỏ",`<ellipse cx="46" cy="58" rx="22" ry="16" fill="#ffd8a8"/><circle cx="64" cy="40" r="11" fill="#ffd8a8"/><path d="M75 40l9 3l-9 3z" fill="#fab005"/><path d="M24 58l-12 4M40 74v12M52 74v12"/><circle cx="66" cy="38" r="2.5" fill="#222" stroke="none"/>`],
"虫":["con sâu bọ",`<ellipse cx="50" cy="58" rx="18" ry="26" fill="#94d82d"/><circle cx="50" cy="26" r="10" fill="#94d82d"/><path d="M32 46L14 38M32 62H12M32 76l-16 8M68 46l18-8M68 62h20M68 76l16 8M44 18l-6-10M56 18l6-10"/>`],
"貝":["vỏ sò (tiền ngày xưa)",`<path d="M50 14q36 0 36 40q0 30-36 34q-36-4-36-34q0-40 36-40z" fill="#ffc9c9"/><path d="M50 14v74M32 22q8 30 0 64M68 22q-8 30 0 64"/>`],
"豕":["con lợn",`<ellipse cx="48" cy="56" rx="30" ry="22" fill="#ffc9c9"/><ellipse cx="78" cy="54" rx="8" ry="10" fill="#faa2c1"/><path d="M30 76v12M62 76v12M18 50q-8-6-4-14"/>`],
"爪":["móng vuốt",`<path d="M24 20q-6 30 10 60M48 14q-4 34 4 70M72 20q6 30-10 60" stroke="#495057" stroke-width="7"/>`],
"門":["cánh cổng hai cánh",`<path d="M12 88V14h32v74zM56 88V14h32v74z" fill="#e8590c"/><path d="M12 30h32M56 30h32" stroke="#fff"/>`],
"戸":["cánh cửa",`<rect x="26" y="20" width="48" height="68" fill="#c08457"/><path d="M18 12h64"/><circle cx="64" cy="56" r="3.5" fill="#222" stroke="none"/>`],
"宀":["mái nhà",`<path d="M20 50v36h60V50" fill="#fff3bf"/><path d="M8 52L50 16l42 36" stroke="#c92a2a" stroke-width="8"/><path d="M50 6v10"/>`],
"广":["mái hiên",`<path d="M50 6v10M14 24h76M28 24q-4 40-14 64" stroke="#c92a2a" stroke-width="7"/>`],
"厂":["vách đá",`<path d="M24 18h66v70H12z" fill="#e9ecef" stroke="none"/><path d="M14 18h76M24 18q0 40-12 70" stroke="#868e96" stroke-width="8"/>`],
"冖":["tấm khăn trùm",`<path d="M14 72V36h72v36" stroke="#748ffc" stroke-width="9"/>`],
"囗":["hàng rào bao quanh",`<rect x="14" y="14" width="72" height="72" rx="4" stroke="#8d6e63" stroke-width="7"/><path d="M30 14v72M50 14v72M70 14v72" stroke="#8d6e63" stroke-width="2"/>`],
"車":["chiếc xe",`<rect x="18" y="32" width="64" height="28" rx="5" fill="#ffd43b"/><circle cx="32" cy="70" r="12" fill="#fff"/><circle cx="68" cy="70" r="12" fill="#fff"/><path d="M50 12v20"/>`],
"舟":["con thuyền",`<path d="M8 58h84l-14 24H22z" fill="#c08457"/><path d="M48 56V12l26 30H48z" fill="#fff"/>`],
"刀":["con dao",`<path d="M24 76L70 16q12 18-6 40L36 88z" fill="#ced4da"/><path d="M18 80l14 12" stroke="#8d6e63" stroke-width="10"/>`],
"斤":["cái rìu",`<path d="M30 90L58 20" stroke="#8d6e63" stroke-width="8"/><path d="M52 16q24-8 34 12l-24 12z" fill="#adb5bd"/>`],
"弓":["cây cung",`<path d="M30 10q52 40 0 80" stroke="#c08457" stroke-width="8"/><path d="M30 10v80" stroke="#868e96" stroke-width="2"/>`],
"矢":["mũi tên",`<path d="M16 84L78 22"/><path d="M88 12l-4 24l-20-20z" fill="#495057"/><path d="M16 84l-2-14M16 84l14 2M24 76l-2-14M24 76l14 2" stroke="#e03131"/>`],
"戈":["cây giáo",`<path d="M24 90L76 12" stroke="#8d6e63" stroke-width="7"/><path d="M50 50l32 6l-8 12z" fill="#adb5bd"/>`],
"工":["cây thước thợ",`<path d="M18 20h64M50 20v60M18 80h64" stroke="#fab005" stroke-width="11"/>`],
"巾":["tấm khăn treo",`<path d="M50 8v12"/><path d="M24 20h52v60q-12 8-26 0q-14 8-26 0z" fill="#da77f2"/>`],
"糸":["cuộn chỉ",`<rect x="30" y="22" width="40" height="56" fill="#ff8787"/><path d="M22 18h56M22 82h56" stroke="#8d6e63" stroke-width="8"/><path d="M30 34h40M30 46h40M30 58h40M30 70h40" stroke="#fff" stroke-width="2"/>`],
"衣":["chiếc áo",`<path d="M30 14l20 12l20-12l18 18l-14 10v46H26V42L12 32z" fill="#91a7ff"/><path d="M38 26l12 22l12-22"/>`],
"示":["bàn thờ thần",`<path d="M20 28h60M14 46h72" stroke="#c92a2a" stroke-width="7"/><path d="M50 46v42M32 62l-8 20M68 62l8 20"/><circle cx="50" cy="16" r="6" fill="#ffd43b"/>`],
"食":["bát cơm",`<path d="M14 50h72q-4 34-36 34q-32 0-36-34z" fill="#fff"/><path d="M20 50q30-30 60 0z" fill="#f8f9fa"/><path d="M62 10l-14 36M76 14l-20 32" stroke="#8d6e63"/>`],
"皿":["cái đĩa",`<path d="M10 60h80q-8 22-40 22q-32 0-40-22z" fill="#e7f5ff"/><path d="M30 88h40"/>`],
"酉":["vò rượu",`<path d="M38 12h24v10q18 8 18 34q0 30-30 30q-30 0-30-30q0-26 18-34z" fill="#ffe8cc"/><path d="M26 54h48"/>`],
"豆":["cái bát cao chân / hạt đậu",`<path d="M20 30h60q0 24-30 24q-30 0-30-24z" fill="#a9e34b"/><path d="M50 54v26M30 86h40"/>`],
"言":["lời nói",`<path d="M14 18h72v48H44l-16 18V66H14z" fill="#e7f5ff"/><path d="M26 32h48M26 44h48M26 54h28"/>`],
"音":["âm thanh",`<path d="M18 40h12l18-16v52L30 60H18z" fill="#ffd43b"/><path d="M60 36q8 14 0 28M70 28q14 22 0 44"/>`],
"文":["trang văn",`<rect x="20" y="14" width="60" height="72" rx="4" fill="#fff9db"/><path d="M30 30h40M30 42h40M30 54h30M30 66h36"/>`],
"聿":["cây bút lông",`<path d="M34 80L72 18" stroke="#8d6e63" stroke-width="8"/><path d="M34 80l-12 10l4-16z" fill="#222"/>`],
"方":["lá cờ chỉ hướng",`<path d="M30 90V12" stroke="#8d6e63" stroke-width="6"/><path d="M30 14l48 14l-48 14z" fill="#ff6b6b"/>`],
"寺":["ngôi chùa",`<path d="M50 8l32 18H18z" fill="#c92a2a"/><path d="M14 46h72l-8 10H22z" fill="#c92a2a"/><path d="M28 26v20M72 26v20"/><rect x="28" y="56" width="44" height="32" fill="#fff3bf"/>`],
"高":["toà tháp cao",`<path d="M50 6l24 16H26z" fill="#c92a2a"/><rect x="30" y="22" width="40" height="22" fill="#fff3bf"/><path d="M20 44h60l-6 10H26z" fill="#c92a2a"/><rect x="26" y="54" width="48" height="34" fill="#fff3bf"/><rect x="44" y="70" width="12" height="18" fill="#8d6e63"/>`],
"攴":["tay cầm roi gõ",`<path d="M20 86L70 16" stroke="#8d6e63" stroke-width="7"/><circle cx="56" cy="62" r="14" fill="${SK}"/><path d="M76 30l10-6M80 42h12" stroke="#fab005"/>`],
"殳":["cái chuỳ",`<path d="M30 88L60 32" stroke="#8d6e63" stroke-width="7"/><rect x="48" y="12" width="34" height="22" rx="4" fill="#adb5bd"/>`],
"入":["đi vào trong",`<path d="M58 88V18h30v70" fill="#fff3bf"/><path d="M8 54h42" stroke="#2f9e44" stroke-width="7"/><path d="M40 42l14 12l-14 12" stroke="#2f9e44" stroke-width="7"/>`],
"八":["tách làm đôi",`<path d="M44 18q-6 40-30 66M56 18q6 40 30 66" stroke="#e8590c" stroke-width="7"/>`],
"疒":["người ốm trên giường",`<path d="M10 82h80M14 82V56M86 82V62"/><path d="M16 62h68v10H16z" fill="#a5d8ff"/><circle cx="26" cy="54" r="8" fill="${SK}"/><path d="M70 18v22" stroke="#e03131"/><circle cx="70" cy="46" r="5" fill="#e03131" stroke="none"/>`],
"网":["tấm lưới",`<rect x="14" y="20" width="72" height="60"/><path d="M14 40h72M14 60h72M32 20v60M50 20v60M68 20v60" stroke-width="2.5"/>`],
"干":["tấm khiên",`<path d="M50 10l30 10v26q0 26-30 42q-30-16-30-42V20z" fill="#adb5bd"/>`],
"斗":["cái gáo",`<path d="M18 30q0 24 22 24q22 0 22-24z" fill="#c08457"/><path d="M58 36l28 50" stroke="#8d6e63" stroke-width="6"/>`],
"至":["mũi tên cắm xuống đất: đến",`<path d="M10 86h80" stroke="#8d6e63"/><path d="M50 10v56" stroke="#495057"/><path d="M40 58l10 18l10-18z" fill="#495057"/><path d="M40 12l10 8l10-8"/>`],
"匕":["cái thìa",`<ellipse cx="38" cy="30" rx="14" ry="18" fill="#ced4da"/><path d="M44 46l26 42" stroke="#ced4da" stroke-width="9"/>`],
"阜":["gò đồi có bậc",`<path d="M12 88V20h20q10 0 10 10q0 10-10 10q10 0 10 10q0 10-10 10q10 0 10 10q0 10-10 10h50v18z" fill="#c0eb75"/>`],
"邑":["làng xóm",`<path d="M12 56l18-16l18 16v30H12zM52 48l18-16l18 16v38H52z" fill="#ffe8cc"/><path d="M8 88h84" stroke="#8d6e63"/>`],
"林":["rừng cây",`<rect x="25" y="52" width="8" height="36" fill="#8d6e63"/><circle cx="29" cy="42" r="20" fill="#51cf66"/><rect x="67" y="52" width="8" height="36" fill="#8d6e63"/><circle cx="71" cy="42" r="20" fill="#40c057"/>`]
};
/* biến thể bộ thủ → hình gốc */
const VK={"亻":"人","𠆢":"人","氵":"水","氺":"水","扌":"手","龵":"手","忄":"心","㣺":"心","艹":"艸","⺾":"艸","辶":"辵","⻌":"辵","⻍":"辵","刂":"刀","⺈":"刀","礻":"示","衤":"衣","犭":"犬","飠":"食","𩙿":"食","灬":"火","王":"玉","罒":"网","⺲":"网","爫":"爪","攵":"攴","糹":"糸","釒":"金","訁":"言","⺼":"肉","𧾷":"足","⻊":"足","牜":"牛","歺":"歹","耂":"老","戶":"戸","云":"雲","气":"気","氣":"気","彡":null};
const key=k=>(k in VK)?VK[k]:k;
const has=k=>{ const x=key(k); return !!(x&&I[x]) };
const KXBY=()=>safe(()=>typeof KX!=="undefined"?KX.BY:null,null);
function kx(ch){ const B=KXBY(); return B?B[ch]:null }
function ensureKX(){ safe(()=>{ if(typeof kxLoad==="function"&&!(typeof KX!=="undefined"&&KX.ready)) kxLoad() }) }
function icon(k,cls){ const d=I[key(k)]; if(!d) return ""; return `<svg class="k25i ${cls||""}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="18" fill="#fffaf0"/><g fill="none" stroke="#3b3552" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d[1]}</g></svg>` }
const shortTx=t=>String(t||"").split(/[;；]/)[0].trim();
function label(k,p){ const d=I[key(k)]; if(d) return d[0]; if(p&&p[1]){ const s=String(p[1]); const i=s.indexOf("—"); return (i>=0?s.slice(i+1):s).trim() } const e=kx(k); return e?shortTx(e.vi):"" }
function partsOf(ch){ const e=kx(ch); if(!e||!e.p) return []; return e.p.filter(p=>p&&p[0]&&p[0]!==ch).slice(0,3) }
/* hình đại diện của một chữ: hình riêng (chữ tượng hình) → bộ chỉ nghĩa → bộ có hình */
function mainKey(ch,depth){ if(has(ch)) return key(ch); const ps=partsOf(ch); const sem=ps.find(p=>(p[2]&1)&&has(p[0]))||ps.find(p=>has(p[0])); if(sem) return key(sem[0]);
  if((depth||0)<2) for(const p of ps){ const r=mainKey(p[0],(depth||0)+1); if(r) return r } return null }
function mini(ch,cls){ const k=mainKey(ch); return k?icon(k,cls||"mini"):"" }
/* hình cho cả một từ: hình đại diện của từng chữ Hán (tối đa 3) */
function word(w){ ensureKX(); const ks=[...String(w)].filter(c=>/[㐀-鿿豈-﫿]/.test(c)).slice(0,3); const ic=ks.map(c=>mainKey(c)).filter(Boolean);
  if(!ic.length) return ""; return `<span class="k25w n${Math.min(3,ic.length)}">${ic.map(k=>icon(k)).join("")}</span>` }
function cleanStory(t){ let s=String(t||"").replace(/_[^_]{1,40}_/g,"").replace(/\/\s*\([^)]{1,30}\)/g,"").replace(/\(\s*(by|bởi)[^)]*\)/gi,"").replace(/\s*\/\s*\.\.[^/]*$/,"").replace(/\s{2,}/g," ").trim();
  s=s.split(/\s\/\s/)[0].trim(); if(s.length>170) s=s.slice(0,168).replace(/\s\S*$/,"")+"…"; return s }
function story(ch){ const e=kx(ch)||{}; const own=safe(()=>typeof KJ_BY!=="undefined"&&KJ_BY[ch]&&KJ_BY[ch].mn,"");
  return own||cleanStory((e.mv||[])[0])||"" }
function fig(k,p,big){ const ic=has(k)?icon(k):""; const sub=!ic&&mainKey(k)?icon(mainKey(k),"sub"):"";
  return `<figure class="k25f${big?" big":""}">${ic||`<span class="k25c">${sub}<b class="jp">${esc(k)}</b></span>`}<figcaption><b class="jp">${esc(k)}</b> ${esc(label(k,p))}</figcaption></figure>` }
/* v25b: thẻ theo đúng cách người xưa tạo chữ (Lục thư). Hình thanh: bộ chỉ nghĩa có hình, phần chỉ âm là ô 🔊 + họ chữ cùng âm;
   câu chuyện của người học được ghi rõ là mẹo nhớ, không phải nguồn gốc. */
const TYP={th:["象形","Tượng hình","người xưa vẽ lại hình sự vật"],cs:["指事","Chỉ sự","đánh dấu lên hình để chỉ một ý"],hy:["会意","Hội ý","ghép nghĩa của các phần"],ht:["形声","Hình thanh","một phần chỉ nghĩa, một phần chỉ âm đọc"],gt:["仮借","Giả tá","mượn chữ cùng âm để ghi từ khác"]};
const ORIG={"日":"vòng mặt trời có chấm ở giữa","月":"vầng trăng khuyết","山":"ba đỉnh núi","川":"dòng nước chảy","木":"cái cây có cành và rễ","人":"người đứng nhìn nghiêng","大":"người dang rộng tay chân","女":"người phụ nữ quỳ, hai tay đan trước ngực","子":"em bé đầu to giơ hai tay","目":"con mắt, sau xoay dựng đứng","耳":"cái tai","口":"cái miệng","手":"bàn tay xoè ngón","足":"đầu gối và bàn chân","火":"ngọn lửa bốc lên","水":"dòng nước giữa, giọt bắn hai bên","雨":"mây trên trời và giọt mưa rơi","田":"thửa ruộng chia ô","門":"cổng hai cánh","車":"cỗ xe nhìn từ trên xuống: thùng xe và trục bánh","馬":"con ngựa có bờm, bốn chân, đuôi","魚":"con cá có đầu, vảy, đuôi","鳥":"con chim có mỏ, cánh, đuôi","牛":"đầu bò có hai sừng","羊":"đầu cừu có sừng cong","犬":"con chó","米":"những hạt gạo quanh một trục","竹":"hai cành tre rủ lá","糸":"cuộn tơ xoắn","刀":"con dao","弓":"cây cung","矢":"mũi tên","戸":"cánh cửa một cánh","自":"cái mũi (chỉ vào mũi khi nói 'tôi')","心":"trái tim","見":"con mắt to trên thân người: nhìn","生":"mầm cây nhú khỏi mặt đất","長":"người già tóc dài","行":"ngã tư đường","出":"bàn chân bước ra khỏi chỗ ở","中":"cây cờ cắm giữa (theo một thuyết có cái trống)","年":"người vác bó lúa: mùa gặt","北":"hai người quay lưng vào nhau","母":"người phụ nữ có hai chấm bầu sữa","父":"bàn tay cầm rìu hay gậy","首":"cái đầu có tóc","面":"khuôn mặt có con mắt ở giữa","王":"lưỡi rìu lớn, biểu tượng quyền lực","主":"ngọn đèn có bấc đang cháy","文":"người có hoa văn xăm trên ngực","元":"người có cái đầu được nhấn mạnh","工":"cây thước, dụng cụ của thợ","止":"dấu bàn chân","走":"người vung tay chạy trên bàn chân","肉":"miếng thịt có thớ","衣":"cổ áo và vạt áo","飛":"chim dang cánh bay","非":"hai cánh chim xoè ngược nhau: trái ngược","回":"vòng xoáy nước","果":"quả trên cây","束":"bó củi buộc dây","両":"cái ách cho hai con ngựa","本":"cây thêm vạch ở gốc: gốc rễ","末":"cây thêm vạch ở ngọn: ngọn, cuối","上":"vạch ngắn ở trên vạch dài","下":"vạch ngắn ở dưới vạch dài","寸":"bàn tay thêm chấm ở cổ tay, chỗ bắt mạch","天":"người có cái đầu được nhấn mạnh: phía trên đầu là trời","夕":"vầng trăng mới mọc lúc chiều","小":"ba chấm nhỏ","少":"vài chấm nhỏ","来":"cây lúa mì; sau mượn để ghi 'đến'","万":"con bọ cạp; sau mượn ghi số vạn","午":"cái chày giã; sau mượn ghi giờ Ngọ","西":"cái tổ chim; theo một thuyết, chim về tổ khi mặt trời lặn ở tây","東":"cái bao buộc hai đầu; sau mượn ghi phương đông","会":"cái nồi có nắp đậy: hợp lại","合":"nắp đậy khớp với thân hộp","京":"toà nhà cao trên gò: kinh đô","電":"mưa và tia chớp","申":"tia chớp","交":"người bắt chéo hai chân","美":"người đội mũ sừng cừu trong lễ: đẹp","冬":"sợi dây thắt nút hai đầu: cuối năm","弟":"dây quấn quanh cọc theo thứ tự","困":"cái cây bị nhốt trong khung","内":"đi vào trong nhà","九":"theo một thuyết là cánh tay cong; mượn ghi số 9","十":"vạch dọc có nút thắt ở giữa"};
const enOrig=o=>{ const t=String(o||"").replace(/^(Pictogram|Ideogram|Ideographic|Phono-semantic compound|Ideogrammic compound)[^.:]*[.:]\s*/i,"").split(/(?<=\.)\s/)[0]; return t.length>150?t.slice(0,148)+"…":t };
function typeOf(e){ const o=String(e&&e.o||""), cl=String(e&&e.cl||"");
  const qt=/kokuji/i.test(o)||/Quốc tự/.test(cl);
  const b=/^Pictogra|^Ideographic:/i.test(o)?"th":/^Ideogram\b/i.test(o)?"cs":/Ideogrammic compound/i.test(o)?"hy":/Phono-semantic/i.test(o)?"ht":
    /Tượng hình/.test(cl)?"th":/Chỉ sự/.test(cl)?"cs":/Hội ý/.test(cl)?"hy":/Hình thanh/.test(cl)?"ht":/Giả tá/.test(cl)?"gt":"";
  return {b,qt} }
function famOf(ph,ch){ const PH=safe(()=>KX.PH,[])||[]; const f=PH.find(x=>x.c===ph); let ks=f?f.ks.slice():[];
  if(!ks.length){ const B=KXBY()||{}; for(const k in B){ const e=B[k]; if(k!==ch&&e.lv>=2&&(e.p||[]).some(p=>p[0]===ph&&(p[2]&2))) ks.push(k); if(ks.length>=8) break } }
  return ks.filter(k=>k!==ch).slice(0,7) }
function sndFig(ph,ch){ const e=kx(ch)||{}, h=kx(ph)||{}; return `<figure class="k25f snd"><span class="k25c snd"><b class="jp">${esc(ph)}</b><i>🔊</i></span><figcaption><b class="jp">${esc(ph)}</b> chỉ âm: <span class="jp">${esc((e.on||[])[0]||"")}</span>${h.hv?` · HV ${esc(h.hv)}`:""}</figcaption></figure>` }
/* v28: lời giải thích "vì sao viết thế" (data/v28-why.js) → chữ tượng hình có sẵn (ORIG) → tự ghép từ cấu tạo */
const WHYD=()=>window.KJWHY||{};
function why(ch){ ensureKX(); const e=kx(ch); if(!e&&!ORIG[ch]&&!WHYD()[ch]) return null; const T=typeOf(e); const ty=TYP[T.b]; const ps=partsOf(ch);
  const badge=ty?`<span class="k25tb ${T.b}"><b class="jp">${ty[0]}</b> ${ty[1]}</span>`:""; let text="", full=1;
  if(WHYD()[ch]) text=esc(WHYD()[ch]);
  else if(ORIG[ch]) text=`Người xưa vẽ ${esc(ORIG[ch])}, rồi giản lược dần thành nét chữ.`;
  else { full=0; const ph=T.b==="ht"?ps.find(p=>p[2]&2):null;
    if(ph){ const sem=ps.find(p=>p!==ph&&(p[2]&1))||ps.find(p=>p!==ph); text=`${sem?`${esc(sem[0])} «${esc(label(sem[0],sem))}» chỉ nghĩa, `:""}${esc(ph[0])} ghi âm${e&&(e.on||[])[0]?` (${esc(e.on[0])})`:""}.` }
    else if(ps.length) text=`Ghép từ ${ps.map(p=>`${esc(p[0])} «${esc(label(p[0],p))}»`).join(" ＋ ")}.`;
    else return null }
  return {badge,text,full} }
function card(ch){ ensureKX(); const e=kx(ch); const hv=e&&e.hv||"", vi=e?shortTx(e.vi):""; const T=typeOf(e); const ty=TYP[T.b];
  const res=`<figure class="k25f res"><span class="k25big jp">${esc(ch)}</span><figcaption><b>${esc(hv)}</b> ${esc(vi)}</figcaption></figure>`;
  const head=(ty||T.qt)?`<div class="k25ty">${ty?`<span class="k25tb ${T.b}"><b class="jp">${ty[0]}</b> ${ty[1]}</span><small>${ty[2]}</small>`:""}${T.qt?`<span class="k25tb qt"><b class="jp">国字</b> chữ người Nhật tự tạo</span>`:""}</div>`:"";
  const ps=partsOf(ch); let eq="", form="", extra="";
  const og=ORIG[ch]||((T.b==="th"||T.b==="cs"||T.b==="gt")&&e&&e.o?"":"");
  if(T.b==="ht"&&ps.some(p=>p[2]&2)){ const ph=ps.find(p=>p[2]&2), sem=ps.find(p=>p!==ph&&(p[2]&1))||ps.find(p=>p!==ph);
    eq=(sem?fig(sem[0],sem)+'<b class="k25op">＋</b>':"")+sndFig(ph[0],ch)+`<b class="k25op">→</b>${res}`;
    form=`${sem?`<b class="jp">${esc(sem[0])}</b> (${esc(label(sem[0],sem))}) cho biết nghĩa thuộc nhóm nào; `:""}<b class="jp">${esc(ph[0])}</b> chỉ cho biết cách đọc. Đừng gán nghĩa cho phần chỉ âm.`;
    const fam=famOf(ph[0],ch); if(fam.length) extra=`<div class="k25fam"><span>Cùng phần âm <b class="jp">${esc(ph[0])}</b>, thường đọc giống nhau:</span>${fam.map(k=>{ const x=kx(k)||{}; return `<button type="button" class="k25fc" data-k25k="${esc(k)}"><b class="jp">${esc(k)}</b><small>${esc(x.hv||"")} · <span class="jp">${esc((x.on||[])[0]||"")}</span></small></button>` }).join("")}</div>` }
  else if(has(ch)&&(T.b==="th"||T.b==="cs"||T.b==="gt"||!ps.length)){ eq=`${fig(ch,null,1)}<b class="k25op">→</b>${res}`;
    form=ORIG[ch]?`Người xưa vẽ: ${esc(ORIG[ch])}.`:`Chữ tượng hình: vẽ ${esc(label(ch))} rồi giản lược thành nét.` }
  else if(ps.length){ eq=ps.map(p=>fig(p[0],p)).join('<b class="k25op">＋</b>')+`<b class="k25op">→</b>${res}`;
    form=ORIG[ch]?`Người xưa vẽ: ${esc(ORIG[ch])}.`:T.b==="hy"||T.qt?`Ghép nghĩa: ${ps.map(p=>`${esc(p[0])} ${esc(label(p[0],p))}`).join(" + ")} → <b>${esc(ch)} ${esc(hv)}</b>${vi?`: ${esc(vi)}`:""}.`:`${ps.map(p=>`${esc(p[0])} ${esc(label(p[0],p))}`).join(" + ")} → <b>${esc(ch)} ${esc(hv)}</b>${vi?`: ${esc(vi)}`:""}.` }
  else if(mainKey(ch)){ eq=`${fig(ch,null,1)}${res}` } else return "";
  if(!ORIG[ch]&&(T.b==="th"||T.b==="cs"||T.b==="gt")&&e&&e.o) form+=` <span class="k25en">Nguồn gốc (tiếng Anh): ${esc(enOrig(e.o))}</span>`;
  if(WHYD()[ch]) form=`<b>Vì sao viết thế:</b> ${esc(WHYD()[ch])}`;
  const st=story(ch);
  return `<div class="k25">${head}<div class="k25eq">${eq}</div><p class="k25s">🧩 ${form}</p>${extra}${st?`<p class="k25s st">💭 ${T.b==="ht"?"<b>Mẹo nhớ</b> (do người học đặt, không phải nguồn gốc): ":"<b>Câu chuyện nhớ:</b> "}${esc(st)}</p>`:""}</div>` }
document.addEventListener("click",ev=>{ const b=ev.target.closest("[data-k25k]"); if(b) safe(()=>kxOpen(b.dataset.k25k)) });
const LUC=`<details class="k25lt"><summary>📜 Người xưa tạo chữ Hán thế nào? (6 cách)</summary><ul><li><b class="jp">象形</b> Tượng hình: vẽ hình sự vật (山 川 木 目).</li><li><b class="jp">指事</b> Chỉ sự: đánh dấu lên hình để chỉ ý (本 gốc, 末 ngọn, 上 下).</li><li><b class="jp">会意</b> Hội ý: ghép nghĩa các phần (休 = người + cây).</li><li><b class="jp">形声</b> Hình thanh: bộ chỉ nghĩa + phần chỉ âm (語 = 言 + 吾 ゴ). Hơn một nửa chữ là loại này.</li><li><b class="jp">仮借</b> Giả tá: mượn chữ cùng âm (来 vốn là lúa mì).</li><li><b class="jp">国字</b> Quốc tự: chữ người Nhật tự tạo (働 畑 峠 込).</li></ul><p>Chữ Hán do người Trung Quốc cổ tạo ra; người Nhật mượn về từ khoảng thế kỷ 5, thêm cách đọc của mình (âm Kun) và tự tạo một số chữ. Xem thêm ở 🧠 Tư duy Nhật.</p></details>`;
/* ---------- emoji máy có vẽ được không ---------- */
const EOK=new Map(); let CX=null, REF=0;
const GS=safe(()=>new Intl.Segmenter("vi",{granularity:"grapheme"}),null);
function emojiOK(e){ e=String(e||""); if(!e) return false; if(EOK.has(e)) return EOK.get(e); let ok=true;
  try{ if(!CX){ const c=document.createElement("canvas"); c.width=c.height=44; CX=c.getContext("2d",{willReadFrequently:true}); CX.textBaseline="top"; CX.font='32px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Segoe UI Symbol",sans-serif'; REF=CX.measureText("😀").width||32 }
    const gs=GS?[...GS.segment(e)].map(x=>x.segment):[...e];
    for(const g of gs){ if(!/\p{Extended_Pictographic}|⃣/u.test(g)) continue; const w=CX.measureText(g).width; if(w>REF*1.45){ ok=false; break }
      CX.clearRect(0,0,44,44); CX.fillText(g,2,2); const d=CX.getImageData(0,0,44,44).data; let col=false, ink=0;
      for(let i=0;i<d.length;i+=4){ if(d[i+3]>60){ ink++; const r=d[i],gg=d[i+1],b=d[i+2]; if(Math.max(r,gg,b)-Math.min(r,gg,b)>40){ col=true; break } } }
      if(!col&&ink<500){ ok=false; break } } }catch(x){ ok=true }
  EOK.set(e,ok); return ok }

/* ---------- chèn vào thẻ chữ Hán ---------- */
function decorate(){ document.querySelectorAll(".kxcard:not([data-k25])").forEach(c=>{ c.setAttribute("data-k25","1"); const b=c.querySelector(".kxbig"); const ch=b&&b.textContent.trim(); if(!ch) return;
  const html=safe(()=>card(ch),""); if(!html) return; const h=c.querySelector(".kxhead"); const sec=`<div class="kxsec k25sec"><div class="eyebrow">Hình gợi nhớ · cách người xưa tạo chữ</div>${html}${LUC}</div>`;
  if(h) h.insertAdjacentHTML("afterend",sec); else c.insertAdjacentHTML("afterbegin",sec) }) }
let RAF=0; safe(()=>new MutationObserver(()=>{ if(RAF) return; RAF=requestAnimationFrame(()=>{ RAF=0; safe(decorate) }) }).observe(document.body,{childList:true,subtree:true}));

const css=document.createElement("style"); css.textContent=`
.k25i{width:56px;height:56px;display:block;border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.18)}.k25i.mini{width:30px;height:30px;border-radius:8px}.k25i.sub{width:26px;height:26px;border-radius:7px;position:absolute;left:-6px;top:-6px}
.k25w{display:inline-flex;gap:4px;align-items:center;justify-content:center}.k25w .k25i{width:72px;height:72px}.k25w.n2 .k25i{width:58px;height:58px}.k25w.n3 .k25i{width:46px;height:46px}
.k25{margin:4px 0}.k25eq{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.k25op{font-size:20px;opacity:.6}
.k25f{margin:0;display:flex;flex-direction:column;align-items:center;gap:3px;max-width:104px;text-align:center}.k25f figcaption{font-size:11.5px;line-height:1.3}.k25f.big .k25i{width:76px;height:76px}
.k25c{position:relative;display:grid;place-items:center;width:56px;height:56px;border-radius:14px;background:#fffaf0;color:#3b3552;font-size:30px;box-shadow:0 1px 3px rgba(0,0,0,.18)}
.k25f.res .k25big{display:grid;place-items:center;width:64px;height:64px;border-radius:14px;background:#3b3552;color:#fff;font-size:38px}
.k25s{margin:6px 0 0;font-size:13px;line-height:1.5}.k25s.st{opacity:.85}.k25ph{opacity:.7;font-size:12px}
.m20-svg .k25i,.m20-svg.row .k25i{width:28px;height:28px;border-radius:7px}.m20-svg.row .k25w{gap:2px}
.m20-tile .k25w{flex-wrap:wrap;max-width:100%}.m20-tile .k25w .k25i{width:84px;height:84px}.m20-tile .k25w.n2 .k25i{width:46px;height:46px}.m20-tile .k25w.n3 .k25i{width:34px;height:34px}
.m17-big .k25w .k25i{width:48px;height:48px}
.m20-kc i .k25i{width:30px;height:30px}
details.k25d{margin-top:6px}details.k25d summary{cursor:pointer;font-size:13px}
.k25ty{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 6px}.k25ty small{opacity:.75;font-size:12px}.k25tb{display:inline-flex;gap:4px;align-items:center;padding:2px 8px;border-radius:999px;font-size:12px;background:#e7f5ff;color:#1c4f82}
.k25tb.th{background:#fff3bf;color:#7a4b00}.k25tb.cs{background:#ffe8cc;color:#8a3b00}.k25tb.hy{background:#d3f9d8;color:#1b5e20}.k25tb.ht{background:#e5dbff;color:#4b2f9e}.k25tb.gt{background:#f1f3f5;color:#495057}.k25tb.qt{background:#ffe3e3;color:#a61e4d}
.k25c.snd{background:#f3f0ff}.k25c.snd i{position:absolute;right:-6px;top:-8px;font-style:normal;font-size:16px}
.k25fam{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:6px 0 0;font-size:12.5px}.k25fc{display:inline-flex;flex-direction:column;align-items:center;padding:2px 7px;border-radius:8px;border:1px solid rgba(120,120,160,.35);background:transparent;color:inherit;font:inherit;cursor:pointer}.k25fc b{font-size:17px}.k25fc small{font-size:10px;opacity:.8}
.k25en{display:block;opacity:.7;font-size:12px;margin-top:2px}details.k25lt{margin-top:8px;font-size:13px}details.k25lt summary{cursor:pointer}details.k25lt ul{margin:6px 0;padding-left:18px}`;
document.head.appendChild(css);
window.KJART={icon,mini,word,card,why,has,mainKey,emojiOK,story,lib:I};
})();
