export type StoryGenre =
  | 'tiên-hiệp'
  | 'kiếm-hiệp'
  | 'ngôn-tình'
  | 'sci-fi'
  | 'cyberpunk'
  | 'huyền-huyễn'
  | 'trinh-thám'
  | 'mạt-thế'
  | 'đô-thị'
  | string;

export type WritingStyle =
  | 'hùng-tráng'
  | 'trữ-tình'
  | 'căng-thẳng'
  | 'cổ-phong'
  | 'hài-hước'
  | 'hiện-thực'
  | string;

export interface CharacterProfile {
  id: string;
  name: string;
  role: 'protagonist' | 'antagonist' | 'supporting' | 'mentor' | 'neutral';
  shortTitle: string; // ví dụ: "Kiếm Thần Vô Danh", "Thái Tử Phi Phiêu Bạt"
  appearance: string; // Ngoại hình
  personality: string; // Tính cách chính
  motivation: string; // Động cơ, mục tiêu sống
  secretOrFlaw: string; // Bí mật hoặc điểm yếu
  characterArc: string; // Tiến trình phát triển tâm lý suốt truyện
}

export interface StoryBible {
  synopsis: string; // Tóm tắt toàn bộ diễn biến từ đầu tới cuối
  worldRules: string[]; // Các quy tắc về thế giới, tu luyện, công nghệ, bối cảnh
  invariantRules: string[]; // Quy tắc bất khả xâm phạm (chống lạc đề, chống sai lệch logic)
  characters: CharacterProfile[]; // Hồ sơ nhân vật
  mainTheme: string; // Chủ đề tư tưởng cốt lõi
}

export interface CoherenceCheckResult {
  passed: boolean;
  score: number; // 0 - 100
  feedback: string;
  suggestedFixes?: string[];
}

export interface ChapterBlueprint {
  id: string;
  chapterNumber: number; // Chương 1, 2, 3...
  arcId: string;
  title: string; // Tên chương
  summary: string; // Mục tiêu & sự kiện chính trong chương
  keyConflict: string; // Xung đột, thử thách lớn nhất trong chương
  targetWords: number; // Số chữ mục tiêu
  status: 'pending' | 'generating' | 'completed' | 'error';
  content: string; // Nội dung văn bản chương truyện
  summaryAfterWrite: string; // Tóm tắt diễn biến đã xảy ra thực tế (dùng cho bộ nhớ continuity)
  wordCount: number;
  coherenceCheck?: CoherenceCheckResult;
  updatedAt?: string;
}

export interface StoryArc {
  id: string;
  arcNumber: number; // Quyển 1, Quyển 2...
  title: string; // Tên Quyển / Tập
  summary: string; // Tóm tắt tổng quan Quyển / Tập
  chapters: ChapterBlueprint[];
}

export interface StoryProject {
  id: string;
  title: string;
  genre: StoryGenre;
  writingStyle: WritingStyle;
  targetScaleLabel: 'short' | 'medium' | 'epic' | 'million-words'; // 10 chương, 30 chương, 60 chương, Triệu chữ (100+ chương)
  inputSummary: string; // Đoạn tóm tắt gốc của người dùng
  bible: StoryBible;
  arcs: StoryArc[];
  stats: {
    totalWordsGenerated: number;
    totalChaptersCompleted: number;
    totalChaptersPlanned: number;
    coherenceAverageScore: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SampleStoryTemplate {
  id: string;
  title: string;
  genre: StoryGenre;
  writingStyle: WritingStyle;
  summary: string;
  description: string;
  badge: string;
}
