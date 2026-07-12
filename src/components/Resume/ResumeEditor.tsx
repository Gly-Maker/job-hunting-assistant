import { useState, useEffect } from 'react';
import { exportWordWithTemplate, exportPdfWithTemplate, exportWord, exportPdf } from '../../lib/exporter';
import { PROMPTS } from '../../lib/prompts';
import { getStorage, setStorage } from '../../lib/storage';
import TemplatePicker from './TemplatePicker';
import type { ResumeStructured } from '../../types';

interface Props {
  content: string;
  changes: string;
  onSave?: (content: string, name: string, jdTitle: string, jdSource: string) => void;
}

export default function ResumeEditor({ content: initialContent, changes, onSave }: Props) {
  const [content, setContent] = useState(initialContent);
  const [templateId, setTemplateId] = useState('single1');
  const [structured, setStructured] = useState<ResumeStructured | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  useEffect(() => {
    (async () => {
      const tid = await getStorage('selectedTemplateId');
      if (tid) setTemplateId(tid);
      const s = await getStorage('resumeStructured');
      if (s) setStructured(s);
    })();
  }, []);

  const handleTemplateSelect = async (tid: string) => {
    setTemplateId(tid);
    await setStorage('selectedTemplateId', tid);
  };

  const ensureStructured = async (): Promise<ResumeStructured | null> => {
    if (structured) return structured;
    setExporting(true);
    try {
      const { system, user } = PROMPTS.resumeParse(content);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setExportError(resp.error); return null; }
      const parsed = JSON.parse(resp.data);
      setStructured(parsed);
      await setStorage('resumeStructured', parsed);
      return parsed;
    } catch (e) { setExportError((e as Error).message); return null; }
    finally { setExporting(false); }
  };

  const handleExportWord = async () => {
    const data = await ensureStructured();
    if (!data) return;
    await exportWordWithTemplate(templateId, data, '简历');
  };

  const handleExportPdf = async () => {
    const data = await ensureStructured();
    if (!data) return;
    exportPdfWithTemplate(templateId, data, '简历');
  };

  const handleExportWordPlain = () => exportWord('简历', content);
  const handleExportPdfPlain = () => exportPdf('简历', content);

  return (
    <div>
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 10, marginBottom: 12 }}>
        <h4 style={{ margin: '0 0 4px', fontSize: 13, color: '#166534' }}>改动说明</h4>
        <p style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap', color: '#15803d' }}>{changes}</p>
      </div>

      <textarea value={content} onChange={e => setContent(e.target.value)}
        style={{ width: '100%', minHeight: 200, padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', lineHeight: 1.6, fontFamily: 'inherit', boxSizing: 'border-box' }} />

      <div style={{ marginTop: 12 }}>
        <TemplatePicker selected={templateId} onSelect={handleTemplateSelect} />
      </div>

      {exportError && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 4 }}>{exportError}</p>}

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button onClick={handleExportWord} disabled={exporting}
          style={{ flex: 1, padding: '10px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          {exporting ? '解析中...' : '导出 Word'}
        </button>
        <button onClick={handleExportPdf} disabled={exporting}
          style={{ flex: 1, padding: '10px', background: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          导出 PDF
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
        <button onClick={handleExportWordPlain}
          style={{ flex: 1, padding: '6px', background: '#f8f9fa', color: '#666', border: '1px solid #ddd', borderRadius: 6, cursor: 'pointer', fontSize: 11 }}>
          纯文本 Word
        </button>
        <button onClick={handleExportPdfPlain}
          style={{ flex: 1, padding: '6px', background: '#f8f9fa', color: '#666', border: '1px solid #ddd', borderRadius: 6, cursor: 'pointer', fontSize: 11 }}>
          纯文本 PDF
        </button>
      </div>
    </div>
  );
}
