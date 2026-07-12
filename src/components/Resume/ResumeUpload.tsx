import { useState } from 'react';
import { parseResume } from '../../lib/parser';
import { PROMPTS } from '../../lib/prompts';
import { setStorage } from '../../lib/storage';
import type { ResumeSource } from '../../types';

export default function ResumeUpload({ onDone }: { onDone: (s: ResumeSource) => void }) {
  const [step, setStep] = useState<'upload' | 'preview' | 'extra'>('upload');
  const [merging, setMerging] = useState(false);
  const [rawText, setRawText] = useState('');
  const [extraExp, setExtraExp] = useState('');
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    try {
      const text = await parseResume(file);
      setRawText(text);
      setStep('preview');
    } catch (e) { setError((e as Error).message); }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleMerge = async () => {
    setMerging(true);
    setError('');
    try {
      const { system, user } = PROMPTS.resumeMerge(rawText, extraExp);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); setMerging(false); return; }

      const source: ResumeSource = {
        rawText, extraExperience: extraExp, fullResume: resp.data, updatedAt: new Date().toISOString(),
      };
      await setStorage('resumeSource', source);
      onDone(source);
    } catch (e) { setError((e as Error).message); setMerging(false); }
  };

  if (step === 'upload') {
    return (
      <div style={{ padding: 16, textAlign: 'center' }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>上传简历</h2>
        <p style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>支持 Word (.docx) 和 PDF 格式</p>
        <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
          style={{ border: '2px dashed #ccc', borderRadius: 12, padding: '40px 16px', cursor: 'pointer' }}>
          <p style={{ margin: 0, color: '#999' }}>拖拽文件到此处</p>
          <p style={{ margin: '8px 0', color: '#999', fontSize: 12 }}>或</p>
          <label style={{ padding: '8px 16px', background: '#4f46e5', color: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
            选择文件
            <input type="file" accept=".docx,.doc,.pdf" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} style={{ display: 'none' }} />
          </label>
        </div>
        {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}
      </div>
    );
  }

  if (step === 'preview') {
    return (
      <div style={{ padding: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>确认提取的简历内容</h2>
        <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>以下是自动提取的文本，可以修改后再进入下一步。</p>
        <textarea value={rawText} onChange={e => setRawText(e.target.value)}
          style={{ width: '100%', height: 200, padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />
        <button onClick={() => setStep('extra')}
          style={{ marginTop: 12, padding: '12px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
          下一步：补充额外经历
        </button>
      </div>
    );
  }

  if (step === 'extra') {
    return (
      <div style={{ padding: 16 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>补充额外经历</h2>
        <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>输入简历中没有写到的实习、项目或其他经历，AI 会帮你整合到简历中。</p>
        <textarea value={extraExp} onChange={e => setExtraExp(e.target.value)}
          placeholder="例如：2024年暑假在XX公司实习，参与了XX项目，负责XX..." rows={6}
          style={{ width: '100%', padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />
        <button onClick={handleMerge} disabled={merging}
          style={{ marginTop: 12, padding: '12px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
          {merging ? '整合中...' : '开始整合'}
        </button>
        <button onClick={() => setStep('preview')}
          style={{ marginTop: 8, padding: '8px 0', width: '100%', background: '#fff', border: '1px solid #ddd', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
          返回上一步
        </button>
        {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}
      </div>
    );
  }

  return null;
}
