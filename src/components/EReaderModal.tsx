import React, { useState } from 'react';
import {
  BookOpen,
  X,
  Type,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Download,
  List,
} from 'lucide-react';
import { StoryProject, ChapterBlueprint } from '../types';
import { exportStoryProject } from '../utils/storage';

interface EReaderModalProps {
  isOpen: boolean;
  project: StoryProject | null;
  onClose: () => void;
}

export const EReaderModal: React.FC<EReaderModalProps> = ({
  isOpen,
  project,
  onClose,
}) => {
  const [theme, setTheme] = useState<'classic' | 'light' | 'dark' | 'sepia'>('classic');
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans' | 'mono'>('serif');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('lg');
  const [currentChapIdx, setCurrentChapIdx] = useState(0);

  if (!isOpen || !project) return null;

  const allCompletedChapters: ChapterBlueprint[] = [];
  (project.arcs || []).forEach((arc) => {
    (arc.chapters || []).forEach((chap) => {
      if (chap.status === 'completed' && chap.content) {
        allCompletedChapters.push(chap);
      }
    });
  });

  const activeChap =
    allCompletedChapters.length > 0 ? allCompletedChapters[currentChapIdx] : null;

  const getThemeClasses = () => {
    switch (theme) {
      case 'classic':
        return 'bg-[#faf8f5] text-[#222222] selection:bg-[#ecdcc3]';
      case 'light':
        return 'bg-white text-stone-900 selection:bg-amber-100';
      case 'dark':
        return 'bg-[#111111] text-[#e5e5e5] selection:bg-amber-900/40';
      case 'sepia':
        return 'bg-[#f4ecd8] text-[#433422] selection:bg-[#dfd0b1]';
    }
  };

  const getFontFamilyClass = () => {
    switch (fontFamily) {
      case 'serif':
        return 'font-serif';
      case 'sans':
        return 'font-sans';
      case 'mono':
        return 'font-mono';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm':
        return 'text-sm leading-relaxed';
      case 'base':
        return 'text-base leading-relaxed';
      case 'lg':
        return 'text-lg leading-loose';
      case 'xl':
        return 'text-xl leading-loose';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-stone-950/90 backdrop-blur-md">
      {/* TOOLBAR */}
      <div className="h-16 border-b border-stone-800 bg-stone-900 px-4 sm:px-6 flex items-center justify-between text-stone-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center text-white">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white truncate max-w-[200px] sm:max-w-md">
              {project.title}
            </h2>
            <p className="text-xs text-stone-400">
              Trình đọc e-reader • {project.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ
            </p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* THEME PICKER */}
          <div className="flex items-center gap-1 bg-stone-800 p-1 rounded-lg border border-stone-700">
            <button
              onClick={() => setTheme('classic')}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                theme === 'classic' ? 'bg-[#faf8f5] text-[#222]' : 'text-stone-400 hover:text-white'
              }`}
              title="Giấy Cổ Điển"
            >
              Cổ Điển
            </button>
            <button
              onClick={() => setTheme('sepia')}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                theme === 'sepia' ? 'bg-[#f4ecd8] text-[#433422]' : 'text-stone-400 hover:text-white'
              }`}
              title="Sepia"
            >
              Sepia
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                theme === 'dark' ? 'bg-stone-950 text-white' : 'text-stone-400 hover:text-white'
              }`}
              title="Tối Huyền Bí"
            >
              Tối
            </button>
          </div>

          {/* FONT SELECTOR */}
          <div className="hidden md:flex items-center gap-1 bg-stone-800 p-1 rounded-lg border border-stone-700">
            <button
              onClick={() => setFontFamily('serif')}
              className={`px-2.5 py-1 rounded text-xs font-serif ${
                fontFamily === 'serif' ? 'bg-amber-600 text-white font-bold' : 'text-stone-400 hover:text-white'
              }`}
              title="Phông chữ có chân mang phong cách Cổ Phong Hán Việt"
            >
              Cổ Phong
            </button>
            <button
              onClick={() => setFontFamily('sans')}
              className={`px-2.5 py-1 rounded text-xs font-sans ${
                fontFamily === 'sans' ? 'bg-amber-600 text-white font-bold' : 'text-stone-400 hover:text-white'
              }`}
              title="Phông chữ không chân hiện đại rõ nét"
            >
              Hiện Đại
            </button>
          </div>

          {/* FONT SIZE */}
          <div className="hidden lg:flex items-center gap-1 bg-stone-800 p-1 rounded-lg border border-stone-700">
            <button
              onClick={() => setFontSize('base')}
              className={`px-2 py-1 rounded text-xs ${
                fontSize === 'base' ? 'bg-amber-600 text-white font-bold' : 'text-stone-400'
              }`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('lg')}
              className={`px-2 py-1 rounded text-sm ${
                fontSize === 'lg' ? 'bg-amber-600 text-white font-bold' : 'text-stone-400'
              }`}
            >
              A+
            </button>
            <button
              onClick={() => setFontSize('xl')}
              className={`px-2 py-1 rounded text-base ${
                fontSize === 'xl' ? 'bg-amber-600 text-white font-bold' : 'text-stone-400'
              }`}
            >
              A++
            </button>
          </div>

          {/* DOWNLOAD */}
          <button
            onClick={() => exportStoryProject(project, 'html')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tải Sách (HTML/EPUB)</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* READER VIEWPORT */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div
          className={`max-w-3xl mx-auto rounded-2xl shadow-2xl p-6 sm:p-14 min-h-[80vh] transition-colors ${getThemeClasses()} ${getFontFamilyClass()}`}
        >
          {activeChap ? (
            <div>
              <div
                className={`text-center font-bold tracking-widest uppercase text-xs mb-3 ${
                  theme === 'dark' ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                — TIỂU THUYẾT: {project.title.toUpperCase()} —
              </div>
              <h1
                className={`text-2xl sm:text-4xl font-extrabold text-center mb-2 ${
                  theme === 'dark' ? 'text-amber-400' : 'text-[#8c2d19]'
                }`}
              >
                Chương {activeChap.chapterNumber}: {activeChap.title}
              </h1>
              <div
                className={`text-center text-xs italic mb-10 pb-4 border-b ${
                  theme === 'dark' ? 'text-stone-500 border-stone-800' : 'text-stone-500 border-stone-200'
                }`}
              >
                Số từ: {activeChap.wordCount?.toLocaleString('vi-VN')} từ
              </div>

              {/* CONTENT PARAGRAPHS */}
              <div className={`space-y-6 ${getFontSizeClass()}`}>
                {activeChap.content
                  .split('\n')
                  .filter((line) => line.trim().length > 0)
                  .map((para, i) => (
                    <p key={i} className="text-justify indent-6">
                      {para.trim()}
                    </p>
                  ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-3 opacity-60" />
              <h3 className="text-lg font-bold">Chưa có chương nào được viết hoàn chỉnh</h3>
              <p className="text-sm text-stone-500 mt-1">
                Hãy quay lại mục "Sơ Đồ Chương & Viết Hàng Loạt" và bấm nút Tự Động Viết Hàng Loạt (Auto Run) để AI viết truyện cho bạn.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER NAVIGATOR */}
      {allCompletedChapters.length > 0 && (
        <div className="h-16 border-t border-stone-800 bg-stone-900 px-4 sm:px-6 flex items-center justify-between text-stone-300">
          <button
            onClick={() => setCurrentChapIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentChapIdx === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-sm font-semibold disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Chương Trước</span>
          </button>

          <div className="text-xs sm:text-sm font-medium">
            Chương {currentChapIdx + 1} / {allCompletedChapters.length} hoàn thành
          </div>

          <button
            onClick={() =>
              setCurrentChapIdx((prev) =>
                Math.min(allCompletedChapters.length - 1, prev + 1)
              )
            }
            disabled={currentChapIdx === allCompletedChapters.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold disabled:opacity-40 transition-colors"
          >
            <span>Chương Sau</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
