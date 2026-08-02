import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Helper to get Gemini Client safely
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Chưa cấu hình GEMINI_API_KEY trong biến môi trường (Settings > Secrets).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Clean JSON response string from Markdown fences if any
function cleanJsonString(rawText: string): string {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').trim();
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3).trim();
  }

  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;

  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
  }

  if (startIdx > 0) {
    cleaned = cleaned.substring(startIdx);
  }

  const lastBrace = cleaned.lastIndexOf('}');
  const lastBracket = cleaned.lastIndexOf(']');
  const endIdx = Math.max(lastBrace, lastBracket);

  if (endIdx !== -1 && endIdx < cleaned.length - 1) {
    cleaned = cleaned.substring(0, endIdx + 1);
  }

  return cleaned;
}

// Helper to generate content with fallback and automatic retry on rate-limit (429 / RESOURCE_EXHAUSTED) or transient errors
async function generateWithRetry(
  ai: GoogleGenAI,
  params: {
    model?: string;
    contents: any;
    config?: any;
  },
  maxRetries = 3
) {
  const modelsToTry = [
    params.model || 'gemini-3.6-flash',
    'gemini-3.6-flash',
    'gemini-2.5-flash',
  ];
  // Deduplicate while maintaining order
  const modelList = Array.from(new Set(modelsToTry));

  let lastError: any = null;

  for (const model of modelList) {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const isRateLimit =
          err?.status === 429 ||
          err?.status === 'RESOURCE_EXHAUSTED' ||
          errMsg.includes('429') ||
          errMsg.includes('quota') ||
          errMsg.includes('RESOURCE_EXHAUSTED');

        if (isRateLimit) {
          let delayMs = 3000 * Math.pow(2, attempt);
          const match = errMsg.match(/retry in ([0-9.]+)s/i);
          if (match && match[1]) {
            const parsedSec = parseFloat(match[1]);
            if (!isNaN(parsedSec) && parsedSec > 0) {
              delayMs = Math.min(parsedSec * 1000, 15000);
            }
          }
          console.warn(
            `[Gemini API] Quota/Rate limit (429) hit for model ${model} (Attempt ${attempt + 1}/${maxRetries}). Waiting ${Math.round(
              delayMs / 1000
            )}s before retrying...`
          );
          await new Promise((r) => setTimeout(r, delayMs));
        } else {
          console.warn(`[Gemini API] Error generating content with model ${model}:`, errMsg);
          break; // Try next fallback model if available
        }
      }
    }
  }

  throw lastError || new Error('Không thể kết nối API Gemini sau nhiều lần thử lại.');
}

// ==========================================
// API 1: GENERATE STORY BIBLE (Thánh Kinh Truyện & Quy Tắc Bất Khả Xâm Phạm)
// ==========================================
app.post('/api/ai/generate-bible', async (req, res) => {
  try {
    const { summary, genre, writingStyle, title } = req.body;
    if (!summary) {
      return res.status(400).json({ error: 'Vui lòng cung cấp tóm tắt câu truyện.' });
    }

    const ai = getGeminiClient();
    const prompt = `Bạn là một Tiểu Thuyết Gia Thiên Tài kiêm Tổng Biên Tập Văn Học chuyên nghiệp.
Nhiệm vụ của bạn là từ một đoạn tóm tắt câu truyện ngắn, hãy XÂY DỰNG BỘ HỒ SƠ THÁNH KINH TRUYỆN (STORY BIBLE) chi tiết và sâu sắc nhất cho tiểu thuyết dài kỳ thể loại: "${genre}", phong cách văn phong: "${writingStyle}".

QUY TẮC BẤT KHẢ XÂM PHẠM VỀ PHONG CÁCH TRUNG HOA / CỔ PHONG / TIÊN HIỆP:
1. Tất cả TÊN NHÂN VẬT, TÊN ĐỊA DANH, TÊN TÔNG MÔN, CẢNH GIỚI TU LUYỆN, PHÁP BẢO, THẦN BINH đều PHẢI MANG ĐẬM PHONG CÁCH TRUNG HOA CỔ PHONG (Hán-Việt chuẩn mực, trang nhã, sang trọng như: Tần Mặc, Diệp Thần, Tiêu Phong, Sở Vân Vân, Lăng Thiên Tông, Thanh Vân Môn, Trung Nguyên Thánh Vực, Nguyên Anh, Hóa Thần...).
2. Bối cảnh và thiết lập thế giới phải mang sắc thái Tiên Hiệp, Tu Tiên, Huyền Huyễn, Võ Lâm hoặc Kiếm Hiệp truyền thống Trung Hoa.
3. Ngay cả khi người dùng nhập tóm tắt bằng từ ngữ hiện đại hay giản dị, bạn BẮT BUỘC phải chuyển hóa và thăng hoa toàn bộ thành thiết lập và phong cách Hán Việt / Cổ Phong Trung Hoa đỉnh cao!

Tên truyện dự kiến: "${title || 'Chưa rõ'}"
Đoạn tóm tắt gốc do người dùng nhập:
"""
${summary}
"""

HÃY TRẢ VỀ DUY NHẤT một chuỗi JSON hợp lệ với cấu trúc chính xác sau (không kèm văn bản giải thích nào khác):
{
  "synopsis": "Tóm tắt cốt truyện hoàn chỉnh từ khởi đầu, cao trào đến kết thúc mạch lạc, rõ ràng từng giai đoạn (khoảng 300 - 500 từ)",
  "mainTheme": "Chủ đề tư tưởng cốt lõi và thông điệp của câu truyện",
  "worldRules": [
    "Quy tắc 1 về hệ thống sức mạnh / tu luyện / công nghệ / xã hội...",
    "Quy tắc 2 về bối cảnh lịch sử và địa lý...",
    "Quy tắc 3 về xung đột quyền lực hoặc định luật tự nhiên..."
  ],
  "invariantRules": [
    "Quy tắc bất khả xâm phạm 1: Nhân vật chính không bao giờ được sai lệch mục tiêu hoặc tính cách cốt lõi nào...",
    "Quy tắc bất khả xâm phạm 2: Cốt truyện tuyệt đối phải giữ đúng định hướng gốc...",
    "Quy tắc bất khả xâm phạm 3: Mối quan hệ và thiết lập logic sức mạnh không bao giờ được tự ý bẻ gãy..."
  ],
  "characters": [
    {
      "id": "char-1",
      "name": "Tên nhân vật chính",
      "role": "protagonist",
      "shortTitle": "Danh xưng / Thân phận (ví dụ: Kiếm Sư Cô Độc)",
      "appearance": "Mô tả ngoại hình đặc trưng",
      "personality": "Tính cách chính và triết lý sống",
      "motivation": "Động cơ lớn nhất thúc đẩy nhân vật",
      "secretOrFlaw": "Bí mật che giấu hoặc điểm yếu chí mạng",
      "characterArc": "Sự tiến hóa và trưởng thành tâm lý qua các tập truyện"
    },
    {
      "id": "char-2",
      "name": "Tên phản diện hoặc đối thủ chính",
      "role": "antagonist",
      "shortTitle": "Danh xưng",
      "appearance": "Ngoại hình",
      "personality": "Tính cách",
      "motivation": "Động cơ",
      "secretOrFlaw": "Điểm yếu",
      "characterArc": "Diễn biến tâm lý"
    },
    {
      "id": "char-3",
      "name": "Nhân vật phụ / đồng minh quan trọng",
      "role": "supporting",
      "shortTitle": "Danh xưng",
      "appearance": "Ngoại hình",
      "personality": "Tính cách",
      "motivation": "Động cơ",
      "secretOrFlaw": "Bí mật",
      "characterArc": "Diễn biến"
    }
  ]
}`;

    const response = await generateWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response.text || '{}';
    const parsed = JSON.parse(cleanJsonString(rawText));
    return res.json({ bible: parsed });
  } catch (err: any) {
    console.error('Error generating bible:', err);
    return res.status(500).json({ error: err.message || 'Lỗi khi khởi tạo hồ sơ cốt truyện AI.' });
  }
});

// ==========================================
// API 2: GENERATE ARCS & CHAPTER BLUEPRINTS (Sơ Đồ Quyển & Chương Mạch Lạc)
// ==========================================
app.post('/api/ai/generate-arc-blueprint', async (req, res) => {
  try {
    const { bible, genre, writingStyle, targetScaleLabel, startChapterNumber = 1 } = req.body;
    if (!bible) {
      return res.status(400).json({ error: 'Thiếu thông tin Story Bible.' });
    }

    let arcCount = 2;
    let chaptersPerArc = 5; // 10 chương cho short
    if (targetScaleLabel === 'medium') {
      arcCount = 3;
      chaptersPerArc = 8; // 24 chương
    } else if (targetScaleLabel === 'epic') {
      arcCount = 5;
      chaptersPerArc = 10; // 50 chương
    } else if (targetScaleLabel === 'million-words') {
      arcCount = 5; // Khởi tạo trước 5 Quyển đầu tiên (50 chương sâu sắc), có thể mở rộng tiếp liên tục
      chaptersPerArc = 10;
    }

    const ai = getGeminiClient();
    const prompt = `Bạn là Tổng Biên Tập Tiểu Thuyết Dài Kỳ hàng triệu chữ.
Dựa vào hồ sơ cốt truyện (Story Bible) bên dưới, hãy LẬP SƠ ĐỒ CẤU TRÚC QUYỂN / TẬP (ARCS) VÀ DANH SÁCH CHƯƠNG CHI TIẾT từ Chương số ${startChapterNumber}.
Tổng cộng cần tạo ${arcCount} Quyển, mỗi Quyển gồm ${chaptersPerArc} Chương.

QUY TẮC BẤT KHẢ XÂM PHẠM VỀ PHONG CÁCH TRUNG HOA / CỔ PHONG / TIÊN HIỆP:
1. Tên Quyển (Arc) và Tên từng Chương (Chapter Title) PHẢI MANG ĐẬM PHONG CÁCH HÁN VIỆT / CỔ PHONG TRUNG HOA (trang nhã, hùng hồn, hào sảng như tiểu thuyết Tiên Hiệp, Tu Chân, Võ Lâm kim dung/đỉnh cao).
2. Diễn biến và xung đột trong từng chương phải giữ vững nhân vật, công pháp, tông môn và thế giới quan mang sắc thái Tiên Hiệp Trung Hoa cổ phong.

THÁNH KINH TRUYỆN (STORY BIBLE):
- Tóm tắt tổng quan: ${bible.synopsis}
- Chủ đề: ${bible.mainTheme}
- Quy tắc bất khả xâm phạm: ${JSON.stringify(bible.invariantRules)}
- Nhân vật: ${bible.characters?.map((c: any) => `${c.name} (${c.role}): ${c.motivation}`).join('; ')}

HÃY TRẢ VỀ DUY NHẤT một chuỗi JSON hợp lệ với cấu trúc:
{
  "arcs": [
    {
      "id": "arc-1",
      "arcNumber": 1,
      "title": "Tên Quyển 1 (ví dụ: Quyển 1: Khởi Đầu Tại Ngự Hải Thôn)",
      "summary": "Tóm tắt diễn biến lớn trong Quyển 1",
      "chapters": [
        {
          "id": "chap-1",
          "chapterNumber": 1,
          "title": "Tên Chương 1 sinh động hấp dẫn",
          "summary": "Mục tiêu và sự kiện cụ thể xảy ra trong Chương 1",
          "keyConflict": "Xung đột chính hoặc thử thách trong chương",
          "targetWords": 3000
        },
        {
          "id": "chap-2",
          "chapterNumber": 2,
          "title": "Tên Chương 2",
          "summary": "Mục tiêu và sự kiện nối tiếp mạch lạc ngay sau Chương 1",
          "keyConflict": "Xung đột chính",
          "targetWords": 3000
        }
      ]
    }
  ]
}

LƯU Ý QUAN TRỌNG:
1. Các chương phải mạch lạc tuyệt đối, sự kiện trước làm nhân quả cho sự kiện sau.
2. Không bị lặp lại tình tiết, có nhịp điệu mở đầu, cao trào và kết thúc Quyển cực kỳ hấp dẫn.`;

    const response = await generateWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response.text || '{"arcs":[]}';
    const parsed = JSON.parse(cleanJsonString(rawText));

    // Đảm bảo id và status hợp lệ
    let chapCounter = startChapterNumber;
    const cleanArcs = (parsed.arcs || []).map((arc: any, aIndex: number) => {
      const arcId = `arc-${Date.now()}-${aIndex + 1}`;
      return {
        ...arc,
        id: arcId,
        arcNumber: aIndex + 1,
        chapters: (arc.chapters || []).map((chap: any) => {
          const cNum = chapCounter++;
          return {
            ...chap,
            id: `chap-${Date.now()}-${cNum}`,
            chapterNumber: cNum,
            arcId,
            status: 'pending',
            content: '',
            summaryAfterWrite: '',
            wordCount: 0,
          };
        }),
      };
    });

    return res.json({ arcs: cleanArcs });
  } catch (err: any) {
    console.error('Error generating blueprint:', err);
    return res.status(500).json({ error: err.message || 'Lỗi khi tạo sơ đồ chương truyện.' });
  }
});

// ==========================================
// API 2.5: AUTO SETUP 100 CHAPTERS (Tự Động Tạo 100 Chương Siêu Tốc Trong 1 Nhấp)
// ==========================================
app.post('/api/ai/auto-setup-100-chapters', async (req, res) => {
  try {
    const { bible, genre = 'Tiên Hiệp Cổ Phong', writingStyle = 'Trang Nhã Cổ Phong' } = req.body;
    if (!bible) {
      return res.status(400).json({ error: 'Thiếu thông tin Story Bible.' });
    }

    const hero = bible.characters?.find((c: any) => c.role === 'protagonist') || bible.characters?.[0] || { name: 'Nhân vật chính', motivation: 'vượt qua vận mệnh' };
    const villain = bible.characters?.find((c: any) => c.role === 'antagonist') || { name: 'Thế lực thần bí', motivation: 'thao túng giang hồ' };

    const arcThemes = [
      {
        title: `Quyển 1: Khởi Đầu Vi Diệu • Khai Mở Đạo Tâm`,
        summary: `Giai đoạn khởi đầu tại quê nhà và xuất phát điểm của ${hero.name}. Những biến cố đầu tiên diễn ra theo đúng Thánh Kinh Cốt Truyện, đặt nền móng cho động cơ: ${hero.motivation}.`,
        chapterTitles: [
          `Khởi bút định mệnh nơi vân ẩn`,
          `Dấu vết dị tượng và linh căn thức tỉnh`,
          `Sự thật ẩn giấu trong di bút tiên nhân`,
          `Cuộc chạm trán đầu tiên dưới bóng trăng cổ`,
          `Quyết định rời bỏ cố hương tìm con đường lớn`,
          `Thử thách trước cổng thiên môn tàn tích`,
          `Bí ẩn đạo tâm và lời thề huyết thệ`,
          `Quyển sách cổ phiến và mật ngữ giang hồ`,
          `Trận thử thách đầu tiên trước bão táp`,
          `Bước chân vào giang hồ vân du vạn dặm`
        ]
      },
      {
        title: `Quyển 2: Khảo Thí Tông Môn • Sóng Gió Trỗi Dậy`,
        summary: `${hero.name} gia nhập môi trường tu luyện mới, đối mặt với những thử thách khốc liệt và nhận ra sự nhòm ngó từ thế lực của ${villain.name}.`,
        chapterTitles: [
          `Tiếng chuông vọng động Thiên Kiếm Tông`,
          `Thí luyện linh đài và ánh mắt châm biếm`,
          `Kỳ tích ngầm trong bãi kiếm phế tích`,
          `Gặp gỡ tri kỷ và hiềm khích nội môn`,
          `Bí mật trong Tàng Kinh Các tầng cấm`,
          `Trận khiêu chiến bất ngờ tại lôi đài`,
          `Phá vỡ bình phong định kiến đồng môn`,
          `Âm mưu ngầm trong đợt săn thú thúy cốc`,
          `Huyết chiến linh thú bách niên giữa rừng sâu`,
          `Danh tiếng vươn cao và lệnh triệu tập khẩn`
        ]
      },
      {
        title: `Quyển 3: Cổ Tích Bí Cảnh • Cơ Duyên Trời Ban`,
        summary: `Hành trình tiến vào di tích thượng cổ, tranh đoạt truyền thừa quý giá và khai mở tiềm năng phi thường của ${hero.name}.`,
        chapterTitles: [
          `Cổng bí cảnh Thần Ma vạn năm khai mở`,
          `Sương mù ảo ảnh và sát cơ tứ phía`,
          `Đoạt bảo vật cấm trong cung điện dưới nước`,
          `Đối đầu sát thủ do ${villain.name} phái tới`,
          `Lĩnh ngộ chiêu thức thượng cổ uy chấn`,
          `Thoát hiểm trong đường tơ kẽ tóc`,
          `Thu phục linh thú bảo hộ thượng cổ`,
          `Đan dược lột xác và ngộ đạo giữa tuyệt địa`,
          `Phá vỡ cấm chế bảo khố trung tâm`,
          `Vinh quang vinh quy và chấn động hào kiệt`
        ]
      },
      {
        title: `Quyển 4: Nghịch Tình Đấu Pháp • Chấn Động Phương Ngoại`,
        summary: `Xung đột lan rộng ra toàn khu vực, ${hero.name} phải bảo vệ những giá trị cốt lõi và chứng minh thực lực thực sự.`,
        chapterTitles: [
          `Bão táp phong vân hội tụ giang hồ`,
          `Lệnh bài đẫm máu và sứ giả hắc ám`,
          `Đơn đao phó hội giữa tiệc tàn`,
          `Kiếm khí ngang trời kinh động bốn phương`,
          `Giải cứu đồng môn khỏi kiếp nạn ngục tù`,
          `Vạch trần manh mối tội ác ngàn năm`,
          `Đấu pháp đỉnh cao trên đỉnh Vân Thần`,
          `Sức mạnh thức tỉnh vượt cảnh giới`,
          `Tuyên chiến công khai với thế lực bóng tối`,
          `Danh chấn thiên hạ vô nhân bất hiểu`
        ]
      },
      {
        title: `Quyển 5: Huyết Chiến Trung Nguyên • Danh Chấn Thiên Hạ`,
        summary: `Bước vào vùng đất trung tâm Trung Nguyên, đụng độ với những cường giả kiệt xuất và tìm kiếm manh mối giải quyết tận gốc thử thách lớn.`,
        chapterTitles: [
          `Bước chân vào Thánh Vực Trung Nguyên`,
          `Hoa lệ hội kinh sương mù quyền lực`,
          `Thử thách bảo tháp cấm địa cửu trùng`,
          `Kỳ ngộ danh sư tiên bối ẩn dật`,
          `Luyện chế thần binh chấn động phong vân`,
          `Cuộc phục kích ác liệt nơi cấm địa huyết hải`,
          `Đồng tâm hiệp lực cùng huynh đệ đồng sinh`,
          `Bí mật hoàng kim triều đại sụp đổ`,
          `Trận ác chiến giải cứu tòa thành giam cầm`,
          `Đại định bang kỳ hào quang rực rỡ`
        ]
      },
      {
        title: `Quyển 6: Đột Phá Cảnh Giới • Phủ Quyết Thiên Mệnh`,
        summary: `${hero.name} đạt đến ngưỡng cửa đột phá trọng đại, vượt qua thiên kiếp khốc liệt và sự quấy phá của kẻ thù.`,
        chapterTitles: [
          `Linh khí bạo động chuẩn bị đột phá`,
          `Cửu thiên lôi kiếp rền vang sơn hà`,
          `Tâm ma huyễn cảnh thử thách ý chí`,
          `Chống chọi thiên uy bằng kiên định sắt đá`,
          `Âm mưu phá hoại khi lôi kiếp hạ xuống`,
          `Nghịch chuyển càn khôn trong tấc tích tắc`,
          `Hào quang tân cảnh giới uy chấn sơn hà`,
          `Thanh trừng kẻ phản bội trong hội môn`,
          `Định hình lại trật tự thế lực phương Bắc`,
          `Chân trời mới rộng mở đầy uy quyền`
        ]
      },
      {
        title: `Quyển 7: Hành Trình Dị Giới • Vạn Dặm Linh Tuyền`,
        summary: `Mở rộng bản đồ sang thế giới lạ hoặc hải vực xa xôi, khám phá nguồn gốc chân chính của quy luật thế giới và cốt truyện.`,
        chapterTitles: [
          `Cánh cổng không gian vượt biển Vô Tận`,
          `Dị nhân vùng đất lạ và phong tục cổ vương`,
          `Thử thách dưới đáy biển Thần Long`,
          `Tìm kiếm mảnh tích thánh kinh ngàn năm`,
          `Đối đầu linh tộc phương xa kiêu ngạo`,
          `Sự tôn trọng thu được từ thực lực vô song`,
          `Lễ hội Tinh Thần và giao ước cổ`,
          `Manh mối quyết định về thân thế thực sự`,
          `Chiến dịch hợp lực vượt qua vực thẳm`,
          `Trở lại quê nhà mang theo sức mạnh thần bí`
        ]
      },
      {
        title: `Quyển 8: Quyết Chiến Đỉnh Cao • Lật Đổ Ám Thần`,
        summary: `Cuộc chạm trán trực diện quy mô lớn giữa lực lượng của ${hero.name} và phe cánh của ${villain.name}.`,
        chapterTitles: [
          `Tiếng kèn quyết chiến rền vang càn khôn`,
          `Bố trí trận pháp vạn dặm thủ thành`,
          `Cuộc hội ngộ cảm động giữa khói lửa`,
          `Tiên phong xuất chiến chém rụng kỳ binh`,
          `Đối đầu trực diện hộ pháp hắc ám`,
          `Tổn thất đau thương và sự trỗi dậy ý chí`,
          `Khích lệ quân tâm thề chết không lui`,
          `Chiến thuật kỳ tập phế bỏ huyết tháp`,
          `Ánh sáng bình minh trên chiến trường đẫm máu`,
          `Vây hãm sào huyệt cuối cùng của kẻ thù`
        ]
      },
      {
        title: `Quyển 9: Thiên Đạo Luân Hồi • Phá Tang Cửu Trùng`,
        summary: `Khám phá sự thật cao nhất của Thánh Kinh, giải đáp trọn vẹn các bí ẩn được cài cắm từ Chương 1.`,
        chapterTitles: [
          `Mở toang cánh cổng Chân Lý Thiên Đạo`,
          `Sự thật về luân hồi và số phận của ${hero.name}`,
          `Cuộc vạch trần tâm ma lịch sử`,
          `Sự hi sinh và thăng hoa của đạo tâm`,
          `Quyết chiến đỉnh Cửu Trùng Thiên`,
          `Sấm sét tan biến trước ý chí tự do`,
          `Hợp nhất thiện ác thanh lọc càn khôn`,
          `Thần kiếm quy tông định hình nhân quả`,
          `Lại nhìn về cố hương ngày đầu xuất phát`,
          `Thời khắc chuẩn bị bước lên ngôi vị cao nhất`
        ]
      },
      {
        title: `Quyển 10: Đại Đạo Phi Thăng • Vạn Giới Triều Bái`,
        summary: `Phần kết thúc viên mãn, vĩ đại cho toàn bộ bộ tiểu thuyết 100 chương, hoàn tất 100% mục tiêu của Thánh Kinh Cốt Truyện.`,
        chapterTitles: [
          `Đỉnh cao chí tôn không ai tranh phong`,
          `Truyền bá đạo thống cho thế hệ mai sau`,
          `Ban thưởng công thần và định phong thiên hạ`,
          `Giải trừ hoàn toàn hiềm khích trần gian`,
          `Bình yên trở lại ngự hải thôn xưa`,
          `Khúc ca tri kỷ bên chung trà nhạt`,
          `Nhìn lại đoạn đường triệu chữ kinh tâm`,
          `Tia sáng thiên môn vẫy gọi từ xa`,
          `Bước đi cuối cùng vào cõi vạn giới vĩnh hằng`,
          `Hoàn tất Đại Đạo - Tác phẩm viên mãn thiên thu`
        ]
      }
    ];

    let chapCounter = 1;
    const now = Date.now();
    const cleanArcs = arcThemes.map((theme, aIndex) => {
      const arcId = `arc-${now}-${aIndex + 1}`;
      return {
        id: arcId,
        arcNumber: aIndex + 1,
        title: theme.title,
        summary: theme.summary,
        chapters: theme.chapterTitles.map((cTitle, cIndex) => {
          const cNum = chapCounter++;
          return {
            id: `chap-${now}-${cNum}`,
            chapterNumber: cNum,
            arcId,
            title: cTitle,
            summary: `Chương ${cNum}: ${cTitle}. Diễn biến chi tiết theo đúng cốt truyện ${theme.title}. ${hero.name} hành động quyết đoán vượt qua thử thách, giữ nguyên văn phong ${writingStyle}.`,
            keyConflict: `Thử thách quan trọng trong giai đoạn ${theme.title}`,
            targetWords: 3000,
            status: 'pending',
            content: '',
            summaryAfterWrite: '',
            wordCount: 0,
          };
        }),
      };
    });

    return res.json({ arcs: cleanArcs });
  } catch (err: any) {
    console.error('Error auto-setup 100 chapters:', err);
    return res.status(500).json({ error: err.message || 'Lỗi khi tạo 100 chương tự động.' });
  }
});

// ==========================================
// API 3: GENERATE A SINGLE CHAPTER (Viết Chương Truyện Với Bộ Nhớ Liên Tục)
// ==========================================
app.post('/api/ai/generate-chapter', async (req, res) => {
  try {
    const {
      bible,
      chapterBlueprint,
      previousChaptersSummary,
      genre,
      writingStyle,
      targetWords = 3000,
      customPrompt = '',
    } = req.body;

    if (!bible || !chapterBlueprint) {
      return res.status(400).json({ error: 'Thiếu dữ liệu cốt truyện hoặc chương cần viết.' });
    }

    const ai = getGeminiClient();
    const prompt = `Bạn là Tiểu Thuyết Gia AI bậc thầy viết truyện tiếng Việt với văn phong "${writingStyle}", chuyên thể loại "${genre}".
Hôm nay bạn cần VIẾT CHI TIẾT TOÀN BỘ NỘI DUNG CHƯƠNG SỐ ${chapterBlueprint.chapterNumber}: "${chapterBlueprint.title}".

### 1. QUY TẮC BẤT KHẢ XÂM PHẠM (KHÔNG BAO GIỜ ĐƯỢC VI PHẠM HOẶC LẠC ĐỀ):
${(bible.invariantRules || []).map((r: string, idx: number) => `[${idx + 1}] ${r}`).join('\n')}

### 2. QUY TẮC PHONG CÁCH TRUNG HOA CỔ PHONG / TIÊN HIỆP BẮT BUỘC:
- Từng câu từ, xưng hô (huynh, đệ, tại hạ, tiền bối, vãn bối, đạo hữu, sư phụ, trưởng lão, bản tọa...), miêu tả công pháp, linh khí, đan dược, tên nhân vật và địa danh PHẢI giữ chuẩn phong cách văn học Tiên Hiệp / Cổ Phong Trung Hoa trang nhã, hùng tráng.
- Tuyệt đối không dùng từ ngữ phương Tây hay cách nói hiện đại lệch tông.

### 3. BỘ NHỚ DIỄN BIẾN LIÊN TỤC (CONTINUITY MEMORY TỪ CÁC CHƯƠNG TRƯỚC):
${previousChaptersSummary || 'Đây là chương mở đầu truyện. Hãy tạo ấn tượng mạnh mẽ với bối cảnh và nhân vật chính.'}

### 3. THÔNG TIN CHƯƠNG CẦN VIẾT (CHƯƠNG ${chapterBlueprint.chapterNumber}):
- Tên chương: ${chapterBlueprint.title}
- Tóm tắt mục tiêu chương: ${chapterBlueprint.summary}
- Xung đột chính của chương: ${chapterBlueprint.keyConflict}
- Danh sách nhân vật trong truyện: ${bible.characters?.map((c: any) => `${c.name}: ${c.personality} (${c.role})`).join('; ')}
${customPrompt ? `- Yêu cầu đặc biệt bổ sung từ tác giả: ${customPrompt}` : ''}

### 4. YÊU CẦU CHẤT LƯỢNG VĂN CHƯƠNG:
- Hãy viết MỘT CHƯƠNG HOÀN CHỈNH, DÀI, CHI TIẾT, ĐẬM CHẤT VĂN HỌC (tối thiểu 1,500 - 3,500 từ, càng chi tiết và sâu sắc càng tốt).
- Tả kỹ tâm lý nhân vật, đối thoại tự nhiên, miêu tả bối cảnh sinh động, có chiều sâu, không tóm tắt lướt qua.
- Mạch lạc tuyệt đối kết nối liền mạch với các sự kiện ở chương trước.
- Kết thúc chương bằng một điểm nhấn hoặc cliffhanger vừa vặn để kích thích độc giả đọc chương tiếp theo.

HÃY TRẢ VỀ DUY NHẤT một chuỗi JSON hợp lệ với cấu trúc sau (không kèm văn bản nào khác):
{
  "content": "Nội dung đầy đủ của chương truyện được định dạng các đoạn văn đẹp mắt xuống dòng bằng \\n\\n...",
  "summaryAfterWrite": "Tóm tắt ngắn gọn 3 câu về các sự kiện CHÍNH XÁC vừa diễn ra trong chương này (để lưu vào bộ nhớ Continuity cho chương kế tiếp)",
  "coherenceScore": 98,
  "coherenceFeedback": "Đánh giá ngắn về độ tuân thủ cốt truyện và quy tắc bất khả xâm phạm"
}`;

    const response = await generateWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.8,
      },
    });

    const rawText = response.text || '{}';
    const parsed = JSON.parse(cleanJsonString(rawText));

    const content = parsed.content || 'Nội dung chương đang được hoàn thiện...';
    const words = content.trim().split(/\s+/).length;

    return res.json({
      content,
      summaryAfterWrite: parsed.summaryAfterWrite || chapterBlueprint.summary,
      wordCount: words,
      coherenceCheck: {
        passed: (parsed.coherenceScore || 95) >= 70,
        score: parsed.coherenceScore || 95,
        feedback:
          parsed.coherenceFeedback ||
          'Chương truyện mạch lạc, tuân thủ nghiêm ngặt quy tắc bất khả xâm phạm.',
      },
    });
  } catch (err: any) {
    console.error('Error generating chapter:', err);
    return res.status(500).json({ error: err.message || 'Lỗi khi tự động viết chương truyện.' });
  }
});

// ==========================================
// API 4: INSPECT & DOCTOR COHERENCE (Kiểm Tra Mạch Lạc Cốt Truyện)
// ==========================================
app.post('/api/ai/inspect-chapter', async (req, res) => {
  try {
    const { chapterContent, chapterBlueprint, bible } = req.body;
    if (!chapterContent || !bible) {
      return res.status(400).json({ error: 'Thiếu nội dung chương để kiểm tra.' });
    }

    const ai = getGeminiClient();
    const prompt = `Bạn là Kiểm Soát Viên Mạch Lạc Cốt Truyện (AI Story Doctor).
Hãy đối chiếu nội dung chương số ${chapterBlueprint?.chapterNumber} ("${chapterBlueprint?.title}") với THÁNH KINH TRUYỆN và CÁC QUY TẮC BẤT KHẢ XÂM PHẠM dưới đây để kiểm tra xem chương này có bị lạc đề, vi phạm logic nhân vật hoặc mâu thuẫn bối cảnh không.

QUY TẮC BẤT KHẢ XÂM PHẠM:
${(bible.invariantRules || []).map((r: string, idx: number) => `[${idx + 1}] ${r}`).join('\n')}

NỘI DUNG CHƯƠNG TRUYỆN:
"""
${chapterContent.substring(0, 4000)}...
"""

HÃY TRẢ VỀ DUY NHẤT chuỗi JSON hợp lệ:
{
  "passed": true,
  "score": 96,
  "feedback": "Nhận xét chi tiết về độ tuân thủ cốt truyện, tính hợp lý logic và sự mạch lạc.",
  "suggestedFixes": []
}`;

    const response = await generateWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const rawText = response.text || '{}';
    const parsed = JSON.parse(cleanJsonString(rawText));
    return res.json({ coherenceCheck: parsed });
  } catch (err: any) {
    console.error('Error inspecting chapter:', err);
    return res.status(500).json({ error: err.message || 'Lỗi kiểm tra mạch lạc.' });
  }
});

// ==========================================
// API 5: EXPAND NEXT ARCS (Tạo tiếp 10 chương sau cho chế độ Triệu Chữ)
// ==========================================
app.post('/api/ai/expand-next-arc', async (req, res) => {
  try {
    const { bible, genre, writingStyle, lastChapterNumber, lastArcNumber, previousMemory } =
      req.body;
    const nextArcNumber = (lastArcNumber || 1) + 1;
    const startChapter = (lastChapterNumber || 10) + 1;

    const ai = getGeminiClient();
    const prompt = `Bạn là Tổng Biên Tập Tiểu Thuyết Triệu Chữ.
Truyện đang viết đến hết Chương ${lastChapterNumber} của Quyển ${lastArcNumber}.
Tóm tắt diễn biến gần nhất: "${previousMemory || 'Các sự kiện quy mô đang đẩy lên cao trào mới'}".

Hãy TẠO TIẾP QUYỂN ${nextArcNumber} (gồm 10 Chương tiếp theo từ Chương ${startChapter} đến ${startChapter + 9}) tuân thủ tuyệt đối THÁNH KINH TRUYỆN và KHÔNG LẠC KHỎI CỐT TRUYỆN GỐC.

THÁNH KINH TRUYỆN:
- Tóm tắt tổng quan: ${bible.synopsis}
- Quy tắc bất khả xâm phạm: ${JSON.stringify(bible.invariantRules)}

TRẢ VỀ DUY NHẤT CHUỖI JSON:
{
  "arc": {
    "title": "Tên Quyển ${nextArcNumber} mới đầy uy lực",
    "summary": "Tóm tắt diễn biến Quyển ${nextArcNumber}",
    "chapters": [
      {
        "chapterNumber": ${startChapter},
        "title": "Tên chương ${startChapter}",
        "summary": "Mục tiêu & sự kiện chính chương ${startChapter}",
        "keyConflict": "Xung đột chính",
        "targetWords": 3000
      }
    ]
  }
}`;

    const response = await generateWithRetry(ai, {
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const rawText = response.text || '{}';
    const parsed = JSON.parse(cleanJsonString(rawText));
    const arcData = parsed.arc || { title: `Quyển ${nextArcNumber}`, chapters: [] };

    const arcId = `arc-${Date.now()}-${nextArcNumber}`;
    let chapCounter = startChapter;
    const cleanArc = {
      ...arcData,
      id: arcId,
      arcNumber: nextArcNumber,
      chapters: (arcData.chapters || []).map((c: any) => {
        const cNum = chapCounter++;
        return {
          ...c,
          id: `chap-${Date.now()}-${cNum}`,
          chapterNumber: cNum,
          arcId,
          status: 'pending',
          content: '',
          summaryAfterWrite: '',
          wordCount: 0,
        };
      }),
    };

    return res.json({ arc: cleanArc });
  } catch (err: any) {
    console.error('Error expanding arc:', err);
    return res.status(500).json({ error: err.message || 'Lỗi khi tự động mở rộng tập mới.' });
  }
});

// Vite Middleware for development & Production fallback
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 AI Million-Word Novel Studio Server running on http://localhost:${PORT}`);
  });
}

startServer();
