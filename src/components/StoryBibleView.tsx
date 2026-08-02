import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  User,
  Globe,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Save,
  Check,
} from 'lucide-react';
import { StoryProject, CharacterProfile } from '../types';

interface StoryBibleViewProps {
  project: StoryProject;
  onUpdateProject: (project: StoryProject) => void;
}

export const StoryBibleView: React.FC<StoryBibleViewProps> = ({
  project,
  onUpdateProject,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'synopsis' | 'invariant' | 'world' | 'characters'>('synopsis');
  const [newRule, setNewRule] = useState('');
  const [newWorldRule, setNewWorldRule] = useState('');
  const [isEditingSynopsis, setIsEditingSynopsis] = useState(false);
  const [synopsisText, setSynopsisText] = useState(project.bible.synopsis);

  const handleSaveSynopsis = () => {
    onUpdateProject({
      ...project,
      bible: {
        ...project.bible,
        synopsis: synopsisText,
      },
      updatedAt: new Date().toISOString(),
    });
    setIsEditingSynopsis(false);
  };

  const handleAddInvariantRule = () => {
    if (!newRule.trim()) return;
    const updated = {
      ...project,
      bible: {
        ...project.bible,
        invariantRules: [...(project.bible.invariantRules || []), newRule.trim()],
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
    setNewRule('');
  };

  const handleDeleteInvariantRule = (index: number) => {
    const updated = {
      ...project,
      bible: {
        ...project.bible,
        invariantRules: project.bible.invariantRules.filter((_, idx) => idx !== index),
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
  };

  const handleAddWorldRule = () => {
    if (!newWorldRule.trim()) return;
    const updated = {
      ...project,
      bible: {
        ...project.bible,
        worldRules: [...(project.bible.worldRules || []), newWorldRule.trim()],
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
    setNewWorldRule('');
  };

  const handleDeleteWorldRule = (index: number) => {
    const updated = {
      ...project,
      bible: {
        ...project.bible,
        worldRules: project.bible.worldRules.filter((_, idx) => idx !== index),
      },
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 font-serif">
      {/* Banner & Intro - THÁNH KINH THƯ QUÁN */}
      <div className="bg-oriental-card border border-[#483d31] rounded-2xl p-6 sm:p-8 mb-8 shadow-2xl relative overflow-hidden">
        {/* Eastern decorative corner */}
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[#b48c5a]/40 rounded-tr-xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[#b48c5a]/40 rounded-bl-xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="chinese-seal text-xs px-2.5 py-0.5">
                <span>聖經</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-serif font-bold bg-[#242228] text-[#d9a962] border border-[#785c38]/40">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d9a962]" />
                Thánh Kinh Cốt Truyện • Thần Khí Giữ Cốt
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif text-[#f3efe6] tracking-wide">
              {project.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#9c9386] mt-1.5 font-serif italic">
              ✦ "Thần Khí Trung Tâm" — Bảo đảm bút kiếm tác giả AI ngàn dặm không sai lệch quy tắc nguyên thần hay lạc khỏi đại cục.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-lg bg-[#141317] border border-[#3b3228] text-xs text-[#c9c3b8]">
              <span className="text-[#9c9386]">Quy tắc bất khả xâm phạm:</span>{' '}
              <strong className="text-[#d9a962] font-bold">{project.bible.invariantRules?.length || 0}</strong> <span className="text-[11px] text-[#9c9386]">điều</span>
            </div>
            <div className="px-3.5 py-2 rounded-lg bg-[#141317] border border-[#3b3228] text-xs text-[#c9c3b8]">
              <span className="text-[#9c9386]">Nhân vật cốt lõi:</span>{' '}
              <strong className="text-[#fca5a5] font-bold">{project.bible.characters?.length || 0}</strong> <span className="text-[11px] text-[#9c9386]">nhân vật</span>
            </div>
          </div>
        </div>

        {/* Sub Navigation - CỔ PHONG TABS */}
        <div className="flex items-center gap-2 mt-7 border-b border-[#3b3228] pb-3 overflow-x-auto font-serif">
          <button
            onClick={() => setActiveSubTab('synopsis')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              activeSubTab === 'synopsis'
                ? 'bg-[#991b1b] text-[#fee2e2] border border-[#ef4444]/40 shadow-md'
                : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1a191d]'
            }`}
          >
            ✦ [壹] Tóm Tắt Đại Cục
          </button>

          <button
            onClick={() => setActiveSubTab('invariant')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'invariant'
                ? 'bg-[#991b1b] text-[#fee2e2] border border-[#ef4444]/40 shadow-md'
                : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1a191d]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-[#fca5a5]" />
            <span>[贰] Quy Tắc Bất Khả Xâm Phạm</span>
          </button>

          <button
            onClick={() => setActiveSubTab('world')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'world'
                ? 'bg-[#991b1b] text-[#fee2e2] border border-[#ef4444]/40 shadow-md'
                : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1a191d]'
            }`}
          >
            <Globe className="w-4 h-4 text-[#d9a962]" />
            <span>[叁] Quy Luật Thế Giới & Tu Luyện</span>
          </button>

          <button
            onClick={() => setActiveSubTab('characters')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSubTab === 'characters'
                ? 'bg-[#991b1b] text-[#fee2e2] border border-[#ef4444]/40 shadow-md'
                : 'text-[#9c9386] hover:text-[#e6e2d8] hover:bg-[#1a191d]'
            }`}
          >
            <User className="w-4 h-4 text-[#34d399]" />
            <span>[肆] Hồ Sơ Nhân Vật ({project.bible.characters?.length || 0})</span>
          </button>
        </div>
      </div>

      {/* SYNOPSIS TAB */}
      {activeSubTab === 'synopsis' && (
        <div className="bg-oriental-card border border-[#3b3228] rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#2e2820]">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-[#f3efe6] flex items-center gap-2.5">
              <span className="chinese-seal text-xs px-2 py-0.5">
                <span>Cốt</span>
              </span>
              <span>Tóm Tắt Cốt Truyện Đại Cục & Kỳ Thư</span>
            </h3>
            {!isEditingSynopsis ? (
              <button
                onClick={() => {
                  setSynopsisText(project.bible.synopsis);
                  setIsEditingSynopsis(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-serif font-medium rounded-lg bg-[#141317] hover:bg-[#201d24] text-[#d9a962] border border-[#785c38]/50 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Tu Chỉnh
              </button>
            ) : (
              <button
                onClick={handleSaveSynopsis}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-serif font-bold rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] text-[#fee2e2] transition-colors shadow-md"
              >
                <Save className="w-3.5 h-3.5" />
                Lưu Thay Đổi
              </button>
            )}
          </div>

          {isEditingSynopsis ? (
            <textarea
              rows={12}
              value={synopsisText}
              onChange={(e) => setSynopsisText(e.target.value)}
              className="w-full bg-[#111113] border border-[#d9a962]/60 rounded-xl p-5 text-sm font-serif text-[#e6e2d8] focus:outline-none focus:ring-2 focus:ring-[#d9a962] leading-relaxed"
            />
          ) : (
            <div className="prose prose-invert max-w-none font-serif text-[#dfdcd4] text-sm sm:text-base leading-loose whitespace-pre-wrap bg-[#111113]/80 p-6 rounded-xl border border-[#3b3228] shadow-inner">
              {project.bible.synopsis}
            </div>
          )}

          {project.bible.mainTheme && (
            <div className="mt-6 p-5 bg-[#181313] border border-[#991b1b]/40 rounded-xl">
              <div className="text-xs font-serif font-bold uppercase tracking-wider text-[#fca5a5] mb-1.5 flex items-center gap-1.5">
                <span>❖ Chủ đề & Thông điệp tư tưởng cốt lõi:</span>
              </div>
              <div className="text-sm font-serif text-[#e6e2d8] italic leading-relaxed">{project.bible.mainTheme}</div>
            </div>
          )}
        </div>
      )}

      {/* INVARIANT RULES TAB - QUY TẮC BẤT KHẢ XÂM PHẠM */}
      {activeSubTab === 'invariant' && (
        <div className="bg-oriental-card border border-[#3b3228] rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-5 pb-3 border-b border-[#2e2820]">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-[#f3efe6] flex items-center gap-2.5">
              <span className="chinese-seal text-xs px-2 py-0.5">
                <span>Quy Kỷ</span>
              </span>
              <span>Quy Tắc Bất Khả Xâm Phạm (Chống Lạc Đề & Vi Phạm Logic)</span>
            </h3>
            <p className="text-xs text-[#9c9386] mt-1.5 italic font-serif">
              ✦ Những quy tắc thép được ghim trực tiếp vào nguyên thần AI khi viết từng chương, bảo đảm cả triệu chữ tuyệt đối không vi phạm Thánh Kinh.
            </p>
          </div>

          {/* Add rule input */}
          <div className="flex gap-2.5 mb-7">
            <input
              type="text"
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddInvariantRule()}
              placeholder="Thêm quy tắc sắt đá (ví dụ: Nhân vật chính tuyệt đối không tha thứ cho kẻ thù diệt môn)..."
              className="flex-1 bg-[#111113] border border-[#483d31] rounded-lg px-4 py-2.5 text-sm font-serif text-[#e6e2d8] placeholder-[#786c5e] focus:outline-none focus:border-[#d9a962]"
            />
            <button
              onClick={handleAddInvariantRule}
              className="px-5 py-2.5 bg-[#991b1b] hover:bg-[#b91c1c] text-[#fee2e2] rounded-lg text-sm font-serif font-bold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Quy Kỷ</span>
            </button>
          </div>

          <div className="space-y-3.5">
            {(project.bible.invariantRules || []).map((rule, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-4 rounded-xl bg-[#121114] border border-[#3b3228] hover:border-[#b48c5a] transition-all group"
              >
                <div className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#991b1b]/20 border border-[#991b1b]/50 text-[#fca5a5] flex items-center justify-center text-xs font-serif font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-serif text-[#dfdcd4] leading-relaxed">{rule}</p>
                </div>
                <button
                  onClick={() => handleDeleteInvariantRule(idx)}
                  className="text-[#786c5e] hover:text-[#f87171] p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100"
                  title="Xóa quy tắc này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WORLD RULES TAB - QUY LUẬT THẾ GIỚI */}
      {activeSubTab === 'world' && (
        <div className="bg-oriental-card border border-[#3b3228] rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-5 pb-3 border-b border-[#2e2820]">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-[#f3efe6] flex items-center gap-2.5">
              <span className="chinese-seal text-xs px-2 py-0.5">
                <span>Tu Vi</span>
              </span>
              <span>Quy Luật Thế Giới, Cảnh Giới Tu Luyện & Bối Cảnh</span>
            </h3>
            <p className="text-xs text-[#9c9386] mt-1.5 italic font-serif">
              ✦ Thiết lập địa lý, cấp bậc cảnh giới tu luyện, pháp bảo hoặc hệ thống thiên địa quy tắc.
            </p>
          </div>

          <div className="flex gap-2.5 mb-7">
            <input
              type="text"
              value={newWorldRule}
              onChange={(e) => setNewWorldRule(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddWorldRule()}
              placeholder="Thêm quy luật thế giới (ví dụ: Cảnh giới tu luyện: Luyện Khí -> Trúc Cơ -> Kim Đan -> Nguyên Anh...)"
              className="flex-1 bg-[#111113] border border-[#483d31] rounded-lg px-4 py-2.5 text-sm font-serif text-[#e6e2d8] placeholder-[#786c5e] focus:outline-none focus:border-[#d9a962]"
            />
            <button
              onClick={handleAddWorldRule}
              className="px-5 py-2.5 bg-[#785c38] hover:bg-[#927147] text-[#fff6f6] rounded-lg text-sm font-serif font-bold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Quy Luật</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(project.bible.worldRules || []).map((rule, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-4.5 rounded-xl bg-[#121114] border border-[#3b3228] hover:border-[#b48c5a] transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded bg-[#d9a962]/15 border border-[#d9a962]/30 text-[#d9a962] flex items-center justify-center text-xs font-serif font-bold shrink-0 mt-0.5">
                    ❖
                  </span>
                  <p className="text-sm font-serif text-[#dfdcd4] leading-relaxed">{rule}</p>
                </div>
                <button
                  onClick={() => handleDeleteWorldRule(idx)}
                  className="text-[#786c5e] hover:text-[#f87171] p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHARACTERS TAB - HỒ SƠ NHÂN VẬT */}
      {activeSubTab === 'characters' && (
        <div className="bg-oriental-card border border-[#3b3228] rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 pb-3 border-b border-[#2e2820]">
            <h3 className="text-lg sm:text-xl font-bold font-serif text-[#f3efe6] flex items-center gap-2.5">
              <span className="chinese-seal text-xs px-2 py-0.5">
                <span>Nhân Phẩm</span>
              </span>
              <span>Hồ Sơ Nhân Vật Chi Tiết Của Tác Phẩm</span>
            </h3>
            <p className="text-xs text-[#9c9386] mt-1.5 italic font-serif">
              ✦ AI ghi nhớ tường tận ngoại hình, khí chất, đạo tâm, động cơ và chấp niệm bí mật của từng nhân vật trong suốt triệu chữ.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(project.bible.characters || []).map((char) => (
              <div
                key={char.id}
                className="bg-[#121114] border border-[#3b3228] rounded-xl p-5 hover:border-[#b48c5a] transition-all flex flex-col justify-between group relative overflow-hidden"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-[11px] font-serif font-bold px-2.5 py-0.5 rounded uppercase tracking-wider border ${
                        char.role === 'protagonist'
                          ? 'bg-[#d9a962]/15 text-[#f5d08b] border-[#d9a962]/40'
                          : char.role === 'antagonist'
                          ? 'bg-[#991b1b]/20 text-[#fca5a5] border-[#991b1b]/50'
                          : 'bg-[#242228] text-[#c9c3b8] border-[#3b3228]'
                      }`}
                    >
                      {char.role === 'protagonist'
                        ? '❖ Nhân Vật Chính'
                        : char.role === 'antagonist'
                        ? '✦ Phản Diện Chính'
                        : 'Nhân Vật Phụ'}
                    </span>
                    <span className="text-xs font-serif italic text-[#9c9386]">{char.shortTitle}</span>
                  </div>

                  <h4 className="text-xl font-bold font-serif text-[#f3efe6] mb-3 group-hover:text-[#d9a962] transition-colors">{char.name}</h4>

                  <div className="space-y-2.5 text-xs font-serif text-[#dfdcd4]">
                    <div>
                      <strong className="text-[#9c9386]">Tính cách / Đạo tâm:</strong> {char.personality}
                    </div>
                    <div>
                      <strong className="text-[#d9a962]">Chấp niệm lớn nhất:</strong> {char.motivation}
                    </div>
                    {char.secretOrFlaw && (
                      <div>
                        <strong className="text-[#f87171]">Bí mật / Tâm ma:</strong> {char.secretOrFlaw}
                      </div>
                    )}
                    {char.characterArc && (
                      <div>
                        <strong className="text-[#34d399]">Quá trình ngộ đạo:</strong> {char.characterArc}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
