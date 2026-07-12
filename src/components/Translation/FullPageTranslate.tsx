import { useState } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { generateId, now, addToArray } from '../../lib/storage';

export default function FullPageTranslate() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    setLoading(true);
    setError('');

    try {
      const pageResp = await chrome.runtime.sendMessage({ type: 'REQUEST_PAGE_TEXT' });
      if (pageResp?.error) { setError(pageResp.error); setLoading(false); return; }
      if (!pageResp?.text?.trim()) { setError('页面没有可提取的文本内容'); setLoading(false); return; }

      const { system, user } = PROMPTS.fullPageTranslate(pageResp.text);
      const apiResp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (apiResp.type === 'API_ERROR') { setError(apiResp.error); } else {
        setResult(apiResp.data);
        await addToArray('translationHistory', { id: generateId(), type: 'fullPage', source: pageResp.url, result: apiResp.data, createdAt: now() });
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  const handleReplace = async () => {
    await chrome.runtime.sendMessage({ type: 'REQUEST_REPLACE_PAGE', text: result });
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>提取当前页面的英文内容，整页翻译成中文。</p>
      <button onClick={handleTranslate} disabled={loading}
        style={{ padding: '10px 20px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, width: '100%' }}>
        {loading ? '翻译中...' : '整页英译中'}
      </button>
      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}
      {result && (
        <div style={{ marginTop: 12 }}>
          <button onClick={handleReplace}
            style={{ padding: '6px 14px', background: '#fff', border: '1px solid #4f46e5', color: '#4f46e5', borderRadius: 6, cursor: 'pointer', fontSize: 12, marginBottom: 8 }}>
            用译文覆盖原页面
          </button>
          <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, whiteSpace: 'pre-wrap', maxHeight: '60vh', overflowY: 'auto', fontSize: 13, lineHeight: 1.7 }}>
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
