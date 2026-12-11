import { useState } from 'react';
import drafts from '../data/v2/journal.json';
import { profile } from '../data/profile';
import { experience } from '../data/experience';
import { useLocale } from '../i18n';

const notes = [...drafts.filter(note => !note.body.startsWith('[')), { id: 'experience', title: 'Studi & pengalaman praktikum', status: 'confirmed', body: profile.education + '\n\n' + experience.map(item => item.title.id + '\n' + item.organization.id + (item.period ? '\n' + item.period.id : '')).join('\n\n') }];
const english: Record<string, { title: string; body: string }> = {
  welcome: { title: 'Welcome to my notes', body: 'DIMAS.OS is a place to introduce my projects, experiences, and learning process. These notes will evolve with my journey.' },
  build: { title: 'Behind DIMAS.OS', body: 'The concept combines a retro operating system interface with a 2D adventure. The process began with Figma design, followed by implementation and local testing.' },
  experience: { title: 'Study & teaching experience', body: profile.educationEn + '\n\n' + experience.map(item => item.title.en + '\n' + item.organization.en + (item.period ? '\n' + item.period.en : '')).join('\n\n') },
};
export default function Notes() {
  const { language, text } = useLocale();
  const [selected, setSelected] = useState(notes[0].id);
  const note = notes.find(item => item.id === selected)!;
  const title = language === 'en' ? english[note.id]?.title ?? note.title : note.title;
  const body = language === 'en' ? english[note.id]?.body ?? note.body : note.body;
  return <div className="notepad"><nav aria-label={text('Notes list', 'Daftar catatan')}><small>{text('NOTES LIST', 'DAFTAR CATATAN')}</small>{notes.map(item => <button key={item.id} aria-current={selected === item.id ? 'page' : undefined} onClick={() => setSelected(item.id)}>{language === 'en' ? english[item.id]?.title ?? item.title : item.title}<small>{item.status === 'draft' ? text('Draft', 'Draf') : text('Owner provided information', 'Fakta dari pemilik')}</small></button>)}</nav><article><div className="notepad-toolbar">{text('File / Read note', 'Berkas / Baca catatan')}</div><div className="note-paper"><small>{text('DEVELOPER NOTES', 'CATATAN DEVELOPER')}</small><h1>{title}</h1><p className="note-status">{note.status === 'draft' ? text('Draft — personal narrative has not been confirmed by the owner.', 'Draf — narasi personal belum dikonfirmasi pemilik.') : text('Information supplied directly by Dimas.', 'Informasi diberikan langsung oleh Dimas.')}</p><p className="note-body">{body}</p></div><footer>{body.length} {text('characters · Read only', 'karakter · Baca saja')}</footer></article></div>;
}
