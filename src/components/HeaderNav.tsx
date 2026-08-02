import React from 'react';
import {
  BookOpen,
  Plus,
  Sparkles,
  Download,
  FolderOpen,
  Layers,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Feather,
  Scroll,
  Flame,
} from 'lucide-react';
import { StoryProject } from '../types';

interface HeaderNavProps {
  projects: StoryProject[];
  activeProject: StoryProject | null;
  onSelectProject: (id: string) => void;
  onOpenCreateModal: () => void;
  onOpenTemplatesModal: () => void;
  onOpenExportModal: () => void;
  onOpenEReader: () => void;
  activeTab: 'studio' | 'bible' | 'blueprint' | 'reader';
  setActiveTab: (tab: 'studio' | 'bible' | 'blueprint' | 'reader') => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  projects,
  activeProject,
  onSelectProject,
  onOpenCreateModal,
  onOpenTemplatesModal,
  onOpenExportModal,
  onOpenEReader,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="bg-[#111113] text-stone-100 border-b border-[#3b3228]/50 sticky top-0 z-40 shadow-2xl relative">
      {/* Decorative top antique bronze stripe */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#b48c5a]/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title - Cổ Phong Thư Quán */}
          <div className="flex items-center gap-3">
            <div className="chinese-seal text-base font-serif px-2.5 py-1 shadow-md select-none" title="Ấn triện chu sa">
              <span>書閣</span>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-serif font-bold tracking-wide text-[#f3efe6] flex items-center gap-2">
                Tiểu Thuyết Gia <span className="text-[#d9a962] font-cinzel">AI</span>
                <span className="text-[11px] font-serif px-2.5 py-0.5 rounded bg-[#991b1b]/20 text-[#fca5a5] border border-[#991b1b]/50 hidden sm:inline-block">
                  Cổ Phong • Triệu Chữ
                </span>
              </h1>
              <p className="text-[11px] text-[#9c9386] font-serif italic hidden md:block">
                Tâm kiếm sáng rõ — Tự động bút kiếm vạn dặm không sai lệch Thánh Kinh
              </p>
            </div>
          </div>

          {/* Project Selector & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Active Project Dropdown */}
            {projects.length > 0 && (
              <div className="relative">
                <select
                  value={activeProject?.id || ''}
                  onChange={(e) => onSelectProject(e.target.value)}
                  className="bg-[#1a191c] text-[#e6e2d8] font-serif text-xs sm:text-sm rounded-lg px-3 py-1.5 border border-[#483d31] hover:border-[#b48c5a] focus:outline-none focus:border-[#d9a962] max-w-[170px] sm:max-w-[240px] truncate transition-colors"
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      📜 {proj.title} ({proj.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Quick Sample Button */}
            <button
              onClick={onOpenTemplatesModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-serif font-semibold rounded-lg bg-[#1c1a1e] hover:bg-[#28242a] text-[#d9a962] border border-[#785c38]/50 hover:border-[#d9a962] transition-all shadow-sm"
              title="Khám phá 5 mẫu truyện Cổ Phong Tiên Hiệp & Đỉnh Cao"
            >
              <Scroll className="w-4 h-4 text-[#d9a962]" />
              <span className="hidden sm:inline">5 Danh Tác</span>
            </button>

            {/* New Project Button */}
            <button
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-serif font-bold rounded-lg bg-gradient-to-r from-[#991b1b] to-[#7f1d1d] hover:from-[#b91c1c] hover:to-[#991b1b] text-[#fee2e2] border border-[#ef4444]/30 shadow-md transition-all"
            >
              <Feather className="w-4 h-4 text-[#fca5a5]" />
              <span>Khai Bút</span>
            </button>

            {/* Export Button */}
            {activeProject && (
              <button
                onClick={onOpenExportModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-serif font-medium rounded-lg bg-[#1a191c] hover:bg-[#242228] text-[#c9c3b8] border border-[#483d31] transition-colors"
                title="Xuất bản tác phẩm (TXT / Markdown / Ebook HTML)"
              >
                <Download className="w-4 h-4 text-[#d9a962]" />
                <span className="hidden md:inline">Xuất Sách</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation Tabs - Thư Quán & Cổ Phong */}
        {activeProject && (
          <nav className="flex items-center gap-1 sm:gap-4 border-t border-[#2e2820] -mb-px text-xs sm:text-sm overflow-x-auto py-2.5 font-serif">
            <button
              onClick={() => setActiveTab('studio')}
              className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeTab === 'studio'
                  ? 'bg-[#d9a962]/15 text-[#f5d08b] border border-[#d9a962]/40 shadow-sm'
                  : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1f1d22]/80'
              }`}
            >
              <span className="text-[#991b1b] font-bold">[壹]</span>
              <span>Tóm Tắt & Khởi Tạo</span>
            </button>

            <button
              onClick={() => setActiveTab('bible')}
              className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeTab === 'bible'
                  ? 'bg-[#d9a962]/15 text-[#f5d08b] border border-[#d9a962]/40 shadow-sm'
                  : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1f1d22]/80'
              }`}
            >
              <span className="text-[#991b1b] font-bold">[贰]</span>
              <span>Thánh Kinh Cốt Truyện</span>
            </button>

            <button
              onClick={() => setActiveTab('blueprint')}
              className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeTab === 'blueprint'
                  ? 'bg-[#d9a962]/15 text-[#f5d08b] border border-[#d9a962]/40 shadow-sm'
                  : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1f1d22]/80'
              }`}
            >
              <span className="text-[#991b1b] font-bold">[叁]</span>
              <span>Sơ Đồ Chương & Bút Kiếm</span>
              {activeProject.stats.totalChaptersCompleted > 0 && (
                <span className="px-2 py-0.5 rounded text-[11px] bg-[#991b1b]/30 text-[#fca5a5] border border-[#991b1b]/40 font-bold">
                  {activeProject.stats.totalChaptersCompleted}/{activeProject.stats.totalChaptersPlanned}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('reader')}
              className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeTab === 'reader'
                  ? 'bg-[#d9a962]/15 text-[#f5d08b] border border-[#d9a962]/40 shadow-sm'
                  : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1f1d22]/80'
              }`}
            >
              <span className="text-[#991b1b] font-bold">[肆]</span>
              <span>Thư Quán E-Reader</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};
