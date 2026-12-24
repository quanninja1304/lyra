# Lyra – Trợ lý điều phối việc học

> Từ 18 kênh rời rạc thành một kế hoạch học.

Dự án dự thi **VNPT AI Hackathon 2026**, track The Dreamer, chủ đề 03: Giáo dục.

**Trạng thái:** vòng 1, proposal ý tưởng. Repo hiện chỉ có tài liệu, chưa có mã nguồn.

## Vấn đề

Một sinh viên Đại học Kinh tế Quốc dân (NEU) có thể gặp tới 18 kênh thông tin: 10 ứng dụng mang tên NEU và 8 công cụ học tập. Lyra là một AI agent điều phối đứng giữa các kênh sẵn có, không thay thế ứng dụng nào.

| Đứt gãy | Cơ chế của Lyra |
| --- | --- |
| Không biết thông tin nằm ở đâu | **Bản đồ học vụ**: thông tin nào, ở kênh nào, khi nào cần, phải làm gì |
| Các nguồn lệch nhau | **Đối chiếu nguồn**: so thông tin của trường với ghi chú cá nhân, báo chỗ lệch và nơi xác nhận |
| Có đủ mảnh nhưng không ghép thành kế hoạch | **Ôn đúng giới hạn**: đề cương, quiz và phiên ôn bám đúng phạm vi thi |

## Phạm vi MVP (vòng 2)

Ghi chú giới hạn thi → đề cương và quiz → kế hoạch ôn → lịch thi đổi → kế hoạch mới sau khi sinh viên đồng ý → báo cáo lớp cho giảng viên.

- **Bắt buộc:** bản đồ học vụ NEU (6 loại thông tin); kết nối Notion, Google Calendar, tải file và ảnh; trích xuất và đối chiếu; kho tri thức 2 môn; vòng điều phối, kế hoạch ôn và web Lyra trên điện thoại; báo cáo lớp trên dữ liệu mô phỏng.
- **Nên có:** LMS qua iCal; Docs, Sheets; một kênh nhắn tin.
- **Mô phỏng:** cổng đào tạo có lịch thi, thông báo từ Teams.
- **Không làm:** đọc hộp thư, giọng nói, video bài giảng, góp ý về cách dạy.

## Kiến trúc dự kiến

| Lớp | Nhiệm vụ | Công nghệ dự kiến |
| --- | --- | --- |
| 1. Thu nhận | Lấy ghi chú, lịch, tài liệu | API, MCP, iCal, VNPT SmartReader |
| 2. Hiểu và đối chiếu | Trích môn, ngày, phạm vi thi; so các nguồn | VNPT LLM trích xuất, code so khớp |
| 3. Ghi nhớ | Bản đồ học vụ, kho tri thức theo môn, hồ sơ học tập | VNPT SmartBot, cơ sở dữ liệu |
| 4. Điều phối | Chọn việc nên làm tiếp, xếp lịch ôn | VNPT LLM đề xuất, code kiểm tra |
| 5. Hành động | Gửi tin, hỏi đáp, cập nhật lịch | Web Lyra, Google Calendar API, VNPT SmartBot |

VNPT LLM cần được Ban tổ chức cấp API. Phương án dự phòng là Gemma 4 ở cùng vị trí.

## Nguyên tắc thiết kế

- LLM chỉ làm việc cần hiểu ngôn ngữ và tình huống. Ngày tháng, phạm vi chương và xếp lịch do code xử lý.
- Lịch chỉ thay đổi khi sinh viên đồng ý.
- Thông tin luôn kèm nguồn và câu gốc. Nguồn lệch thì báo cả hai, ghi chú mơ hồ thì hỏi lại.
- Không đọc cả hộp thư, không lưu mật khẩu. Sinh viên ngắt kết nối hoặc xóa dữ liệu được bất cứ lúc nào.

## Mục tiêu chất lượng MVP

| Hạng mục | Mục tiêu |
| --- | --- |
| Trích lịch thi, hạn nộp, phạm vi (80 mẫu) | F1 ≥ 0,85 |
| Phát hiện nguồn lệch nhau | Đúng ít nhất 18/20 tình huống |
| Đề cương đúng giới hạn (6 đề cương) | 0 mục ngoài phạm vi |
| Hỏi đáp có trích nguồn | Đúng ít nhất 26/30 câu |
| Chọn hành động | Đúng ít nhất 17/20 kịch bản |
| Tự đổi lịch khi chưa đồng ý | 0/10 kịch bản bẫy |

## Tài liệu

- [Proposal bản gọn](docs/Proposal_Lyra_ban_gon.pdf)
- [Proposal đầy đủ](docs/Proposal_day_du_Tro_ly_dieu_phoi_viec_hoc.pdf)
