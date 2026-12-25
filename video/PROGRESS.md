# Lyra Video Project — Tiến độ & Hướng dẫn chỉnh sửa

- **Đội thi:** TouchGrass
- **Cuộc thi:** VNPT AI Hackathon 2026 · Track The Dreamer · Chủ đề 03: Giáo dục
- **Phong cách:** Editorial Swiss Grid + Product-First UI (bám sát `docs/Proposal_Lyra.pdf` trang 1, 2, 3, 5)
- **Độ phân giải:** 1920 × 1080 (`16:9`), **`60 fps`**
- **Font tiếng Việt:** `Be Vietnam Pro`
- **Tổng thời lượng ước tính (`FullVideo`):** ~121,5 giây (chưa bao gồm video người đóng mở đầu Kiểu 1)

## Trạng thái các phân cảnh (v3 — Fluid 60fps Motion & Physics Pass)

| ID | File cảnh | Nội dung chính | Thời lượng | Trạng thái | Keyframe review |
| --- | --- | --- | --- | --- | --- |
| `Scene01` | `src/scenes/Scene01_MacroStats.tsx` | 2,5+ triệu SV trượt trái mở 1 : 30,1 (GPU `scaleX` bars) | 11s | v3 · 60fps | `01a_macro_early.png`, `01b_macro_full.png` |
| `Scene02` | `src/scenes/Scene02_GradPressure.tsx` | Phiếu tốt nghiệp (GPU scale, không reflow), `OdometerNumber` ≥40% | 17s | v3 · 60fps | `02a_audit_early.png`, `02b_grad_full.png` |
| `Scene03` | `src/scenes/Scene03_FragmentedApps.tsx` | `OdometerNumber` 10+, 11 dải gia tốc thật + chiều sâu stack | 16s | v3 · 60fps | `03_fragmented_apps.png` |
| `Scene04` | `src/scenes/Scene04_Split42AndGap.tsx` | Morph nền `#FFFFFF → #F5F6F8`, `OdometerNumber` 4,2, typing dots | 17s | v3 · 60fps | `04a_split_42.png`, `04b_chatbot_gap.png` |
| `Scene05` | `src/scenes/Scene05_LyraReveal.tsx` | Tia nối `scaleY` + diễn hoạt lọc mờ QĐ 1908 / sáng QĐ 712 | 14s | v3 · 60fps | `05_lyra_reveal.png` |
| `Scene06` | `src/scenes/Scene06_FourCapabilities.tsx` | Accordion liên tục, cross-dissolve 4 màn phone, toggle trượt, morph xác nhận | 25s | v3 · 60fps | `06a..06d_*.png` |
| `Scene07` | `src/scenes/Scene07_ThreeBeneficiaries.tsx` | Thanh chỉ thị `EASE_RAIL` trượt mượt + đổi màu chữ liên tục | 18s | v3 · 60fps | `07_three_beneficiaries.png` |
| `Scene08` | `src/scenes/Scene08_Outro.tsx` | Chòm sao Bezier, hairline vẽ từ giữa, đội TouchGrass | 8s | v3 · 60fps | `08_outro_touchgrass.png` |

## Các lệnh nhanh (chạy trong thư mục `video/`)

- **Xem & tua trực tiếp trên trình duyệt (Remotion Studio):**
  ```powershell
  npm run studio
  ```
- **Kiểm tra lỗi TypeScript:**
  ```powershell
  npm run typecheck
  ```
- **Xuất lại toàn bộ 14 ảnh keyframe:**
  ```powershell
  npm run render:stills
  ```
- **Render lẻ 1 cảnh sau khi sửa:**
  ```powershell
  npm run render:scene -- Scene06
  ```
- **Xuất video MP4 hoàn chỉnh:**
  ```powershell
  npm run render:full
  ```

## Nhật ký góp ý & chỉnh sửa

- **v3 (26/12/2026) — Fluid 60fps Motion & Physics Pass:**
  - Nâng `FPS` từ `30` lên `60`, chuyển cảnh `FullVideo.tsx` sang `fade()` + `springTiming({ damping: 200 })` (`0.65s`) để giữ mặt giấy & đường kẻ header liền mạch.
  - Tạo `src/utils/motion.ts` (4 hệ vật lý `SPRING.heavy / editorial / uiPop / micro`, đường cong Bezier `EASE_OUT_QUINT / EASE_OUT_EXPO / EASE_IN_OUT / EASE_RAIL`, `bandPresence`, `multiStage`).
  - Thêm `src/components/OdometerNumber.tsx` (cuộn bánh xe chữ số theo chiều dọc trong mask) cho `≥40%`, `10+`, `4,2`, `8,5`; nâng `AnimatedNumber` sang `EASE_OUT_EXPO` + scale settle.
  - Xóa bỏ toàn bộ 1-frame boolean snap (`Scene06` accordion & 4 màn điện thoại & công tắc nguồn & morph thẻ xác nhận; `Scene07` thanh chỉ thị rail & cột sáng; `Scene04` màu nền `#FFFFFF → #F5F6F8`) và bỏ layout-reflow `width`/`fontSize` ở `Scene02`.
  - Xác thực trực tiếp trên video MP4 `60fps` thực tế của `Scene06` và `Scene07`.
- **v2 (26/12/2026) — Gọt bỏ "AI slop", chuyển sang Editorial Swiss Grid + Product-First UI:**
  - Loại bỏ toàn bộ nền chấm bi/radial blob, card bo tròn 36px, ô vuông pastel icon, `Sparkles`, và pill badge đánh số cảnh.
  - Tái hiện sát `Proposal_Lyra.pdf` (typography `4,2`, thanh GPA sọc chéo `3,05 / 3,33`, thẻ thông báo `IELTS` pop-out, luồng đồng ý lịch `15/01 → 12/01`).
