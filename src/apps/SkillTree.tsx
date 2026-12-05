import { useState } from 'react';
import { projects } from '../data/projects';
import proposal from '../data/v2/skills-tree.json';
const evidence: Record<string, string[]> = { web: ['sungairujing','donatnya'], mobile: ['kelasku'], data: ['basketinsight','edupredict','finger-vein'], iot: ['ecohome'] };
const groups = proposal.nodes.filter(node => Object.hasOwn(evidence, node.id));
export default function SkillTree({ viewProject }: { viewProject: (id: string) => void }) {
  const [group, setGroup] = useState('web');
  const [technology, setTechnology] = useState<string | null>(null);
  const groupProjects = projects.filter(project => evidence[group].includes(project.id));
  const relevant = technology ? groupProjects.filter(project => project.stack.includes(technology)) : groupProjects;
  return <div className="v2-panel"><small>POHON KEAHLIAN / BUKTI KARYA</small><h1>Dari teknologi ke karya.</h1><p>Pilih bidang, lalu teknologi untuk melihat proyek pendukungnya.</p><div className="skill-tree"><div className="skill-root">Informatika</div><div className="skill-branches">{groups.map(node => <button key={node.id} className="skill-node" aria-pressed={group === node.id} onClick={() => { setGroup(node.id); setTechnology(null); }}>{node.label}</button>)}</div></div><section className="skill-evidence"><h2>{groups.find(node => node.id === group)?.label}</h2><div className="skill-technologies"><button aria-pressed={!technology} onClick={() => setTechnology(null)}>Semua teknologi</button>{[...new Set(groupProjects.flatMap(project => project.stack))].map(tech => <button key={tech} aria-pressed={technology === tech} onClick={() => setTechnology(tech)}>{tech}</button>)}</div><div className="evidence-list">{relevant.map(project => <button key={project.id} onClick={() => viewProject(project.id)}><img src="/assets/icons/proyek-saya-folder.svg" alt="" /><span><strong>{project.title}</strong><small>{project.summary}</small></span><b aria-hidden="true">→</b></button>)}</div></section><p className="content-note">Kelompok ini bersumber dari teknologi di README proyek. Tidak menunjukkan tingkat kemahiran, persentase, atau sertifikasi.</p></div>;
}
