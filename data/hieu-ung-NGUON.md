# Nguồn tranh và hiệu ứng của sân đấu linh thú (v34)

## Bộ chạy hiệu ứng (data/v34-efk.js)
- Effekseer for WebGL 1.70e, https://github.com/effekseer/EffekseerForWebGL — giấy phép MIT, Copyright (c) 2011 Effekseer Project.

The MIT License (MIT). Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Hiệu ứng (nằm trong data/v34-efk.js, ảnh đã thu nhỏ và đổi sang WebP)
| Tiền tố | Bộ | Tác giả | Giấy phép |
|---|---|---|---|
| t1_, t2_ | tktk Effect, vol.2 | tktk | CC0 |
| ms_ | MAGICAL×SPIRAL Effects | BrokenDesk | CC0 |
| ns_ | リーメベルタ Effects | NEXT-SOFT+ | CC0 |
| a_ | AndrewFM's Contributed Effects | AndrewFM | CC0 |
| e_, v_ | Effekseer Official, 00_Version16 | Effekseer Project | CC0 |
| g_ | mẫu trong EffekseerForGodot4 (sample-material2, 3) | Effekseer | MIT, Copyright (c) 2020 Effekseer |

Nguồn các gói CC0: https://effekseer.github.io/en/contribute.html

## Tranh nền (data/canh/), lấy từ Battle for Wesnoth, đã cắt, thu nhỏ, đổi sang WebP
| Tệp | Tranh gốc | Tác giả | Giấy phép |
|---|---|---|---|
| satoyama, satoyama-dat | landscape-mountains-04 | Emilien Rotival (LordBob) | GNU GPL v2+ |
| kawabe, kawabe-dat | landscape-mountains-01 | Emilien Rotival (LordBob) | GNU GPL v2+ |
| yoru, yoru-dat | swamp-02 | Emilien Rotival (LordBob) | GNU GPL v2+ |
| kaminari, kaminari-dat | landscape-hills-01 | Emilien Rotival (LordBob) | GNU GPL v2+ |
| ryuu, ryuu-dat | landscape-mountains-03 | Emilien Rotival (LordBob) | GNU GPL v2+ |
| jinja, jinja-dat | landscape-beach | Romain Guy | CC0 |
| kumo, kumo-dat | mountains-wp | Krivec Ales, dalas | CC0 |
| tuyet, tuyet-dat | winter4 | Simon Berger, dalas | CC0 |
| san-da | tự dựng cho sổ này | | |

Tệp *-dat là vân mặt đất ghép từ một mảng của chính bức tranh đó. Các tranh GPL giữ nguyên giấy phép GNU GPL v2 trở lên (https://www.gnu.org/licenses/).

## Thêm ở v38
- **33 trùm có hoạt ảnh (`data/dong/*.webp`)**: hình từ game mã nguồn mở Duelyst (Counterplay Games, github.com/open-duelyst/duelyst), giấy phép CC0 1.0 (phạm vi công cộng). Đã cắt khung, ghép dải; lúc chơi máy tự làm mượt nét.
- **8 sân đấu của Rừng Linh thú**: vẽ bằng mã trong sổ (`data/v32-san.js`), không dùng tranh ngoài.

## Thêm ở v39
- **4 nhân vật và 32 loại quái của Phiêu lưu (`data/v39-quai.js`)**: hình từ game mã nguồn mở Duelyst (Counterplay Games, github.com/open-duelyst/duelyst), giấy phép CC0 1.0 (phạm vi công cộng). Đã cắt khung và ghép dải.
- **7 vùng đất của Phiêu lưu**: vẽ bằng mã trong sổ (`data/v39-chien.js`, dùng chung cách vẽ với `data/v32-san.js`).
- **14 truyện ngắn, 38 câu báo đòn, câu mẫu (`data/v39-truyen.js`)**: soạn riêng cho sổ này.

## Thêm ở v40
- **Toàn bộ hình của Thủ thành (`data/thanh/*.webp`)**: thành 5 cấp, 5 loại tháp, 10 yêu quái, 4 trùm, 4 bản đồ, ninja truyền tin, tranh bìa. Dựng khối 3D riêng cho sổ này bằng Blender (bpy 5.3), kết xuất bằng Cycles; không dùng mô hình hay hình của ai khác. Yêu quái theo dân gian Nhật (達磨, 河童, 天狗, がしゃどくろ…).
- Chữ trên cờ và biển trong hình: phông Noto Serif CJK (giấy phép SIL OFL 1.1).
- **63 câu lệnh truyền tin (`data/v40-dl.js`)**: soạn riêng cho sổ này.
