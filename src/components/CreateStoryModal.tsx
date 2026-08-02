import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  X,
  Wand2,
  CheckCircle2,
  Flame,
  ShieldAlert,
  Layers,
  Award,
} from 'lucide-react';
import { StoryGenre, WritingStyle, StoryProject } from '../types';
import { SAMPLE_TEMPLATES, createInitialStoryProject } from '../data/templates';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (project: StoryProject) => void;
}

export const CreateStoryModal: React.FC<CreateStoryModalProps> = ({
  isOpen,
  onClose,
  onProjectCreated,
}) => {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<StoryGenre>('Tiên Hiệp Cổ Phong');
  const [writingStyle, setWritingStyle] = useState<WritingStyle>('Trang Nhã Cổ Phong');
  const [scaleLabel, setScaleLabel] = useState<StoryProject['targetScaleLabel']>('million-words');
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectTemplate = (id: string) => {
    const tmpl = SAMPLE_TEMPLATES.find((t) => t.id === id);
    if (!tmpl) return;
    setTitle(tmpl.title);
    setGenre(tmpl.genre);
    setWritingStyle(tmpl.writingStyle);
    setSummary(tmpl.summary);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      setError('Vui lòng nhập đoạn tóm tắt ngắn cho câu truyện của bạn.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // 1. Tạo Project khởi tạo
      const newProject = createInitialStoryProject(title, summary, genre, writingStyle, scaleLabel);

      // 2. Gọi API tạo Story Bible (Thánh Kinh Truyện & Quy tắc bất khả xâm phạm)
      const bibleRes = await fetch('/api/ai/generate-bible', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: newProject.inputSummary,
          genre: newProject.genre,
          writingStyle: newProject.writingStyle,
          title: newProject.title,
        }),
      });

      if (!bibleRes.ok) {
        const errData = await bibleRes.json().catch(() => ({}));
        throw new Error(errData.error || 'Lỗi khi tạo Thánh Kinh Truyện AI.');
      }

      const bibleData = await bibleRes.json();
      const generatedBible = bibleData.bible || newProject.bible;

      newProject.bible = {
        ...generatedBible,
        synopsis: generatedBible.synopsis || newProject.inputSummary,
        invariantRules: generatedBible.invariantRules || newProject.bible.invariantRules,
        worldRules: generatedBible.worldRules || newProject.bible.worldRules,
        characters: generatedBible.characters || [],
      };

      // 3. Gọi API tạo Sơ đồ Quyển & Chương (Arc Blueprint)
      const bpRes = await fetch('/api/ai/generate-arc-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bible: newProject.bible,
          genre: newProject.genre,
          writingStyle: newProject.writingStyle,
          targetScaleLabel: newProject.targetScaleLabel,
          startChapterNumber: 1,
        }),
      });

      if (bpRes.ok) {
        const bpData = await bpRes.json();
        newProject.arcs = bpData.arcs || [];
      }

      // Cập nhật thống kê ban đầu
      let planned = 0;
      newProject.arcs.forEach((arc) => {
        planned += arc.chapters.length;
      });
      newProject.stats.totalChaptersPlanned = planned;

      onProjectCreated(newProject);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Có lỗi xảy ra khi tạo dự án.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto text-stone-100 p-6 relative">
        <button
          onClick={onClose}
          disabled={isGenerating}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Wand2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Kiến Tạo Tiểu Thuyết Dài Kỳ Triệu Chữ
            </h2>
            <p className="text-xs text-stone-400">
              Chỉ cần 1 đoạn tóm tắt ngắn, AI sẽ thiết lập cốt truyện mạch lạc và tự động viết từ đầu đến cuối
            </p>
          </div>
        </div>

        {/* Templates selector */}
        <div className="mb-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
            Chọn nhanh từ 5 Danh Tác Cổ Phong / Tiên Hiệp Trung Hoa (hoặc tự nhập phía dưới)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SAMPLE_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTemplate(t.id)}
                className="text-left p-3 rounded-lg border border-stone-800 bg-stone-800/40 hover:bg-stone-800 hover:border-amber-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-amber-300">{t.badge}</div>
                  <div className="text-sm font-bold text-white mt-1">{t.title}</div>
                  <div className="text-xs text-stone-400 mt-1 line-clamp-2">{t.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-800/80 rounded-lg text-red-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1">
              Tên Tiểu Thuyết (Tùy chọn)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thương Khung Vạn Kiếm Lục, Cửu Long Trấn Thiên Quyết..."
              className="w-full bg-stone-800/80 border border-stone-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Thể Loại Truyện
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value as StoryGenre)}
                className="w-full bg-stone-800/80 border border-stone-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Tiên Hiệp Cổ Phong">Tiên Hiệp Cổ Phong (Tu Tiên, Nghịch Thiên)</option>
                <option value="Huyền Huyễn Cổ Phong">Huyền Huyễn Cổ Phong (Dị Giới, Tông Môn)</option>
                <option value="Kiếm Hiệp Võ Lâm">Kiếm Hiệp Võ Lâm (Giang Hồ Cổ Phong)</option>
                <option value="Cung Đấu Quyền Mưu">Cung Đấu Quyền Mưu (Cổ Trang, Trọng Sinh)</option>
                <option value="Mạt Thế Cổ Phong">Mạt Thế Cổ Phong (Hệ Thống, Sảng Văn)</option>
                <option value="Tu Tiên Đô Thị">Tu Tiên Đô Thị (Dị Năng Cổ Phong)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Phong Cách Văn Phong
              </label>
              <select
                value={writingStyle}
                onChange={(e) => setWritingStyle(e.target.value as WritingStyle)}
                className="w-full bg-stone-800/80 border border-stone-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="Trang Nhã Cổ Phong">Cổ Phong Trang Nhã & Hán Việt</option>
                <option value="Hào Sảng Hùng Tráng">Hào Sảng Hùng Tráng & Tiên Khí</option>
                <option value="Trầm Mặc Kịch Tính">Trầm Mặc Kịch Tính & Sâu Sắc</option>
                <option value="Sảng Văn Lôi Cuốn">Sảng Văn Lôi Cuốn & Bá Đạo</option>
                <option value="Quyền Mưu Tâm Kế">Quyền Mưu Tâm Kế & Thâm Sâu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-300 mb-1">
                Quy Mô (Số chữ mục tiêu)
              </label>
              <select
                value={scaleLabel}
                onChange={(e) => setScaleLabel(e.target.value as StoryProject['targetScaleLabel'])}
                className="w-full bg-stone-800/80 border border-stone-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="million-words">🏆 Triệu Chữ Marathon (100+ Chương)</option>
                <option value="epic">📚 Trường Thiên (50 Chương - 150k từ)</option>
                <option value="medium">📖 Trung Bình (25 Chương - 75k từ)</option>
                <option value="short">📝 Ngắn (10 Chương - 30k từ)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-300 mb-1">
              Đoạn Tóm Tắt Cốt Truyện Gốc (1 câu hoặc 1 đoạn ngắn)
              <span className="text-amber-400 ml-1">*</span>
            </label>
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Nhập ý tưởng của bạn... Ví dụ: Một thiếu niên mù lòa ở Ngự Hải Thôn vô tình nhặt được một mảnh tàn kiếm Thái Cổ..."
              className="w-full bg-stone-800/80 border border-stone-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
            />
            <p className="text-xs text-stone-400 mt-1">
              AI sẽ tự động sinh Hồ sơ nhân vật, Quy tắc bất khả xâm phạm và Sơ đồ chương mạch lạc từ đoạn tóm tắt này.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
            >
              Hủy
            </button>

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white shadow-lg shadow-amber-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>AI Đang Kiến Tạo Thánh Kinh & Sơ Đồ...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Kiến Tạo Thánh Kinh & Sơ Đồ Truyện</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
