import { useState, useEffect } from 'react';
import { getStorage, setStorage } from '../../lib/storage';
import { exportWord, exportPdf } from '../../lib/exporter';
import ResumeEditor from './ResumeEditor';
import type { ResumeVersion } from '../../types';

export default function ResumeLibrary({ onBack }: { onBack: () => void }) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [selected, setSelected] = useState<ResumeVersion | null>(null);

  useEffect(() => { (async () => setVersions(await getStorage('resumeVersions')))(); }, []);

  const handleDelete = async (id: string) => {
    const updated = versions.filter(v => v.id !== id);
    setVersions(updated);
    await setStorage('resumeVersions', updated);
    if (selected?.id === id) setSelected(null);
  };

  if (selected) {
    return (
      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>← 返回列表</button>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => exportWord(selected.name || 'resume', selected.content)}
              style={{ padding: '4px 10px', border: 'none', borderRadius: 4, background: '#4f46e5', color: '#fff', cursor: 'pointer', fontSize: 11 }}>Word</button>
            <button onClick={() => exportPdf(selected.name || 'resume', selected.content)}
              style={{ padding: '4px 10px', border: '1px solid #4f46e5', borderRadius: 4, background: '#fff', color: '#4f46e5', cursor: 'pointer', fontSize: 11 }}>PDF</button>
          </div>
        </div>
        <ResumeEditor content={selected.content} changes={selected.changes} />
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12 }}>
        <button onClick={onBack} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>← 返回</button>
      </div>
      <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>简历库</h2>
      {versions.length === 0 ? (
        <p style={{ color: '#999', textAlign: 'center', marginTop: 40 }}>暂无保存的简历版本</p>
      ) : (
        versions.map(v => (
          <div key={v.id} onClick={() => setSelected(v)}
            style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, marginBottom: 8, cursor: 'pointer' }}>
            <h4 style={{ margin: '0 0 4px', fontSize: 14 }}>{v.name || v.jdTitle || '未命名版本'}</h4>
            <p style={{ margin: 0, fontSize: 12, color: '#999' }}>{new Date(v.createdAt).toLocaleString('zh-CN')}</p>
            <button onClick={e => { e.stopPropagation(); handleDelete(v.id); }}
              style={{ marginTop: 6, padding: '2px 10px', fontSize: 11, border: '1px solid #ddd', borderRadius: 4, background: '#fff', color: '#e53e3e', cursor: 'pointer' }}>
              删除
            </button>
          </div>
        ))
      )}
    </div>
  );
}
