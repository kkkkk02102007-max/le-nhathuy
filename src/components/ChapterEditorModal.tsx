import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Save,
  ShieldCheck,
  RefreshCw,
  Edit3,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { StoryProject, ChapterBlueprint, CoherenceCheckResult } from '../types';

interface ChapterEditorModalProps {
  isOpen: boolean;
  chapter: ChapterBlueprint | null;
  project: StoryProject | null;
  onClose: () => void;
  onSaveChapter: (updatedChapter: ChapterBlueprint) => void;
}

export const ChapterEditorModal: React.FC<ChapterEditorModalProps> = ({
  isOpen,
  chapter,
  project,
  onClose,
  onSaveChapter,
}) => {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [summaryAfterWrite, setSummaryAfterWrite] = useState('');
  const [isInspecting, setIsInspecting] = useState(false);
  const [coherenceResult, setCoherenceResult] = useState<CoherenceCheckResult | undefined>(
    undefined
  );

  useEffect(() => {
    if (chapter) {
      setContent(chapter.content || '');
      setTitle(chapter.title || '');
      setSummaryAfterWrite(chapter.summaryAfterWrite || chapter.summary || '');
      setCoherenceResult(chapter.coherenceCheck);
    }
  }, [chapter]);

  if (!isOpen || !chapter || !project) return null;

  const handleSave = () => {
    const words = content.trim().split(/\s+/).length;
    onSaveChapter({
      ...chapter,
      title,
      content,
      summaryAfterWrite,
      wordCount: words,
      coherenceCheck: coherenceResult,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  const handleInspectCoherence = async () => {
    if (!content.trim()) return;
    setIsInspecting(true);
    try {
      const res = await fetch('/api/ai/inspect-chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterContent: content,
          chapterBlueprint: chapter,
          bible: project.bible,
        }),
      });

      if (!res.ok) throw new Error('Lỗi từ AI Story Doctor');
      const data = await res.json();
      setCoherenceResult(data.coherenceCheck);
    } catch (err) {
      console.error(err);
      alert('Không thể kiểm tra mạch lạc ngay lúc này.');
    } finally {
      setIsInspecting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto text-stone-100 p-6 relative flex flex-col">
        {/* TOP HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold">
              #{chapter.chapterNumber}
            </div>
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent font-bold text-lg text-white focus:outline-none focus:border-b focus:border-amber-500 w-full"
              />
              <p className="text-xs text-stone-400">
                Quyển & Chương • Thể loại: {project.genre}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleInspectCoherence}
              disabled={isInspecting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-green-300 border border-stone-700 text-xs font-bold transition-colors disabled:opacity-50"
              title="Khám nghiệm tính mạch lạc và chuẩn cốt truyện"
            >
              {isInspecting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                  <span>Đang Kiểm Tra...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-green-400" />
                  <span>AI Story Doctor</span>
                </>
              )}
            </button>

            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Lưu</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* COHERENCE DOCTOR BANNER (IF AVAILABLE) */}
        {coherenceResult && (
          <div
            className={`p-4 rounded-xl border mb-4 flex items-start gap-3 ${
              coherenceResult.passed
                ? 'bg-green-950/30 border-green-800/80 text-green-300'
                : 'bg-amber-950/30 border-amber-800/80 text-amber-300'
            }`}
          >
            {coherenceResult.passed ? (
              <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-1">
                AI Story Doctor • Điểm Mạch Lạc: {coherenceResult.score}/100
              </div>
              <p className="text-xs leading-relaxed text-stone-300">
                {coherenceResult.feedback}
              </p>
            </div>
          </div>
        )}

        {/* EDITOR AREA */}
        <div className="flex-1 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wider mb-1">
              Nội dung chương truyện ({content.trim().split(/\s+/).length.toLocaleString('vi-VN')} từ)
            </label>
            <textarea
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-sm text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed font-serif"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              Bộ Nhớ Diễn Biến Sau Chương Này (Continuity Memory - AI sẽ đọc cho chương kế tiếp)
            </label>
            <textarea
              rows={2}
              value={summaryAfterWrite}
              onChange={(e) => setSummaryAfterWrite(e.target.value)}
              placeholder="Tóm tắt 2-3 câu sự kiện quan trọng nhất vừa xảy ra..."
              className="w-full bg-stone-950 border border-stone-800 rounded-lg p-3 text-xs text-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-800 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-lg transition-colors"
          >
            Lưu Chương
          </button>
        </div>
      </div>
    </div>
  );
};
