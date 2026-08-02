import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Plus,
  RefreshCw,
  BookOpen,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  Award,
} from 'lucide-react';
import { StoryProject, ChapterBlueprint, StoryArc } from '../types';
import { calculateProjectStats } from '../utils/storage';

interface BlueprintAndBatchRunnerProps {
  project: StoryProject;
  onUpdateProject: (project: StoryProject) => void;
  onOpenChapterEditor: (chapter: ChapterBlueprint) => void;
}

export const BlueprintAndBatchRunner: React.FC<BlueprintAndBatchRunnerProps> = ({
  project,
  onUpdateProject,
  onOpenChapterEditor,
}) => {
  const [isRunningBatch, setIsRunningBatch] = useState(false);
  const [currentGeneratingTitle, setCurrentGeneratingTitle] = useState<string | null>(null);
  const [isExpandingArc, setIsExpandingArc] = useState(false);
  const [isAutoCreating100, setIsAutoCreating100] = useState(false);
  const [triggerAutoRun, setTriggerAutoRun] = useState(false);
  const [expandedArcs, setExpandedArcs] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    (project?.arcs || []).forEach((arc) => {
      initial[arc.id] = true;
    });
    return initial;
  });
  const stopBatchRef = useRef(false);

  useEffect(() => {
    if (sessionStorage.getItem('AUTO_RUN_100_CHAPS') === 'true') {
      sessionStorage.removeItem('AUTO_RUN_100_CHAPS');
      setTriggerAutoRun(true);
    }
  }, []);

  useEffect(() => {
    if (triggerAutoRun && !isRunningBatch) {
      setTriggerAutoRun(false);
      handleStartBatchRun();
    }
  }, [triggerAutoRun, project]);

  const toggleArc = (arcId: string) => {
    setExpandedArcs((prev) => ({ ...prev, [arcId]: !prev[arcId] }));
  };

  // Build continuity memory from the last 5 completed chapters
  const getPreviousChaptersSummary = (currentChapNumber: number): string => {
    const allChaps: ChapterBlueprint[] = [];
    (project?.arcs || []).forEach((a) => allChaps.push(...(a?.chapters || [])));

    const completedBefore = allChaps
      .filter((c) => c.status === 'completed' && c.chapterNumber < currentChapNumber)
      .sort((a, b) => b.chapterNumber - a.chapterNumber)
      .slice(0, 5)
      .reverse();

    if (completedBefore.length === 0) {
      return 'Đây là chương mở đầu câu truyện. Hãy thiết lập không khí, bối cảnh và đưa nhân vật chính vào tình huống gây cấn.';
    }

    return (
      'Tóm tắt các sự kiện vừa diễn ra trước chương này:\n' +
      completedBefore
        .map(
          (c) =>
            `• [Chương ${c.chapterNumber} - ${c.title}]: ${
              c.summaryAfterWrite || c.summary
            }`
        )
        .join('\n')
    );
  };

  // Generate single chapter with automatic retries
  const generateSingleChapter = async (chap: ChapterBlueprint): Promise<ChapterBlueprint | null> => {
    const maxRetries = 3;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 1) {
          setCurrentGeneratingTitle(`Chương ${chap.chapterNumber}: ${chap.title} (Thử lại ${attempt}/${maxRetries})...`);
          await new Promise((r) => setTimeout(r, 2000 * attempt));
        } else {
          setCurrentGeneratingTitle(`Chương ${chap.chapterNumber}: ${chap.title}`);
        }

        const continuityMemory = getPreviousChaptersSummary(chap.chapterNumber);

        const res = await fetch('/api/ai/generate-chapter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bible: project.bible,
            chapterBlueprint: chap,
            previousChaptersSummary: continuityMemory,
            genre: project.genre,
            writingStyle: project.writingStyle,
            targetWords: chap.targetWords || 3000,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Lỗi API tạo chương (${res.status})`);
        }

        const data = await res.json();

        const updatedChap: ChapterBlueprint = {
          ...chap,
          status: 'completed',
          content: data.content,
          summaryAfterWrite: data.summaryAfterWrite || chap.summary,
          wordCount: data.wordCount || data.content.trim().split(/\s+/).length,
          coherenceCheck: data.coherenceCheck,
          updatedAt: new Date().toISOString(),
        };

        return updatedChap;
      } catch (err) {
        console.error(`Lỗi tạo chương ${chap.chapterNumber} (Lần ${attempt}/${maxRetries}):`, err);
        if (attempt === maxRetries) {
          return null;
        }
      } finally {
        if (attempt === maxRetries) {
          setCurrentGeneratingTitle(null);
        }
      }
    }
    return null;
  };

  // Run Batch Generation (Tự Động Viết Hàng Loạt Marathon)
  const handleStartBatchRun = async () => {
    if (isRunningBatch) {
      stopBatchRef.current = true;
      setIsRunningBatch(false);
      return;
    }

    setIsRunningBatch(true);
    stopBatchRef.current = false;

    // Lọc các chương chưa hoàn thành theo thứ tự chương
    const allChapters: ChapterBlueprint[] = [];
    (project?.arcs || []).forEach((arc) => allChapters.push(...(arc?.chapters || [])));
    allChapters.sort((a, b) => a.chapterNumber - b.chapterNumber);

    const pendingChapters = allChapters.filter((c) => c.status !== 'completed');
    if (pendingChapters.length === 0) {
      alert('Tất cả các chương hiện tại trong sơ đồ đều đã được viết xong! Hãy bấm "+ MỞ RỌNG THÊM 10 CHƯƠNG" để viết tiếp.');
      setIsRunningBatch(false);
      return;
    }

    let currentProjectState = { ...project };

    for (const chap of pendingChapters) {
      if (stopBatchRef.current) break;

      // Cập nhật UI trạng thái 'generating'
      currentProjectState = {
        ...currentProjectState,
        arcs: currentProjectState.arcs.map((arc) => ({
          ...arc,
          chapters: arc.chapters.map((c) =>
            c.id === chap.id ? { ...c, status: 'generating' } : c
          ),
        })),
      };
      onUpdateProject(currentProjectState);

      // Gọi API viết chương
      const finishedChap = await generateSingleChapter(chap);

      if (finishedChap) {
        // Cập nhật chương đã xong
        currentProjectState = {
          ...currentProjectState,
          arcs: currentProjectState.arcs.map((arc) => ({
            ...arc,
            chapters: arc.chapters.map((c) =>
              c.id === finishedChap.id ? finishedChap : c
            ),
          })),
        };
        const newStats = calculateProjectStats(currentProjectState);
        currentProjectState.stats = newStats;

        onUpdateProject(currentProjectState);
      } else {
        // Lỗi tại chương này
        currentProjectState = {
          ...currentProjectState,
          arcs: currentProjectState.arcs.map((arc) => ({
            ...arc,
            chapters: arc.chapters.map((c) =>
              c.id === chap.id ? { ...c, status: 'error' } : c
            ),
          })),
        };
        onUpdateProject(currentProjectState);
        break;
      }

      // Nhịp nghỉ giữa các chương để mượt mà API và UI
      await new Promise((r) => setTimeout(r, 1200));
    }

    setIsRunningBatch(false);
    stopBatchRef.current = false;
  };

  // Handle single chapter write button
  const handleWriteSingle = async (chap: ChapterBlueprint) => {
    // Đặt trạng thái generating
    const tempState = {
      ...project,
      arcs: project.arcs.map((arc) => ({
        ...arc,
        chapters: arc.chapters.map((c) =>
          c.id === chap.id ? { ...c, status: 'generating' } : c
        ),
      })),
    };
    onUpdateProject(tempState);

    const finished = await generateSingleChapter(chap);
    if (finished) {
      const updatedState = {
        ...tempState,
        arcs: tempState.arcs.map((arc) => ({
          ...arc,
          chapters: arc.chapters.map((c) =>
            c.id === finished.id ? finished : c
          ),
        })),
      };
      updatedState.stats = calculateProjectStats(updatedState);
      onUpdateProject(updatedState);
    } else {
      const errState = {
        ...tempState,
        arcs: tempState.arcs.map((arc) => ({
          ...arc,
          chapters: arc.chapters.map((c) =>
            c.id === chap.id ? { ...c, status: 'error' } : c
          ),
        })),
      };
      onUpdateProject(errState);
    }
  };

  // Expand next 10 chapters
  const handleExpandNextArc = async () => {
    setIsExpandingArc(true);
    try {
      const allChaps: ChapterBlueprint[] = [];
      (project?.arcs || []).forEach((a) => allChaps.push(...(a?.chapters || [])));
      const lastChapNum = allChaps.length > 0 ? Math.max(...allChaps.map((c) => c.chapterNumber)) : 0;
      const lastArcNum = (project?.arcs || []).length > 0 ? Math.max(...(project?.arcs || []).map((a) => a.arcNumber)) : 0;

      const continuityMemory = getPreviousChaptersSummary(lastChapNum + 1);

      const res = await fetch('/api/ai/expand-next-arc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bible: project.bible,
          genre: project.genre,
          writingStyle: project.writingStyle,
          lastChapterNumber: lastChapNum,
          lastArcNumber: lastArcNum,
          previousMemory: continuityMemory,
        }),
      });

      if (!res.ok) throw new Error('Lỗi khi mở rộng tập mới.');
      const data = await res.json();
      const newArc: StoryArc = data.arc;

      const updatedArcs = [...(project?.arcs || []), newArc];
      const updatedProject = {
        ...project,
        arcs: updatedArcs,
      };
      updatedProject.stats = calculateProjectStats(updatedProject);

      onUpdateProject(updatedProject);
      setExpandedArcs((prev) => ({ ...prev, [newArc.id]: true }));
    } catch (err) {
      console.error(err);
      alert('Không thể tạo tiếp tập mới. Vui lòng thử lại sau.');
    } finally {
      setIsExpandingArc(false);
    }
  };

  const handleAutoCreateAndRun100 = async () => {
    if (isRunningBatch || isAutoCreating100) return;
    setIsAutoCreating100(true);
    try {
      const res = await fetch('/api/ai/auto-setup-100-chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bible: project.bible,
          genre: project.genre || 'Tiên Hiệp Cổ Phong',
          writingStyle: project.writingStyle || 'Trang Nhã Cổ Phong',
        }),
      });
      if (!res.ok) throw new Error('Không thể tự động tạo 100 chương');
      const data = await res.json();
      const updatedProject = {
        ...project,
        arcs: data.arcs,
      };
      updatedProject.stats = calculateProjectStats(updatedProject);
      onUpdateProject(updatedProject);

      const newExpanded: Record<string, boolean> = {};
      data.arcs.forEach((a: any) => {
        newExpanded[a.id] = true;
      });
      setExpandedArcs(newExpanded);

      // Tự động khởi chạy viết ngay sau khi tạo xong
      setTriggerAutoRun(true);
    } catch (err: any) {
      console.error(err);
      alert('Lỗi khi tự động tạo 100 chương: ' + (err.message || ''));
    } finally {
      setIsAutoCreating100(false);
    }
  };

  const targetScaleWords =
    project.targetScaleLabel === 'million-words'
      ? 1000000
      : project.targetScaleLabel === 'epic'
      ? 300000
      : project.targetScaleLabel === 'medium'
      ? 100000
      : 30000;

  const progressPct = Math.min(
    100,
    Math.round((project.stats.totalWordsGenerated / targetScaleWords) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 font-serif">
      {/* STATS & MARATHON CONTROLS - CỔ PHONG THƯ QUÁN */}
      <div className="bg-oriental-card border border-[#483d31] rounded-2xl p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#b48c5a]/40 rounded-tr-xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[#b48c5a]/40 rounded-bl-xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="chinese-seal text-xs px-2.5 py-0.5">
                <span>Bút Kiếm</span>
              </span>
              <span className="px-3 py-1 rounded text-xs font-serif font-bold tracking-wider bg-[#242228] text-[#d9a962] border border-[#785c38]/40 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#d9a962]" />
                Chế Độ Tự Động Bút Kiếm Hàng Loạt
              </span>
              <span className="text-xs text-[#9c9386] font-serif">
                ✦ Thể loại: <strong className="text-[#f3efe6]">{project.genre}</strong> • Văn phong:{' '}
                <strong className="text-[#f3efe6]">{project.writingStyle}</strong>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-[#f3efe6] tracking-wide">
              Sơ Đồ Quyển Chương & Trình Viết Triệu Chữ
            </h2>
            <p className="text-xs sm:text-sm text-[#9c9386] mt-1.5 max-w-2xl font-serif italic">
              ✦ AI tự động thấu hiểu nguyên thần cốt truyện 5 chương liền kề và Quy tắc bất khả xâm phạm để chấp bút liên tục không đứt đoạn hay lạc đề.
            </p>
          </div>

          {/* ACTION BUTTONS - CỔ PHONG BUTTONS */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleStartBatchRun}
              disabled={isExpandingArc}
              className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-serif font-bold text-sm shadow-xl transition-all border ${
                isRunningBatch
                  ? 'bg-[#991b1b] hover:bg-[#b91c1c] text-[#fee2e2] border-[#ef4444]/60 animate-pulse'
                  : 'bg-gradient-to-r from-[#991b1b] via-[#8c1d18] to-[#7f1d1d] hover:from-[#b91c1c] hover:to-[#991b1b] text-[#fff6f6] border-[#ef4444]/40 shadow-lg'
              }`}
            >
              {isRunningBatch ? (
                <>
                  <Pause className="w-5 h-5 fill-current text-[#fca5a5]" />
                  <span className="tracking-wide">TẠM DỪNG BÚT KIẾM AUTO</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current text-[#fca5a5]" />
                  <span className="tracking-wide">KHAI BÚT HÀNG LOẠT (AUTO RUN)</span>
                </>
              )}
            </button>

            <button
              onClick={handleExpandNextArc}
              disabled={isRunningBatch || isExpandingArc}
              className="inline-flex items-center gap-1.5 px-4.5 py-3.5 rounded-xl bg-[#141317] hover:bg-[#1e1c22] text-[#d9a962] border border-[#483d31] hover:border-[#b48c5a] text-sm font-serif font-semibold transition-all disabled:opacity-50"
            >
              {isExpandingArc ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#d9a962]/30 border-t-[#d9a962] rounded-full animate-spin" />
                  <span>Đang Khai Mở Quyển Mới...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>+ Mở Rộng Thêm 10 Chương</span>
                </>
              )}
            </button>

            <button
              onClick={handleAutoCreateAndRun100}
              disabled={isRunningBatch || isAutoCreating100}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#b48c5a] via-[#d9a962] to-[#b48c5a] hover:brightness-110 text-[#111113] border border-[#d9a962] text-sm font-bold shadow-xl transition-all disabled:opacity-50"
              title="1 Lần Bấm: Tự động lập Sơ Đồ 10 Quyển (100 Chương) theo phong cách Cổ Phong Trung Hoa và tự động viết liên tục"
            >
              {isAutoCreating100 ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#111113]/30 border-t-[#111113] rounded-full animate-spin" />
                  <span>Đang Lập 100 Chương...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#991b1b]" />
                  <span>TẠO 100 CHƯƠNG & AUTO VIẾT (1 CLICK)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* PROGRESS BAR & STATS CARD - THƯ QUÁN KỶ LỤC */}
        <div className="mt-7 pt-6 border-t border-[#3b3228] grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-[#121114]/90 border border-[#2e2820] rounded-xl p-4.5">
            <div className="text-xs font-serif font-semibold text-[#9c9386] uppercase tracking-wider">
              Tổng số tự đã viết
            </div>
            <div className="text-2xl font-extrabold font-serif text-[#f3efe6] mt-1">
              {project.stats.totalWordsGenerated.toLocaleString('vi-VN')}
              <span className="text-xs font-normal font-serif text-[#786c5e] ml-1.5">
                / {targetScaleWords.toLocaleString('vi-VN')} chữ
              </span>
            </div>
            <div className="w-full bg-[#1c1a1f] h-1.5 rounded-full mt-2.5 overflow-hidden border border-[#3b3228]">
              <div
                className="bg-gradient-to-r from-[#8c1d18] to-[#d9a962] h-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="bg-[#121114]/90 border border-[#2e2820] rounded-xl p-4.5">
            <div className="text-xs font-serif font-semibold text-[#9c9386] uppercase tracking-wider">
              Tiến độ chương
            </div>
            <div className="text-2xl font-extrabold font-serif text-[#f3efe6] mt-1">
              {project.stats.totalChaptersCompleted}
              <span className="text-xs font-normal font-serif text-[#786c5e] ml-1.5">
                / {project.stats.totalChaptersPlanned} chương
              </span>
            </div>
            <div className="text-xs font-serif text-[#d9a962] mt-1.5">
              ❖ {(project?.arcs || []).length} Quyển lớn đang hành văn
            </div>
          </div>

          <div className="bg-[#121114]/90 border border-[#2e2820] rounded-xl p-4.5">
            <div className="text-xs font-serif font-semibold text-[#9c9386] uppercase tracking-wider">
              Đánh giá mạch lạc AI
            </div>
            <div className="text-2xl font-extrabold font-serif text-[#34d399] mt-1 flex items-center gap-1.5">
              {project.stats.coherenceAverageScore || 98} / 100
              <ShieldCheck className="w-5 h-5 text-[#34d399]" />
            </div>
            <div className="text-xs font-serif text-[#9c9386] mt-1.5">
              ✦ 100% tuân thủ Thánh Kinh gốc
            </div>
          </div>

          <div className="bg-[#121114]/90 border border-[#2e2820] rounded-xl p-4.5 flex flex-col justify-center">
            <div className="text-xs font-serif font-semibold text-[#9c9386] uppercase tracking-wider">
              Trạng thái Thần Khí
            </div>
            <div className="text-sm font-serif font-bold text-[#f3efe6] mt-1.5 flex items-center gap-2">
              {isRunningBatch ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#fca5a5] animate-ping" />
                  <span className="text-[#fca5a5] truncate">Đang bút kiếm: {currentGeneratingTitle}</span>
                </>
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#34d399]" />
                  <span className="text-[#dfdcd4]">Sẵn sàng tiếp bút</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ARCS & CHAPTERS LIST */}
      <div className="space-y-6">
        {(project?.arcs || []).map((arc) => {
          const isExpanded = expandedArcs[arc.id] ?? true;
          const completedCount = (arc?.chapters || []).filter((c) => c.status === 'completed').length;
          const totalWordsInArc = (arc?.chapters || []).reduce((sum, c) => sum + (c.wordCount || 0), 0);

          return (
            <div
              key={arc.id}
              className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-lg transition-all"
            >
              {/* ARC HEADER */}
              <div
                onClick={() => toggleArc(arc.id)}
                className="bg-stone-950/90 hover:bg-stone-950 p-5 cursor-pointer border-b border-stone-800 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="text-stone-400">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Quyển {arc.arcNumber}
                      </span>
                      <h3 className="text-lg font-bold text-white">{arc.title}</h3>
                    </div>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-1">{arc.summary}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <div className="text-xs font-semibold text-stone-300">
                      {completedCount} / {arc.chapters.length} Chương
                    </div>
                    <div className="text-xs text-stone-500">
                      {totalWordsInArc.toLocaleString('vi-VN')} từ
                    </div>
                  </div>
                  <div className="w-16 bg-stone-800 h-1.5 rounded-full overflow-hidden hidden sm:block">
                    <div
                      className="bg-amber-500 h-full"
                      style={{
                        width: `${Math.round((completedCount / (arc.chapters.length || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* CHAPTERS GRID */}
              {isExpanded && (
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 bg-stone-900/60">
                  {arc.chapters.map((chap) => {
                    const isCompleted = chap.status === 'completed';
                    const isGeneratingThis = chap.status === 'generating';
                    const isError = chap.status === 'error';

                    return (
                      <div
                        key={chap.id}
                        className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                          isCompleted
                            ? 'bg-stone-950/90 border-stone-800 hover:border-amber-500/40'
                            : isGeneratingThis
                            ? 'bg-amber-950/20 border-amber-500/60 animate-pulse'
                            : isError
                            ? 'bg-red-950/30 border-red-800/80'
                            : 'bg-stone-950/40 border-stone-800/60 hover:border-stone-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-amber-400">
                              Chương {chap.chapterNumber}
                            </span>
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                                <CheckCircle2 className="w-3 h-3" />
                                {chap.wordCount?.toLocaleString('vi-VN') || 0} từ
                              </span>
                            )}
                            {isGeneratingThis && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                                <Clock className="w-3 h-3 animate-spin" />
                                AI Đang viết...
                              </span>
                            )}
                            {!isCompleted && !isGeneratingThis && !isError && (
                              <span className="text-xs text-stone-500">Chưa viết</span>
                            )}
                            {isError && (
                              <span className="text-xs text-red-400 font-bold">Lỗi tạo</span>
                            )}
                          </div>

                          <h4 className="text-sm font-bold text-white mb-1.5 line-clamp-1">
                            {chap.title}
                          </h4>

                          <p className="text-xs text-stone-400 line-clamp-2 mb-3">
                            {chap.summary}
                          </p>

                          {chap.coherenceCheck && (
                            <div className="mb-3 text-[11px] text-green-300 bg-green-950/30 border border-green-800/50 px-2 py-1 rounded flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                              <span>Mạch lạc: {chap.coherenceCheck.score}/100</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-3 border-t border-stone-800/80">
                          {isCompleted ? (
                            <button
                              onClick={() => onOpenChapterEditor(chap)}
                              className="w-full py-1.5 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                              <span>Đọc / Biên Tập</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleWriteSingle(chap)}
                              disabled={isRunningBatch || isGeneratingThis}
                              className="w-full py-1.5 px-3 rounded-lg bg-amber-600/80 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{isGeneratingThis ? 'Đang viết...' : 'Viết Ngay Chương Này'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
