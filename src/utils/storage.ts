import { StoryProject } from '../types';
import { SAMPLE_TEMPLATES, createInitialStoryProject } from '../data/templates';

const STORAGE_KEY = 'ai_novel_studio_projects_v1';
const ACTIVE_PROJECT_ID_KEY = 'ai_novel_studio_active_id_v1';

export function getSavedProjects(): StoryProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveProjects(projects: StoryProject[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Không thể lưu vào localStorage:', err);
  }
}

export function getActiveProjectId(): string | null {
  return localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
}

export function setActiveProjectId(id: string): void {
  localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
}

export function calculateProjectStats(project: StoryProject): StoryProject['stats'] {
  let totalWords = 0;
  let completedChaps = 0;
  let plannedChaps = 0;
  let totalScore = 0;
  let scoredCount = 0;

  (project?.arcs || []).forEach((arc) => {
    (arc?.chapters || []).forEach((chap) => {
      plannedChaps++;
      if (chap.status === 'completed' && chap.content) {
        completedChaps++;
        totalWords += chap.wordCount || chap.content.trim().split(/\s+/).length;
        if (chap.coherenceCheck?.score) {
          totalScore += chap.coherenceCheck.score;
          scoredCount++;
        }
      }
    });
  });

  const coherenceAverageScore =
    scoredCount > 0 ? Math.round(totalScore / scoredCount) : project.stats.coherenceAverageScore || 100;

  return {
    totalWordsGenerated: totalWords,
    totalChaptersCompleted: completedChaps,
    totalChaptersPlanned: plannedChaps,
    coherenceAverageScore,
  };
}

// Export story to downloadable formats
export function exportStoryProject(project: StoryProject, format: 'txt' | 'md' | 'html' | 'json'): void {
  let content = '';
  let filename = `${project.title.replace(/\s+/g, '_')}_${format.toUpperCase()}.${format}`;
  let mimeType = 'text/plain;charset=utf-8';

  if (format === 'json') {
    content = JSON.stringify(project, null, 2);
    mimeType = 'application/json';
  } else if (format === 'txt') {
    content = `TÁC PHẨM: ${project.title.toUpperCase()}\n`;
    content += `THỂ LOẠI: ${project.genre.toUpperCase()} • VĂN PHONG: ${project.writingStyle.toUpperCase()}\n`;
    content += `TỔNG SỐ CHỮ: ${project.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ\n`;
    content += `==========================================\n\n`;
    content += `TÓM TẮT CỐT TRUYỆN:\n${project.bible.synopsis}\n\n`;
    content += `==========================================\n\n`;

    (project?.arcs || []).forEach((arc) => {
      content += `=== ${arc.title.toUpperCase()} ===\n\n`;
      (arc?.chapters || []).forEach((chap) => {
        if (chap.status === 'completed' && chap.content) {
          content += `--- Chương ${chap.chapterNumber}: ${chap.title} ---\n\n`;
          content += `${chap.content}\n\n`;
          content += `------------------------------------------\n\n`;
        }
      });
    });
  } else if (format === 'md') {
    content = `# ${project.title}\n\n`;
    content += `**Thể loại**: ${project.genre} | **Phong cách**: ${project.writingStyle} | **Tổng chữ**: ${project.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ\n\n`;
    content += `## Tóm tắt cốt truyện\n\n${project.bible.synopsis}\n\n---\n\n`;

    (project?.arcs || []).forEach((arc) => {
      content += `# ${arc.title}\n\n`;
      (arc?.chapters || []).forEach((chap) => {
        if (chap.status === 'completed' && chap.content) {
          content += `## Chương ${chap.chapterNumber}: ${chap.title}\n\n`;
          content += `${chap.content}\n\n---\n\n`;
        }
      });
    });
  } else if (format === 'html') {
    mimeType = 'text/html;charset=utf-8';
    filename = `${project.title.replace(/\s+/g, '_')}_EBOOK.html`;
    content = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>${project.title}</title>
  <style>
    body { font-family: 'Times New Roman', Georgia, serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.8; color: #222; background: #faf8f5; }
    h1 { text-align: center; color: #6b2118; font-size: 2.4em; margin-bottom: 10px; }
    .meta { text-align: center; font-style: italic; color: #555; margin-bottom: 40px; }
    h2 { color: #8c2d19; border-bottom: 2px solid #ddd; padding-bottom: 8px; margin-top: 50px; }
    h3 { color: #333; margin-top: 30px; }
    p { text-indent: 2em; margin-bottom: 1em; }
    .synopsis { background: #efebe4; padding: 20px; border-left: 4px solid #8c2d19; margin-bottom: 40px; }
  </style>
</head>
<body>
  <h1>${project.title}</h1>
  <div class="meta">Thể loại: ${project.genre.toUpperCase()} • Tổng chữ: ${project.stats.totalWordsGenerated.toLocaleString('vi-VN')} từ</div>
  <div class="synopsis"><strong>Tóm tắt truyện:</strong><br/>${project.bible.synopsis}</div>
`;

    (project?.arcs || []).forEach((arc) => {
      content += `  <h2>${arc.title}</h2>\n`;
      (arc?.chapters || []).forEach((chap) => {
        if (chap.status === 'completed' && chap.content) {
          content += `  <h3>Chương ${chap.chapterNumber}: ${chap.title}</h3>\n`;
          const paragraphs = chap.content.split('\n').filter((p) => p.trim().length > 0);
          paragraphs.forEach((p) => {
            content += `  <p>${p.trim()}</p>\n`;
          });
        }
      });
    });

    content += `</body>\n</html>`;
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
