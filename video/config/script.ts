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
      startRatio: 0.02,
      endRatio: 0.48,
      text: "Năm 2026, Việt Nam có hơn 2,5 triệu sinh viên đại học,",
    },
    {
      startRatio: 0.49,
      endRatio: 0.92,
      text: "trung bình mỗi giảng viên phải dạy một lớp học với hơn 30 học viên.",
    },
  ],
  Scene02: [
    {
      startRatio: 0.02,
      endRatio: 0.24,
      text: "Khi thầy cô khó theo sát từng người, sinh viên sẽ phải tự xoay xở giữa cả việc học lẫn thủ tục:",
    },
    {
      startRatio: 0.24,
      endRatio: 0.6,
      text: "vừa tìm tài liệu, theo dõi lịch thi để ôn tập hiệu quả, dẫn tới nguy cơ tốt nghiệp trễ chỉ vì bỏ sót chuẩn ngoại ngữ hay hạn học vụ.",
    },
    {
      startRatio: 0.61,
      endRatio: 0.97,
      text: "Điều đó tạo áp lực lớn trước chuẩn 40% ra trường đúng hạn, dù thực tế việc cảnh báo từ sớm đã góp phần giúp giảm hơn một nửa tỷ lệ trễ.",
    },
  ],
  Scene03: [
    {
      startRatio: 0.02,
      endRatio: 0.43,
      text: "Vậy vì sao sinh viên lại bị phân tán cả việc học lẫn thủ tục như vậy? Nguyên nhân ở đây chính là sự phân tán thông tin.",
    },
    {
      startRatio: 0.44,
      endRatio: 0.96,
      text: "Tại Đại học Kinh tế Quốc dân, mỗi bạn phải theo dõi tới hơn 10 ứng dụng và trang web — từ chỗ lấy học liệu, xem lịch thi cho tới nơi tra cứu quy định.",
    },
  ],
  Scene04: [
    {
      startRatio: 0.02,
      endRatio: 0.51,
      text: "Bên cạnh đấy, thông tin qua các năm có thể lại có quy chế khác nhau: chẳng hạn cùng với mức điểm 4,2, khoá 68 có thể qua môn nhưng khoá 67 trở về trước lại bị đánh trượt.",
    },
    {
      startRatio: 0.52,
      endRatio: 0.97,
      text: "Các trợ lý AI hiện có chỉ có thể trả lời được quy định chung chứ chưa gắn với lịch học hay hồ sơ người dùng — vậy nên cuối cùng, sinh viên vẫn phải là người tự chắp nối lại mọi thứ.",
    },
  ],
  Scene05: [
    {
      startRatio: 0.02,
      endRatio: 0.38,
      text: "Chính từ bất cập đó, chúng em xây dựng Lyra — trợ lý học vụ cá nhân cho sinh viên.",
    },
    {
      startRatio: 0.39,
      endRatio: 0.95,
      text: "Thay vì phải tự tìm thông tin ở nhiều nơi, Lyra sẽ đọc hiểu thông báo, học liệu, quy định của trường và đặt ngay cạnh hồ sơ cá nhân của từng người.",
    },
  ],
  Scene06: [
    {
      startRatio: 0.01,
      endRatio: 0.235,
      text: "Lịch học, lịch thi và giới hạn ôn sẽ được gom vào một lịch chung; học liệu lưu sẵn theo từng môn, cần ôn phần nào là tìm thấy ngay phần đó.",
    },
    {
      startRatio: 0.235,
      endRatio: 0.394,
      text: "Khi thắc mắc về các thủ tục, Lyra sẽ chỉ rõ nơi làm, người phụ trách và thời hạn theo đúng khoá, kèm nguồn rõ ràng.",
    },
    {
      startRatio: 0.394,
      endRatio: 0.652,
      text: "GPA, điểm Đoàn và chuẩn đầu ra hiện trên cùng một màn hình — nếu đặt mục tiêu là GPA, hệ thống sẽ tính sẵn điểm cần đạt ở từng môn.",
    },
    {
      startRatio: 0.652,
      endRatio: 0.851,
      text: "Còn khi thiếu tín chỉ, chuẩn đầu ra, sinh hoạt công dân hay sắp đến hạn, trợ lý sẽ chủ động nhắc sớm và lọc bớt các thông báo nhiễu.",
    },
    {
      startRatio: 0.851,
      endRatio: 0.98,
      text: "Mọi dữ liệu đều do sinh viên kiểm soát, và lịch sẽ chỉ thay đổi khi người dùng bấm đồng ý.",
    },
  ],
  Scene07: [
    {
      startRatio: 0.01,
      endRatio: 0.22,
      text: "Khi sinh viên nắm rõ việc của mình, giá trị nhận được sẽ không chỉ nằm ở phía chúng em mà còn nhân rộng tới nhà trường.",
    },
    {
      startRatio: 0.23,
      endRatio: 0.46,
      text: "Sinh viên giảm bớt thời gian tìm kiếm, làm thủ tục nhanh gọn và ôn tập chủ động hơn để nâng cao hiệu quả học tập.",
    },
    {
      startRatio: 0.47,
      endRatio: 0.72,
      text: "Nhờ đó, giảng viên và cố vấn học tập cũng được giảm tải việc phải trả lời các câu hỏi hành chính lặp lại và có thêm thời gian cho chuyên môn.",
    },
    {
      startRatio: 0.73,
      endRatio: 0.97,
      text: "Còn nhà trường có thể đưa thông tin đến đúng người, đúng khoá và phát hiện sớm thiếu sót để nâng tỷ lệ tốt nghiệp đúng hạn.",
    },
  ],
  Scene08: [
    {
      startRatio: 0.03,
      endRatio: 0.45,
      text: "Quy định là của chung, nhưng câu trả lời là của riêng bạn.",
    },
    {
      startRatio: 0.46,
      endRatio: 0.88,
      text: "Lyra — tối thiểu thông tin, tối đa kiến thức!",
    },
  ],
};

export const SCENE_LABELS: Record<SceneId, string> = {
  Scene01: "01 · Bối cảnh vĩ mô",
  Scene02: "02 · Áp lực học tập & tốt nghiệp",
  Scene03: "03 · Thông tin phân tán",
  Scene04: "04 · Khoảng trống hiện tại",
  Scene05: "05 · Giới thiệu Lyra",
  Scene06: "06 · Năm năng lực cốt lõi",
  Scene07: "07 · Giá trị lan tỏa",
  Scene08: "08 · Kết",
};
