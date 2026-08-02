import { SampleStoryTemplate, StoryProject } from '../types';

export const SAMPLE_TEMPLATES: SampleStoryTemplate[] = [
  {
    id: 'tien-hiep-1',
    title: 'Thương Khung Vạn Kiếm Lục',
    genre: 'Tiên Hiệp Cổ Phong',
    writingStyle: 'Trang Nhã Cổ Phong',
    badge: 'Tiên Hiệp • Siêu Phẩm Tu Chân',
    description: 'Chàng trai mù ở thôn chài vô tình nhặt được tàn kiếm Thái Cổ, đạp trên con đường nghịch thiên tu chân.',
    summary:
      'Lâm Diệp là một thiếu niên mù lòa sống tại Ngự Hải Thôn, bị coi là kẻ phế vật không thể tu luyện. Trong một đêm bão biển, cậu nhặt được mảnh tàn kiếm Thái Cổ mang tên Thương Khung kiếm, kiếm linh bên trong giúp cậu khai nhãn bằng nhãn lực tâm kiếm. Từ đây, Lâm Diệp bước vào con đường nghịch thiên, tranh đoạt cơ duyên giữa tông môn cửu giới, lật tẩy bí mật về cuộc thánh chiến Thái Cổ và chém rách bầu trời giả tạo của Tiên giới.',
  },
  {
    id: 'huyen-huyen-1',
    title: 'Cửu Long Trấn Thiên Quyết',
    genre: 'Tiên Hiệp Cổ Phong',
    writingStyle: 'Hào Sảng Hùng Tráng',
    badge: 'Huyền Huyễn • Cổ Phong Đỉnh Cao',
    description: 'Thiếu niên đan điền bị phế thức tỉnh chí tôn thần mạch, cầm kiếm quyết chiến thập đại chí tôn.',
    summary:
      'Tần Mặc từng là đệ nhất thiên tài của Thanh Vân Tông, nhưng bị chưởng môn phản bội phế bỏ đan điền, cướp đoạt Huyền Long linh căn. Trong chốn địa lao tăm tối, máu của hắn kích hoạt Cửu Long Châu bí truyền trong huyết mạch, ngộ ra tuyệt học Cửu Long Trấn Thiên Quyết. Tần Mặc từng bước khôi phục thực lực, đạp tan Thanh Vân Tông, phá hoại âm mưu của Trung Nguyên Thánh Vực, dẫn dắt Tiên Võ Đại Lục chống lại Thần Ma ngoại giới.',
  },
  {
    id: 'quyen-muu-1',
    title: 'Đế Sư Quyền Hậu: Khúc Ca Tái Sinh',
    genre: 'Cung Đấu Quyền Mưu',
    writingStyle: 'Trang Nhã Cổ Phong',
    badge: 'Cổ Phong • Trọng Sinh Quyền Mưu',
    description: 'Thái tử phi bị hãm hại trọng sinh trở lại năm 16 tuổi, xoay chuyển vận mệnh dòng tộc.',
    summary:
      'Thẩm Nhạn Thu từng là Thái tử phi bị phế truất, phải chết trong cô độc giữa thảm án diệt môn do Hoàng đế Tạ Huyền và ngoại tộc dàn dựng. Khi mở mắt ra, nàng nhận ra mình đã quay trở lại mùa xuân năm 16 tuổi, trước khi việc ban hôn xảy ra. Nhờ biết trước tương lai và thấu hiểu lòng người, Nhạn Thu kết đồng minh với Bát Hoàng tử Tạ Uyên - kẻ đang ẩn mình giả ngốc, từng bước phá vỡ âm mưu hoàng triều và giành lấy vị trí tối cao.',
  },
  {
    id: 'kiem-hiep-1',
    title: 'Bích Huyết Kiếm Ảnh • Giang Hồ Trác Tuyệt',
    genre: 'Kiếm Hiệp Võ Lâm',
    writingStyle: 'Trầm Mặc Kịch Tính',
    badge: 'Kiếm Hiệp • Cổ Phong Giang Hồ',
    description: 'Kiếm khách ẩn danh giắt đơn kiếm độc hành giang hồ, vạch trần thảm án ba mươi năm Kiếm Thánh.',
    summary:
      'Mặc Linh Phong, một tay kiếm xuất thân từ Tiêu Vân Cốc, bước chân vào giang hồ với thanh Bích Huyết Kiếm trứ danh của phụ thân đã mất tích năm xưa. Giang hồ bề ngoài thanh bình dưới sự cai trị của Huyết Ảnh Lâu, nhưng đằng sau là những cuộc thủ tiêu bí mật và âm mưu thao túng Thập Đại Môn Phái. Mặc Linh Phong cùng Vân Mộng tiên tử Diệp Sương liên thủ phá vỡ thế độc tôn giang hồ, tái lập danh dự Kiếm Tông cổ truyền.',
  },
  {
    id: 'tu-tien-1',
    title: 'Mạt Pháp Thiên Tôn • Vạn Giới Căn Cứ',
    genre: 'Tiên Hiệp Cổ Phong',
    writingStyle: 'Hào Sảng Hùng Tráng',
    badge: 'Tu Tiên • Tông Môn Sảng Văn',
    description: 'Thời kỳ Mạt Pháp linh khí cạn kiệt, chưởng môn trẻ tuổi mở ra tông môn số một chư thiên.',
    summary:
      'Giữa kỷ nguyên Mạt Pháp khi linh khí Nam Vực suy kiệt, Diệp Thần bất ngờ được truyền vị trí Chưởng môn Huyền Thiên Tông đã tàn tạ chỉ còn ba đệ tử. Nhờ thức tỉnh Thần Cấp Linh Mạch Đồ, Diệp Thần có thể ngưng tụ nguyên khí Thái Sơ, gieo trồng tiên thảo thái cổ và kiến tạo thánh địa tu chân hùng mạnh bậc nhất. Các đại tiên sư, giáng thần từ Thượng Giới rầm rập bái kiến chỉ để cầu xin một viên đan dược của Huyền Thiên Tông.',
  },
];

export function createInitialStoryProject(
  title: string,
  summary: string,
  genre: StoryProject['genre'],
  writingStyle: StoryProject['writingStyle'],
  scaleLabel: StoryProject['targetScaleLabel']
): StoryProject {
  const targetWordsMap = {
    short: 30000, // ~10 chương
    medium: 100000, // ~30 chương
    epic: 300000, // ~80 chương
    'million-words': 1000000, // ~300+ chương
  };

  return {
    id: 'story-' + Date.now(),
    title: title || 'Tiểu Thuyết Chưa Đặt Tên',
    genre,
    writingStyle,
    targetScaleLabel: scaleLabel,
    inputSummary: summary,
    bible: {
      synopsis: summary,
      worldRules: [
        'Hệ thống quy tắc chưa được khởi tạo. Nhấn "Kiến Tạo Thánh Kinh & Sơ Đồ" để AI thiết lập chi tiết.',
      ],
      invariantRules: [
        'Quy tắc 1: Cốt truyện tuân thủ nghiêm ngặt định hướng của tóm tắt gốc.',
        'Quy tắc 2: Không được thay đổi động cơ và bản chất cốt lõi của nhân vật chính.',
      ],
      characters: [],
      mainTheme: 'Khám phá hành trình và xung đột định mệnh.',
    },
    arcs: [],
    stats: {
      totalWordsGenerated: 0,
      totalChaptersCompleted: 0,
      totalChaptersPlanned: 0,
      coherenceAverageScore: 100,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
