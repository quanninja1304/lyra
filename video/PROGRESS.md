# Lyra Video Project — Tiến độ & Hướng dẫn chỉnh sửa

- **Đội thi:** TouchGrass
- **Cuộc thi:** VNPT AI Hackathon 2026 · Track The Dreamer · Chủ đề 03: Giáo dục
- **Phong cách:** Editorial Swiss Grid + Product-First UI (bám sát `docs/Proposal_Lyra.pdf` trang 1, 2, 3, 5)
- **Độ phân giải:** 1920 × 1080 (`16:9`), **`60 fps`**
- **Font tiếng Việt:** `Be Vietnam Pro`
- **Tổng thời lượng ước tính (`FullVideo`):** ~133,5 giây (Phân cảnh 3; chưa bao gồm Phân cảnh 1 mở đầu và Phân cảnh 2 phỏng vấn)

## Phân cảnh 1 — Opening Motion Graphics (`Act1-Opening`)

Dựng riêng để ghép dễ dàng trên CapCut / Premiere cùng cảnh quay thật (không dùng logo Zalo/Teams/NEU, không tên/SĐT thật):

| Composition ID | File nguồn | Nội dung | Thời lượng | Keyframe review |
| --- | --- | --- | --- | --- |
| `Act1-01-NotiStorm` | `src/act1/Act1_01_NotiStorm.tsx` | 0:00–0:01 một noti duy nhất → 0:01–0:04 bão 47 noti lấp kín màn hình | 4,2s | `act1_01a_single_noti.png`, `act1_01b_storm_full.png` |
| `Act1-02-LaptopOverlay-*` | `src/act1/Act1_02_LaptopOverlay.tsx` | 16 cửa sổ pop-up vây quanh vùng trống giữa (mặt SV & laptop) | 4,0s | `act1_02_laptop_overlay.png` |
| `Act1-03-RedLinesToRec-*` | `src/act1/Act1_03_RedLinesToRec.tsx` | 3 dòng đỏ nền đen → thu thành chấm đỏ → đèn `● REC` viewfinder | 4,8s | `act1_03a_red_lines.png`, `act1_03b_rec_viewfinder.png` |

- **Xuất toàn bộ bộ file Phân cảnh 1 (MP4 phông xanh + WebM nền trong suốt):**
  ```powershell
  npm run render:act1
  ```
- **Cách ghép trên CapCut / Premiere:**
  - Dùng file **`*_Green.mp4`** → bật *Chroma Key / Phông xanh* màu `#00B140` (dễ dùng nhất trên CapCut).
  - Hoặc dùng file **`*_Alpha.webm`** → kéo thả trực tiếp lên track trên clip quay thật (nền trong suốt sẵn, không cần tách phông).

## Phân cảnh 3 — Explainer & Solution (`FullVideo`, v3.2)

| ID | File cảnh | Nội dung chính | Thời lượng | Trạng thái | Keyframe review |
| --- | --- | --- | --- | --- | --- |
| `Scene01` | `src/scenes/Scene01_MacroStats.tsx` | 2,5+ triệu SV trượt trái mở 1 : 30,1 (GPU `scaleX` bars) | 11s | v3 · 60fps | `01a_macro_early.png`, `01b_macro_full.png` |
| `Scene02` | `src/scenes/Scene02_GradPressure.tsx` | Hệ quả kép (học liệu/lịch ôn phân tán + chuẩn đầu ra/SHCD/tốt nghiệp) | 18s | **v3.2 · 60fps** | `02a_audit_early.png`, `02b_grad_full.png` |
| `Scene03` | `src/scenes/Scene03_FragmentedApps.tsx` | Ma trận phân mảnh 2×2 (*phân tán cả việc học lẫn thủ tục*) | 16s | **v3.2 · 60fps** | `03_fragmented_apps.png` |
| `Scene04` | `src/scenes/Scene04_Split42AndGap.tsx` | Morph nền `#FFFFFF → #F5F6F8`, `OdometerNumber` 4,2, typing dots | 17s | v3 · 60fps | `04a_split_42.png`, `04b_chatbot_gap.png` |
| `Scene05` | `src/scenes/Scene05_LyraReveal.tsx` | Ghép 3 nguồn (*Thông báo · Học liệu · Quy định*) + Hồ sơ cá nhân | 15s | **v3.2 · 60fps** | `05_lyra_reveal.png` |
| `Scene06` | `src/scenes/Scene06_FourCapabilities.tsx` | **5 màn hình sản phẩm** (Lịch+Học liệu · Thủ tục · GPA+Đoàn+IELTS · Nhắc sớm SHCD · Đồng ý) | 35s | **v3.2 · 60fps** | `06a..06e_*.png` |
| `Scene07` | `src/scenes/Scene07_ThreeBeneficiaries.tsx` | Thanh chỉ thị `EASE_RAIL` trượt mượt + đổi màu chữ liên tục | 18s | v3 · 60fps | `07_three_beneficiaries.png` |
| `Scene08` | `src/scenes/Scene08_Outro.tsx` | Chòm sao Bezier, hairline vẽ từ giữa, đội TouchGrass | 8s | v3 · 60fps | `08_outro_touchgrass.png` |

## Các lệnh nhanh (chạy trong thư mục `video/`)

- **Xem & tua trực tiếp trên trình duyệt (Remotion Studio):** `npm run studio`
- **Kiểm tra lỗi TypeScript:** `npm run typecheck`
- **Xuất lại toàn bộ 20 ảnh keyframe:** `npm run render:stills`
- **Xuất trọn bộ Phân cảnh 1 (MP4 xanh + WebM alpha):** `npm run render:act1`
- **Render lẻ 1 cảnh sau khi sửa:** `npm run render:scene -- Scene03`
- **Xuất video Phân cảnh 3 hoàn chỉnh:** `npm run render:full`

## Nhật ký góp ý & chỉnh sửa

- **v3.2 (26/12/2026) — Đồng bộ đủ 2 vế (Học tập + Học vụ/Tốt nghiệp):**
  - Cập nhật `config/script.ts` và `config/timeline.ts` theo bản script gọt gọn liền mạch cả 2 vế (`Scene02: 18s`, `Scene05: 15s`, `Scene06: 35s`).
  - `Scene02`: Mở rộng bảng rà soát thể hiện cả `Học liệu & slide ôn tập (PHÂN TÁN)` + `Lịch thi & giới hạn ôn (RỜI RẠC)` lẫn `IELTS (QUÁ HẠN)` + `SHCD & Hồ sơ tốt nghiệp (TRỄ ĐỢT)`.
  - `Scene03`: Đổi tiêu đề sang *"Vì sao sinh viên bị phân tán cả việc học lẫn thủ tục?"*.
  - `Scene05`: Cập nhật Panel trái đủ 3 nguồn (*Thông báo · Học liệu · Quy định*) và Panel phải bổ sung *Điểm Đoàn & SHCD*, *Lịch chung & Kho môn học*.
  - `Scene06`: Mở rộng thành **5 tiểu cảnh UI mượt ở 60fps** bổ sung màn hình *Lịch chung & Học liệu theo môn*, *Thủ tục rõ nơi làm/phụ trách/thời hạn/nguồn*, *Màn hình tổng hợp GPA + Điểm Đoàn + IELTS*, *Nhắc sớm SHCD & tín chỉ*, và *Xác nhận cập nhật lịch chung*.

- **v3.1 (26/12/2026) — Phân cảnh 1 + Chống lặp hình ảnh với Phân cảnh 3:**
  - Dựng đủ 3 module motion graphics Phân cảnh 1 (`Act1_01_NotiStorm`, `Act1_02_LaptopOverlay`, `Act1_03_RedLinesToRec`) với đầy đủ bản Preview / Green Chroma / WebM Alpha.
  - Thiết kế lại `Scene03_FragmentedApps.tsx` từ các dải thông báo bay sang **Ma trận phân mảnh 2×2** (*Đào tạo & Quy chế · Thủ tục & Chứng chỉ · Học tập & Lớp học · Ghi chú & Cá nhân*) + stamp `KHÔNG ĐỒNG BỘ` để không lặp lại hiệu ứng bão thông báo ở đầu video.
- **v3 (26/12/2026) — Fluid 60fps Motion & Physics Pass:**
  - Nâng `FPS` từ `30` lên `60`, chuyển cảnh `springTiming({ damping: 200 })`, thêm `src/utils/motion.ts` & `OdometerNumber.tsx`, xóa toàn bộ 1-frame boolean snap và reflow.
- **v2 (26/12/2026) — Editorial Swiss Grid + Product-First UI:**
  - Loại bỏ toàn bộ "card AI", tái hiện sát `Proposal_Lyra.pdf` (4,2, GPA sọc chéo, thẻ IELTS pop-out, xác nhận đổi lịch `15/01 → 12/01`).
