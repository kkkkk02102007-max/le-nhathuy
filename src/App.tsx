import React, { useState, useEffect } from 'react';
import { StoryProject, ChapterBlueprint } from './types';
import {
  getSavedProjects,
  saveProjects,
  getActiveProjectId,
  setActiveProjectId,
  calculateProjectStats,
} from './utils/storage';
import { SAMPLE_TEMPLATES, createInitialStoryProject } from './data/templates';
import { HeaderNav } from './components/HeaderNav';
import { StudioOverviewTab } from './components/StudioOverviewTab';
import { StoryBibleView } from './components/StoryBibleView';
import { BlueprintAndBatchRunner } from './components/BlueprintAndBatchRunner';
import { CreateStoryModal } from './components/CreateStoryModal';
import { TemplatesModal } from './components/TemplatesModal';
import { ExportModal } from './components/ExportModal';
import { ChapterEditorModal } from './components/ChapterEditorModal';
import { EReaderModal } from './components/EReaderModal';

export default function App() {
  const [projects, setProjects] = useState<StoryProject[]>([]);
  const [activeProjectIdState, setActiveProjectIdState] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'studio' | 'bible' | 'blueprint' | 'reader'>('studio');

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isEReaderOpen, setIsEReaderOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<ChapterBlueprint | null>(null);

  // Initialize from localStorage or sample project
  useEffect(() => {
    const saved = getSavedProjects();
    if (saved && saved.length > 0) {
      setProjects(saved);
      const activeId = getActiveProjectId();
      if (activeId && saved.some((p) => p.id === activeId)) {
        setActiveProjectIdState(activeId);
      } else {
        setActiveProjectIdState(saved[0].id);
        setActiveProjectId(saved[0].id);
      }
    } else {
      // Khởi tạo một mẫu truyện Tiên Hiệp mặc định có sẵn để người dùng trải nghiệm ngay
      const defaultTemplate = SAMPLE_TEMPLATES[0];
      const initialProject = createInitialStoryProject(
        defaultTemplate.title,
        defaultTemplate.summary,
        defaultTemplate.genre,
        defaultTemplate.writingStyle,
        'million-words'
      );

      // Thêm hồ sơ nhân vật mẫu cho truyện mặc định
      initialProject.bible = {
        synopsis: defaultTemplate.summary,
        worldRules: [
          'Hệ thống tu luyện Cửu Giới: Luyện Khí -> Trúc Cơ -> Kim Đan -> Nguyên Anh -> Hóa Thần -> Chân Tiên...',
          'Thương Khung kiếm là thanh thánh kiếm duy nhất thời Thái Cổ có khả năng chém rách Tiên giới.',
        ],
        invariantRules: [
          'Quy tắc bất khả xâm phạm 1: Lâm Diệp dù bị mù vẫn giữ tâm kiếm sáng rõ, tuyệt đối không quỳ gối trước bất kỳ thế lực Tiên tộc nào.',
          'Quy tắc bất khả xâm phạm 2: Cốt truyện tuân thủ lộ trình tu chân nghịch thiên, đi từ Ngự Hải Thôn tới đỉnh cao Cửu Giới.',
          'Quy tắc bất khả xâm phạm 3: Không bao giờ thay đổi bản chất của Thương Khung kiếm và lời thề Thái Cổ.',
        ],
        characters: [
          {
            id: 'c1',
            name: 'Lâm Diệp',
            role: 'protagonist',
            shortTitle: 'Kiếm Sư Mù • Tâm Kiếm Thái Cổ',
            appearance: 'Thiếu niên áo vải bạc màu, đôi mắt quấn vải trắng mỏng, sau lưng đeo tàn kiếm cổ xỉn màu.',
            personality: 'Kiên cường, bình tĩnh, thấu hiểu nhân tâm nhờ nhãn lực tâm kiếm.',
            motivation: 'Bảo vệ thôn dân Ngự Hải Thôn và tìm ra sự thật về thảm án Thái Cổ Tiên Kiếm.',
            secretOrFlaw: 'Đôi mắt mù là cái giá phải trả để chịu tải kiếm linh Thái Cổ bên trong cơ thể.',
            characterArc: 'Từ một thiếu niên chài lưới bị coi thường trở thành Kiếm Thần nghịch thiên cứu rỗi Cửu Giới.',
          },
          {
            id: 'c2',
            name: 'Hạc Huyền Chân Nhân',
            role: 'mentor',
            shortTitle: 'Chưởng Môn Kiếm Cốc',
            appearance: 'Lão đạo sĩ râu tóc bạc phơ, phong thái tiên phong đạo cốt nhưng ẩn giấu nét u sầu.',
            personality: 'Trầm mặc, nguyên tắc, nhìn thấy khí chất khác thường ở Lâm Diệp.',
            motivation: 'Tìm kiếm người kế thừa đủ bản lĩnh ngăn chặn thảm họa Tiên giới sụp đổ.',
            secretOrFlaw: 'Từng là một trong những người bị ép phong ấn Thương Khung kiếm 500 năm trước.',
            characterArc: 'Hy sinh thân mình để cản đường đại quân Chân Tiên cho Lâm Diệp đột phá.',
          },
        ],
        mainTheme: 'Ý chí con người có thể chém rách định mệnh và sự giả tạo của trời cao.',
      };

      // Thêm 2 Quyển đầu mẫu sẵn
      initialProject.arcs = [
        {
          id: 'arc-sample-1',
          arcNumber: 1,
          title: 'Quyển 1: Bão Biển Ngự Hải Thôn & Tàn Kiếm Thức Tỉnh',
          summary: 'Lâm Diệp nhặt được mảnh tàn kiếm trong bão biển và đối mặt với đám tu sĩ cướp bóc từ Vân Sách Tông.',
          chapters: [
            {
              id: 'c-101',
              chapterNumber: 1,
              arcId: 'arc-sample-1',
              title: 'Đêm Bão Biển & Thanh Tàn Kiếm Vô Danh',
              summary: 'Lâm Diệp mò mẫm ra bờ biển sau cơn bão lớn, nhặt được một thanh tàn kiếm sắt xỉn màu lạnh ngắt như băng.',
              keyConflict: 'Đương đầu với luồng sát khí hung bạo từ kiếm linh Thái Cổ bùng nổ trong tâm trí.',
              targetWords: 3000,
              status: 'pending',
              content: '',
              summaryAfterWrite: '',
              wordCount: 0,
            },
            {
              id: 'c-102',
              chapterNumber: 2,
              arcId: 'arc-sample-1',
              title: 'Tâm Kiếm Khai Nhãn, Sơ Hiện Uy Phong',
              summary: 'Đám ngoại môn đệ tử Vân Sách Tông tới thu thuế bảo kê, bức bách dân làng Ngự Hải Thôn.',
              keyConflict: 'Lâm Diệp lần đầu rút kiếm, dùng thính giác và tâm kiếm đánh bại kiếm sĩ ngoại môn.',
              targetWords: 3000,
              status: 'pending',
              content: '',
              summaryAfterWrite: '',
              wordCount: 0,
            },
            {
              id: 'c-103',
              chapterNumber: 3,
              arcId: 'arc-sample-1',
              title: 'Khách Lạ Từ Kiếm Cốc',
              summary: 'Hạc Huyền Chân Nhân đi ngang qua thôn, kinh ngạc nhận ra kiếm ý Thái Cổ trên người Lâm Diệp.',
              keyConflict: 'Thử thách tâm tính và ý chí nghịch thiên trước kiếm uy của Chưởng Môn.',
              targetWords: 3000,
              status: 'pending',
              content: '',
              summaryAfterWrite: '',
              wordCount: 0,
            },
          ],
        },
      ];
      initialProject.stats = calculateProjectStats(initialProject);

      setProjects([initialProject]);
      setActiveProjectIdState(initialProject.id);
      saveProjects([initialProject]);
      setActiveProjectId(initialProject.id);
    }
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectIdState) || projects[0] || null;

  // Handle switching projects
  const handleSelectProject = (id: string) => {
    setActiveProjectIdState(id);
    setActiveProjectId(id);
  };

  // Handle updating a project
  const handleUpdateProject = (updated: StoryProject) => {
    const updatedStats = calculateProjectStats(updated);
    const finalProject = { ...updated, stats: updatedStats };

    const newProjects = projects.map((p) => (p.id === finalProject.id ? finalProject : p));
    setProjects(newProjects);
    saveProjects(newProjects);
  };

  // Handle adding a newly created project
  const handleProjectCreated = (newProject: StoryProject) => {
    const newProjects = [newProject, ...projects];
    setProjects(newProjects);
    saveProjects(newProjects);
    setActiveProjectIdState(newProject.id);
    setActiveProjectId(newProject.id);
    setActiveTab('blueprint'); // Chuyển thẳng sang tab Sơ đồ để viết ngay
  };

  // Handle saving an edited chapter
  const handleSaveChapter = (updatedChap: ChapterBlueprint) => {
    if (!activeProject) return;
    const updatedArcs = activeProject.arcs.map((arc) => ({
      ...arc,
      chapters: arc.chapters.map((c) => (c.id === updatedChap.id ? updatedChap : c)),
    }));

    handleUpdateProject({
      ...activeProject,
      arcs: updatedArcs,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans">
      <HeaderNav
        projects={projects}
        activeProject={activeProject}
        onSelectProject={handleSelectProject}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onOpenTemplatesModal={() => setIsTemplatesModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenEReader={() => setIsEReaderOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="flex-1 pb-16">
        {activeProject && activeTab === 'studio' && (
          <StudioOverviewTab
            project={activeProject}
            onUpdateProject={handleUpdateProject}
            onGoToBible={() => setActiveTab('bible')}
            onGoToBlueprint={() => setActiveTab('blueprint')}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onSelectTemplateId={(id) => {
              const tmpl = SAMPLE_TEMPLATES.find((t) => t.id === id);
              if (tmpl) {
                const p = createInitialStoryProject(
                  tmpl.title,
                  tmpl.summary,
                  tmpl.genre,
                  tmpl.writingStyle,
                  'million-words'
                );
                handleProjectCreated(p);
              }
            }}
          />
        )}

        {activeProject && activeTab === 'bible' && (
          <StoryBibleView project={activeProject} onUpdateProject={handleUpdateProject} />
        )}

        {activeProject && activeTab === 'blueprint' && (
          <BlueprintAndBatchRunner
            project={activeProject}
            onUpdateProject={handleUpdateProject}
            onOpenChapterEditor={(chap) => setEditingChapter(chap)}
          />
        )}

        {activeProject && activeTab === 'reader' && (
          <div className="max-w-7xl mx-auto py-12 px-4 text-center">
            <h3 className="text-xl font-bold mb-3">Mở Trình Đọc Sách E-Reader</h3>
            <button
              onClick={() => setIsEReaderOpen(true)}
              className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl shadow-lg"
            >
              📖 Đọc Toàn Bộ Tiểu Thuyết Trong Chế Độ E-Reader
            </button>
          </div>
        )}
      </main>

      {/* ALL MODALS */}
      <CreateStoryModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onProjectCreated={handleProjectCreated}
      />

      <TemplatesModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
        onSelectTemplate={handleProjectCreated}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        project={activeProject}
        onClose={() => setIsExportModalOpen(false)}
      />

      <ChapterEditorModal
        isOpen={!!editingChapter}
        chapter={editingChapter}
        project={activeProject}
        onClose={() => setEditingChapter(null)}
        onSaveChapter={handleSaveChapter}
      />

      <EReaderModal
        isOpen={isEReaderOpen}
        project={activeProject}
        onClose={() => setIsEReaderOpen(false)}
      />
    </div>
  );
}
