import { useState } from 'react';
import { projects } from '../data/projects';
import { useLocale } from '../i18n';

const evidence: Record<'web' | 'mobile' | 'data' | 'iot' | 'ai', string[]> = {
  web: ['sungairujing','bawean-menfess','nutriva','donatnya','dimas-os'],
  mobile: ['kelasku','rainguard'], data: ['basketinsight','edupredict'],
  iot: ['ecohome','rainguard'], ai: [],
};
const names = {
  web: { en: 'Web Development', id: 'Pengembangan Web' }, mobile: { en: 'Mobile Applications', id: 'Aplikasi Mobile' },
  data: { en: 'Data & ML', id: 'Data & ML' }, iot: { en: 'Internet of Things', id: 'Internet of Things' },
  ai: { en: 'AI-Assisted Development & Productivity', id: 'Pengembangan & Produktivitas Berbantuan AI' },
};

export default function SkillTree({ viewProject }: { viewProject: (id: string) => void }) {
  const { language, text } = useLocale();
  const [group, setGroup] = useState<keyof typeof evidence>('web');
  const [technology, setTechnology] = useState<string | null>(null);
  const groupProjects = projects.filter(project => evidence[group].includes(project.id));
  const relevant = technology ? groupProjects.filter(project => project.stack.includes(technology)) : groupProjects;
  return <div className="v2-panel"><small>{text('SKILL TREE / PROJECT EVIDENCE', 'POHON KEAHLIAN / BUKTI KARYA')}</small><h1>{text('From technology to work.', 'Dari teknologi ke karya.')}</h1><p>{text('Choose an area and technology to see supporting projects.', 'Pilih bidang dan teknologi untuk melihat proyek pendukungnya.')}</p><div className="skill-tree"><div className="skill-root">{text('Informatics', 'Informatika')}</div><div className="skill-branches">{(Object.keys(names) as (keyof typeof names)[]).map(id => <button key={id} className="skill-node" aria-pressed={group === id} onClick={() => { setGroup(id); setTechnology(null); }}>{names[id][language]}</button>)}</div></div><section className="skill-evidence"><h2>{names[group][language]}</h2>{group === 'ai' ? <><p>{text('AI-assisted coding, debugging, research, documentation, context engineering, agent orchestration, workflow planning, and output verification with human oversight.', 'Coding, debugging, riset, dokumentasi, context engineering, orkestrasi agen, perencanaan kerja, dan verifikasi hasil berbantuan AI dengan pengawasan manusia.')}</p><p>ChatGPT · OpenAI Codex · Claude · Gemini</p><p className="content-note">{text('Tool use is not attributed to individual projects without evidence.', 'Penggunaan alat tidak dikaitkan dengan proyek tertentu tanpa bukti.')}</p></> : <><div className="skill-technologies"><button aria-pressed={!technology} onClick={() => setTechnology(null)}>{text('All technologies', 'Semua teknologi')}</button>{[...new Set(groupProjects.flatMap(project => project.stack))].map(tech => <button key={tech} aria-pressed={technology === tech} onClick={() => setTechnology(tech)}>{tech}</button>)}</div><div className="evidence-list">{relevant.map(project => <button key={project.id} onClick={() => viewProject(project.id)}><img src="/assets/icons/proyek-saya-folder.svg" alt="" /><span><strong>{project.title}</strong><small>{language === 'en' ? project.summaryEn : project.summary}</small></span><b aria-hidden="true">→</b></button>)}</div></>}</section><p className="content-note">{text('Project evidence reflects documented stacks. No proficiency score or certification is implied.', 'Bukti proyek mencerminkan stack yang terdokumentasi. Tidak ada klaim tingkat kemahiran atau sertifikasi.')}</p></div>;
}
