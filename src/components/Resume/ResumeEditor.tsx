import { useState } from 'react';
import { exportWord, exportPdf } from '../../lib/exporter';

interface Props {
  content: string;
  changes: string;
  onSave?: (content: string, name: string, jdTitle: string, jdSource: string) => void;
}

export default function ResumeEditor({ content: initialContent, changes, onSave }: Props) {
  const [content, setContent] = useState(initialContent);
  const [name, setName] = useState('');

  const handleExportWord = () => exportWord(name || 'resume', content);
  const handleExportPdf = () => exportPdf(name || 'resume', content);

  return (
    <div>
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 10, marginBottom: 12 }}>
        <h4 style={{ margin: '0 0 4px', fontSize: 13, color: '#166534' }}>改动说明</h4>
        <p style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap', color: '#15803d' }}>{changes}</p>
      </div>

      <textarea value={content} onChange={e => setContent(e.target.value)}
        style={{ width: '100%', minHeight: 300, padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', lineHeight: 1.6, fontFamily: 'inherit', boxSizing: 'border-box' }} />

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button onClick={handleExportWord}
          style={{ flex: 1, padding: '10px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          导出 Word
        </button>
        <button onClick={handleExportPdf}
          style={{ flex: 1, padding: '10px', background: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          导出 PDF
        </button>
      </div>
    </div>
  );
}
