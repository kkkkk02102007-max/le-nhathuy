import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  Wand2,
  Layers,
  ArrowRight,
  RefreshCw,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Scroll,
  Feather,
  Flame,
} from 'lucide-react';
import { StoryProject } from '../types';
import { SAMPLE_TEMPLATES } from '../data/templates';

interface StudioOverviewTabProps {
  project: StoryProject;
  onUpdateProject: (project: StoryProject) => void;
  onGoToBible: () => void;
  onGoToBlueprint: () => void;
  onOpenCreateModal: () => void;
  onSelectTemplateId: (id: string) => void;
}

export const StudioOverviewTab: React.FC<StudioOverviewTabProps> = ({
  project,
  onUpdateProject,
  onGoToBible,
  onGoToBlueprint,
  onOpenCreateModal,
  onSelectTemplateId,
}) => {
  const [isRegeneratingBible, setIsRegeneratingBible] = useState(false);
  const [isRegeneratingBlueprint, setIsRegeneratingBlueprint] = useState(false);
  const [editedSummary, setEditedSummary] = useState(project.inputSummary);
  const [isEditingSummary, setIsEditingSummary] = useState(false);

  const handleSaveSummary = () => {
    onUpdateProject({
      ...project,
      inputSummary: editedSummary,
      updatedAt: new Date().toISOString(),
    });
    setIsEditingSummary(false);
  };

  const handleRegenerateBible = async () => {
    setIsRegeneratingBible(true);
    try {
      const res = await fetch('/api/ai/generate-bible', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: project.inputSummary,
          genre: project.genre,
          writingStyle: project.writingStyle,
          title: project.title,
        }),
      });

      if (!res.ok) throw new Error('Lỗi khi kiến tạo lại Thánh Kinh');
      const data = await res.json();
      const generatedBible = data.bible;

      onUpdateProject({
        ...project,
        bible: {
          ...project.bible,
          ...generatedBible,
        },
        updatedAt: new Date().toISOString(),
      });
      alert('Đã cập nhật Thánh Kinh Cốt Truyện và Quy tắc bất khả xâm phạm thành công!');
    } catch (err) {
      console.error(err);
      alert('Không thể kiến tạo lại Thánh Kinh vào lúc này.');
    } finally {
      setIsRegeneratingBible(false);
    }
  };

  const handleRegenerateBlueprint = async () => {
    setIsRegeneratingBlueprint(true);
    try {
      const res = await fetch('/api/ai/generate-arc-blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bible: project.bible,
          genre: project.genre,
          writingStyle: project.writingStyle,
          targetScaleLabel: project.targetScaleLabel,
          startChapterNumber: 1,
        }),
      });

      if (!res.ok) throw new Error('Lỗi khi lập sơ đồ chương');
      const data = await res.json();

      let planned = 0;
      (data.arcs || []).forEach((a: any) => {
        planned += a.chapters?.length || 0;
      });

      onUpdateProject({
        ...project,
        arcs: data.arcs || [],
        stats: {
          ...project.stats,
          totalChaptersPlanned: planned,
        },
        updatedAt: new Date().toISOString(),
      });
      alert('Đã lập lại sơ đồ Quyển & Chương mới thành công!');
    } catch (err) {
      console.error(err);
      alert('Không thể lập sơ đồ chương vào lúc này.');
    } finally {
      setIsRegeneratingBlueprint(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-10 font-serif">
      {/* PROJECT HERO & SUMMARY CARD - CỔ PHONG THƯ QUÁN */}
      <div className="bg-oriental-card rounded-2xl p-6 sm:p-10 relative overflow-hidden">
        {/* Decorative Eastern Corner Ornaments */}
        <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-[#b48c5a]/40 rounded-tl-xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-[#b48c5a]/40 rounded-tr-xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-10 h-10 border-b-2 border-l-2 border-[#b48c5a]/40 rounded-bl-xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-[#b48c5a]/40 rounded-br-xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 relative z-10">
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="chinese-seal text-xs tracking-wider">
                <span>{project.genre}</span>
              </span>
              <span className="px-3 py-1 rounded text-xs font-serif font-bold tracking-wider bg-[#242228] text-[#d9a962] border border-[#785c38]/40">
                ❖ Văn phong: {project.writingStyle}
              </span>
              <span className="px-3 py-1 rounded text-xs font-serif font-bold tracking-wider bg-[#991b1b]/15 text-[#fca5a5] border border-[#991b1b]/40">
                ✦ {project.targetScaleLabel === 'million-words' ? 'Triệu Chữ Marathon' : project.targetScaleLabel}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold font-serif text-[#f3efe6] tracking-wide leading-tight">
              {project.title}
            </h1>

            <p className="text-xs sm:text-sm text-[#9c9386] font-serif italic">
              ✦ Đoạn khởi bút nguyên thần do bạn cung cấp — AI dựa vào đây để định hình Thánh Kinh không sai lệch:
            </p>

            {isEditingSummary ? (
              <div className="space-y-3 pt-2">
                <textarea
                  rows={4}
                  value={editedSummary}
                  onChange={(e) => setEditedSummary(e.target.value)}
                  className="w-full bg-[#111113] border border-[#d9a962]/60 rounded-xl p-4 text-sm text-[#e6e2d8] focus:outline-none focus:ring-2 focus:ring-[#d9a962] leading-relaxed"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveSummary}
                    className="px-5 py-2 bg-[#991b1b] hover:bg-[#b91c1c] text-[#fee2e2] rounded-lg text-xs font-bold font-serif transition-colors"
                  >
                    Lưu Tóm Tắt
                  </button>
                  <button
                    onClick={() => setIsEditingSummary(false)}
                    className="px-5 py-2 bg-[#222026] hover:bg-[#2e2a33] text-[#c9c3b8] rounded-lg text-xs font-serif transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditingSummary(true)}
                className="p-5 bg-[#121114]/90 border border-[#3b3228] rounded-xl text-[#dfdcd4] text-sm sm:text-base leading-relaxed cursor-pointer hover:border-[#b48c5a] transition-all relative group"
                title="Bấm để chỉnh sửa tóm tắt gốc"
              >
                <div className="absolute top-2 right-3 text-[11px] text-[#785c38] group-hover:text-[#d9a962] transition-colors italic">
                  [ Nhấp để chỉnh sửa khởi bút ]
                </div>
                {project.inputSummary}
              </div>
            )}
          </div>

          {/* QUICK ACTION BUTTONS - CỔ PHONG ACTION */}
          <div className="flex flex-col gap-3.5 shrink-0 lg:w-72">
            <button
              onClick={onGoToBlueprint}
              className="w-full py-4 px-5 rounded-xl bg-gradient-to-r from-[#991b1b] via-[#8c1d18] to-[#7f1d1d] hover:from-[#b91c1c] hover:to-[#991b1b] text-[#fff6f6] font-bold text-sm shadow-xl flex items-center justify-between group transition-all border border-[#ef4444]/30"
            >
              <div className="flex items-center gap-2.5">
                <Feather className="w-5 h-5 text-[#fca5a5]" />
                <span className="tracking-wide">Khai Bút Triệu Chữ</span>
              </div>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform text-[#fca5a5]" />
            </button>

            <button
              onClick={onGoToBible}
              className="w-full py-3.5 px-4 rounded-xl bg-[#1d1b20] hover:bg-[#29262f] text-[#f3efe6] font-semibold text-xs flex items-center justify-between border border-[#483d31] hover:border-[#b48c5a] transition-all"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#d9a962]" />
                <span>Thánh Kinh & Quy Tắc</span>
              </div>
              <span className="text-[#9c9386] bg-[#121114] px-2 py-0.5 rounded border border-[#3b3228]">
                {project.bible.invariantRules?.length || 0} điều kiện
              </span>
            </button>

            <button
              onClick={handleRegenerateBible}
              disabled={isRegeneratingBible}
              className="w-full py-2.5 px-4 rounded-xl bg-[#141317] hover:bg-[#1e1c22] text-[#c9c3b8] font-medium text-xs flex items-center justify-center gap-2 border border-[#3b3228] hover:border-[#785c38] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#d9a962] ${isRegeneratingBible ? 'animate-spin' : ''}`} />
              <span>{isRegeneratingBible ? 'Đang Luyện Lại Thánh Kinh...' : 'Luyện Lại Thánh Kinh AI'}</span>
            </button>

            <button
              onClick={handleRegenerateBlueprint}
              disabled={isRegeneratingBlueprint}
              className="w-full py-2.5 px-4 rounded-xl bg-[#141317] hover:bg-[#1e1c22] text-[#c9c3b8] font-medium text-xs flex items-center justify-center gap-2 border border-[#3b3228] hover:border-[#785c38] transition-colors disabled:opacity-50"
            >
              <Scroll className="w-3.5 h-3.5 text-[#fca5a5]" />
              <span>{isRegeneratingBlueprint ? 'Đang Lập Lại Sơ Đồ...' : 'Lập Lại Sơ Đồ Quyển Chương'}</span>
            </button>
          </div>
        </div>

        {/* STATS AT A GLANCE - THƯ QUÁN KỶ LỤC */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#3b3228] text-center sm:text-left">
          <div className="bg-[#131215]/60 p-3 rounded-lg border border-[#2e2820]">
            <div className="text-xs text-[#9c9386] uppercase tracking-wider">Tổng tự đã viết</div>
            <div className="text-2xl font-bold font-serif text-[#f3efe6] mt-1">
              {project.stats.totalWordsGenerated.toLocaleString('vi-VN')} <span className="text-xs font-normal text-[#9c9386]">chữ</span>
            </div>
          </div>
          <div className="bg-[#131215]/60 p-3 rounded-lg border border-[#2e2820]">
            <div className="text-xs text-[#9c9386] uppercase tracking-wider">Hoàn thành</div>
            <div className="text-2xl font-bold font-serif text-[#d9a962] mt-1">
              {project.stats.totalChaptersCompleted} / {project.stats.totalChaptersPlanned} <span className="text-xs font-normal text-[#9c9386]">chương</span>
            </div>
          </div>
          <div className="bg-[#131215]/60 p-3 rounded-lg border border-[#2e2820]">
            <div className="text-xs text-[#9c9386] uppercase tracking-wider">Quyển / Tập</div>
            <div className="text-2xl font-bold font-serif text-[#fca5a5] mt-1">
              {(project.arcs || []).length} <span className="text-xs font-normal text-[#9c9386]">Quyển lớn</span>
            </div>
          </div>
          <div className="bg-[#131215]/60 p-3 rounded-lg border border-[#2e2820]">
            <div className="text-xs text-[#9c9386] uppercase tracking-wider">Mạch lạc Chuẩn Cốt</div>
            <div className="text-2xl font-bold font-serif text-[#34d399] mt-1">
              {project.stats.coherenceAverageScore || 98}% <span className="text-xs font-normal text-[#9c9386]">tâm kiếm</span>
            </div>
          </div>
        </div>
      </div>

      {/* 1-CLICK AUTO 100 CHAPS BANNER */}
      <div className="bg-gradient-to-r from-[#3b2d1d] via-[#4a3622] to-[#3b2d1d] border-2 border-[#d9a962]/60 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="chinese-seal text-xs px-2 py-0.5">
              <span>Siêu Tốc</span>
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-[#d9a962]">
              Tính Năng Mới: 1 Lần Nhấp Tự Động Toàn Bộ
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#f3efe6]">
            Tự Động Tạo 100 Chương & Viết Liên Tục (Không Cần Thao Tác)
          </h2>
          <p className="text-xs sm:text-sm text-[#dfdcd4] italic max-w-2xl">
            ✦ Chỉ với 1 lần nhấn duy nhất: Hệ thống tự động khởi tạo 10 Quyển (100 chương) chuẩn phong cách Tiên Hiệp/Cổ Phong Trung Hoa, sau đó lập tức tự động chấp bút từng chương theo đúng Thánh Kinh Cốt Truyện.
          </p>
        </div>
        <button
          onClick={() => {
            sessionStorage.setItem('AUTO_RUN_100_CHAPS', 'true');
            onGoToBlueprint();
          }}
          className="px-8 py-4 bg-gradient-to-r from-[#991b1b] via-[#b91c1c] to-[#991b1b] hover:brightness-110 text-[#fff6f6] border border-[#fca5a5]/40 rounded-xl font-bold text-sm sm:text-base shadow-xl transition-all flex items-center gap-2.5 shrink-0 whitespace-nowrap"
        >
          <Sparkles className="w-5 h-5 text-[#fca5a5] animate-spin" />
          <span>TẠO 100 CHƯƠNG & AUTO VIẾT NGAY</span>
        </button>
      </div>

      {/* SAMPLE TEMPLATES GALLERY - 5 DANH TÁC CỔ PHONG */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#f3efe6] flex items-center gap-2.5 font-serif">
              <Scroll className="w-6 h-6 text-[#d9a962]" />
              <span>Khám Phá 5 Mẫu Kỳ Thư Đỉnh Cao</span>
            </h2>
            <p className="text-xs text-[#9c9386] italic">
              ✦ Chọn một danh tác có sẵn để chiêm nghiệm sức mạnh tự động bút kiếm vạn chữ không lạc đề
            </p>
          </div>

          <button
            onClick={onOpenCreateModal}
            className="text-xs font-bold text-[#d9a962] hover:text-[#f5d08b] underline transition-colors"
          >
            + Khai bút ý tưởng kiệt tác của riêng bạn
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className="bg-oriental-card bg-oriental-card-hover rounded-xl p-6 flex flex-col justify-between transition-all group relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="chinese-seal text-[11px] px-2 py-0.5">
                    <span>{tmpl.badge}</span>
                  </span>
                  <span className="text-[11px] text-[#785c38] font-serif">Kiệt tác triệu chữ</span>
                </div>

                <h3 className="text-lg font-bold font-serif text-[#f3efe6] mb-2.5 group-hover:text-[#d9a962] transition-colors leading-snug">
                  {tmpl.title}
                </h3>

                <p className="text-xs text-[#c9c3b8] leading-relaxed line-clamp-3 mb-6 font-serif">
                  {tmpl.summary}
                </p>
              </div>

              <button
                onClick={() => onSelectTemplateId(tmpl.id)}
                className="w-full py-2.5 px-3.5 rounded-lg bg-[#18161a] hover:bg-[#25222b] text-[#d9a962] font-bold text-xs flex items-center justify-center gap-2 border border-[#483d31]/70 group-hover:border-[#d9a962] transition-all shadow-sm"
              >
                <span>Tu Luyện Mẫu Này</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
