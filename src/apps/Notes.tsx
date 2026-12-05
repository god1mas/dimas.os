import { useState } from 'react';
import drafts from '../data/v2/journal.json';
import { profile } from '../data/profile';
const notes = [...drafts.filter(note => !note.body.startsWith('[')), { id: 'experience', title: 'Studi & pengalaman praktikum', status: 'confirmed', body: profile.education + '\n\n' + profile.experience.map(item => item.title + '\n' + item.organization + (item.period ? '\n' + item.period : '')).join('\n\n') }];
export default function Notes() {
  const [selected, setSelected] = useState(notes[0].id);
  const note = notes.find(item => item.id === selected)!;
  return <div className="notepad"><nav aria-label="Daftar catatan"><small>DAFTAR CATATAN</small>{notes.map(item => <button key={item.id} aria-current={selected === item.id ? 'page' : undefined} onClick={() => setSelected(item.id)}>{item.title}<small>{item.status === 'draft' ? 'Draf' : 'Fakta dari pemilik'}</small></button>)}</nav><article><div className="notepad-toolbar">Berkas / Baca catatan</div><div className="note-paper"><small>CATATAN DEVELOPER</small><h1>{note.title}</h1><p className="note-status">{note.status === 'draft' ? 'Draf — narasi personal belum dikonfirmasi pemilik.' : 'Informasi diberikan langsung oleh Dimas.'}</p><p className="note-body">{note.body}</p></div><footer>{note.body.length} karakter · Bahasa Indonesia · Baca saja</footer></article></div>;
}
