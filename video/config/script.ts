import type { SceneId } from "./timeline";

export const PROJECT_META = {
  projectName: "Lyra",
  subtitle: "Trợ lý đời sống sinh viên",
  tagline: "Tối thiểu thông tin, tối đa kiến thức",
  teamName: "TouchGrass",
  competition: "VNPT AI Hackathon 2026",
  track: "Track The Dreamer · Chủ đề 03: Giáo dục",
} as const;

export interface SubtitleCue {
  startRatio: number;
  endRatio: number;
  text: string;
}

export const SUBTITLES: Record<SceneId, SubtitleCue[]> = {
  Scene01: [
    {
      startRatio: 0.0,
      endRatio: 0.5,
      text: "Cả nước hiện có hơn 2,5 triệu sinh viên đại học,",
    },
    {
      startRatio: 0.5,
      endRatio: 1.0,
      text: "với tỷ lệ số sinh viên trên mỗi giảng viên đã lên tới hơn 30.",
    },
  ],
  Scene02: [
    {
      startRatio: 0.0,
      endRatio: 0.47,
      text: "Khi thầy cô khó theo sát từng người, nhiều bạn tốt nghiệp trễ chỉ vì bỏ sót chuẩn ngoại ngữ hay một hạn thủ tục.",
    },
    {
      startRatio: 0.47,
      endRatio: 1.0,
      text: "Điều đó tạo áp lực lớn trước chuẩn 40% ra trường đúng hạn, dù thực tế cảnh báo sớm có thể giúp giảm một nửa tỷ lệ trễ.",
    },
  ],
  Scene03: [
    {
      startRatio: 0.0,
      endRatio: 0.47,
      text: "Vậy vì sao sinh viên lại hay thiếu sự chủ động trước các thời hạn? Đó chính là bởi thông tin bị xé lẻ ở quá nhiều nơi.",
    },
    {
      startRatio: 0.47,
      endRatio: 1.0,
      text: "Tại Đại học Kinh tế Quốc dân, mỗi bạn phải theo dõi tới hơn 10 ứng dụng và trang web khác nhau.",
    },
  ],
  Scene04: [
    {
      startRatio: 0.0,
      endRatio: 0.5,
      text: "Thậm chí, vì hai quy chế chạy song song, cùng mức điểm 4,2, khoá 68 qua môn nhưng khoá 67 trở về trước lại trượt.",
    },
    {
      startRatio: 0.5,
      endRatio: 1.0,
      text: "Các trợ lý hiện có chỉ trả lời được quy định chung, chúng không biết về hồ sơ người dùng — nên cuối cùng, các sinh viên vẫn phải tự chắp nối mọi thứ.",
    },
  ],
  Scene05: [
    {
      startRatio: 0.0,
      endRatio: 0.36,
      text: "Chính từ bất cập đó, chúng tôi xây dựng Lyra - trợ lý đời sống sinh viên.",
    },
    {
      startRatio: 0.36,
      endRatio: 1.0,
      text: "Thay vì phải tự tìm thông tin phù hợp giữa hàng trăm trang quy chế, Lyra dùng AI đặt quy định của trường ngay cạnh hồ sơ cá nhân sinh viên và cho phép kết nối.",
    },
  ],
  Scene06: [
    {
      startRatio: 0.0,
      endRatio: 0.24,
      text: "Nhờ vậy, khi hỏi về thủ tục, hệ thống sẽ chỉ đúng quy định, đúng khoá kèm nguồn rõ ràng.",
    },
    {
      startRatio: 0.24,
      endRatio: 0.46,
      text: "Nếu đặt mục tiêu GPA, Lyra sẽ tính sẵn điểm cần đạt từng môn.",
    },
    {
      startRatio: 0.46,
      endRatio: 0.74,
      text: "Còn khi thiếu chuẩn đầu ra hay gần hạn nộp chứng chỉ, trợ lý chủ động nhắc sớm và lọc bỏ thông báo nhiễu.",
    },
    {
      startRatio: 0.74,
      endRatio: 1.0,
      text: "Mọi dữ liệu đều do sinh viên kiểm soát, và lịch học chỉ thay đổi khi người dùng bấm đồng ý.",
    },
  ],
  Scene07: [
    {
      startRatio: 0.0,
      endRatio: 0.22,
      text: "Khi sinh viên nắm rõ việc của mình, giá trị sẽ lan tỏa tới cả ba phía.",
    },
    {
      startRatio: 0.22,
      endRatio: 0.47,
      text: "Sinh viên giảm bớt thời gian tìm kiếm, làm thủ tục nhanh gọn hơn để tập trung cho việc học.",
    },
    {
      startRatio: 0.47,
      endRatio: 0.75,
      text: "Nhờ đó, giảng viên và cố vấn cũng được giảm tải việc trả lời các câu hỏi hành chính lặp lại, có thêm thời gian cho chuyên môn.",
    },
    {
      startRatio: 0.75,
      endRatio: 1.0,
      text: "Còn nhà trường đưa thông tin đến đúng người, đúng khoá và phát hiện sớm thiếu sót để nâng tỷ lệ tốt nghiệp đúng hạn.",
    },
  ],
  Scene08: [
    {
      startRatio: 0.0,
      endRatio: 0.5,
      text: "Quy định là của chung, nhưng câu trả lời là của riêng bạn.",
    },
    {
      startRatio: 0.5,
      endRatio: 1.0,
      text: "Lyra — tối thiểu thông tin, tối đa kiến thức!",
    },
  ],
};

export const SCENE_LABELS: Record<SceneId, string> = {
  Scene01: "01 · Bối cảnh vĩ mô",
  Scene02: "02 · Áp lực tốt nghiệp",
  Scene03: "03 · Thông tin phân tán",
  Scene04: "04 · Khoảng trống hiện tại",
  Scene05: "05 · Giới thiệu Lyra",
  Scene06: "06 · Bốn năng lực cốt lõi",
  Scene07: "07 · Giá trị lan tỏa",
  Scene08: "08 · Kết",
};

