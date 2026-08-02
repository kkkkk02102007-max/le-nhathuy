import React from 'react';
import { X, Sparkles, BookOpen, Wand2, ArrowRight } from 'lucide-react';
import { SAMPLE_TEMPLATES, createInitialStoryProject } from '../data/templates';
import { StoryProject } from '../types';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (project: StoryProject) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;

  const handleChoose = (templateId: string) => {
    const tmpl = SAMPLE_TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;

    const newProject = createInitialStoryProject(
      tmpl.title,
      tmpl.summary,
      tmpl.genre,
      tmpl.writingStyle,
      'million-words'
    );
    onSelectTemplate(newProject);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto text-stone-100 p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              5 Mẫu Tiểu Thuyết Đỉnh Cao
            </h2>
            <p className="text-xs text-stone-400">
              Chọn ngay 1 mẫu có sẵn để AI thiết lập Thánh Kinh Cốt Truyện và thử nghiệm tự động viết triệu chữ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAMPLE_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className="bg-stone-950/80 border border-stone-800 hover:border-amber-500/50 rounded-xl p-5 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                    {tmpl.badge}
                  </span>
                  <span className="text-xs text-stone-500">Triệu Chữ Marathon</span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">
                  {tmpl.title}
                </h3>

                <p className="text-xs text-stone-300 leading-relaxed mb-4">
                  {tmpl.summary}
                </p>
              </div>

              <button
                onClick={() => handleChoose(tmpl.id)}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <span>Sử Dụng Mẫu Này & Viết Truyện</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
