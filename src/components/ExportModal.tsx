import React from 'react';
import { X, Download, FileText, BookOpen, Code, Share2 } from 'lucide-react';
import { StoryProject } from '../types';
import { exportStoryProject } from '../utils/storage';

interface ExportModalProps {
  isOpen: boolean;
  project: StoryProject | null;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, project, onClose }) => {
  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 relative text-stone-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Xuất Bản Tác Phẩm</h2>
            <p className="text-xs text-stone-400">
              {project.title} • {project.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => {
              exportStoryProject(project, 'html');
              onClose();
            }}
            className="w-full p-4 rounded-xl bg-stone-950/80 hover:bg-stone-950 border border-stone-800 hover:border-amber-500/40 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white group-hover:text-amber-400">
                  Ebook HTML / EPUB (Trình Đọc Sách)
                </div>
                <div className="text-xs text-stone-400">
                  Định dạng sách điện tử sang trọng, bố cục đẹp mắt có thể đọc offline
                </div>
              </div>
            </div>
            <Download className="w-5 h-5 text-stone-500 group-hover:text-amber-400" />
          </button>

          <button
            onClick={() => {
              exportStoryProject(project, 'txt');
              onClose();
            }}
            className="w-full p-4 rounded-xl bg-stone-950/80 hover:bg-stone-950 border border-stone-800 hover:border-amber-500/40 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-stone-800 text-stone-300 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white group-hover:text-amber-400">
                  Văn Bản TXT Thuần Tụy
                </div>
                <div className="text-xs text-stone-400">
                  Tải toàn bộ tóm tắt và các chương đã viết dưới dạng file .txt
                </div>
              </div>
            </div>
            <Download className="w-5 h-5 text-stone-500 group-hover:text-amber-400" />
          </button>

          <button
            onClick={() => {
              exportStoryProject(project, 'md');
              onClose();
            }}
            className="w-full p-4 rounded-xl bg-stone-950/80 hover:bg-stone-950 border border-stone-800 hover:border-amber-500/40 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
                <Code className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white group-hover:text-blue-400">
                  Tài Liệu Markdown (.md)
                </div>
                <div className="text-xs text-stone-400">
                  Tối ưu cho việc chỉnh sửa trên Obsidian, Notion hoặc xuất bản web
                </div>
              </div>
            </div>
            <Download className="w-5 h-5 text-stone-500 group-hover:text-blue-400" />
          </button>

          <button
            onClick={() => {
              exportStoryProject(project, 'json');
              onClose();
            }}
            className="w-full p-4 rounded-xl bg-stone-950/80 hover:bg-stone-950 border border-stone-800 hover:border-amber-500/40 flex items-center justify-between transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-600/20 text-green-400 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white group-hover:text-green-400">
                  Sao Lưu Toàn Bộ Dự Án (.json)
                </div>
                <div className="text-xs text-stone-400">
                  Lưu trữ cả hồ sơ nhân vật, quy tắc bất khả xâm phạm và điểm số mạch lạc
                </div>
              </div>
            </div>
            <Download className="w-5 h-5 text-stone-500 group-hover:text-green-400" />
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-700 rounded-lg text-xs font-semibold text-stone-300"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
