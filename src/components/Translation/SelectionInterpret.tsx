import { useState, useEffect, useCallback } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { generateId, now, addToArray } from '../../lib/storage';

export default function SelectionInterpret() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handler = (message: { type: string; text?: string }) => {
      if (message.type === 'AUTO_INTERPRET' && message.text) {
        setText(message.text);
        handleInterpret(message.text);
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, []);

  const handleInterpret = useCallback(async (inputText?: string) => {
    const t = inputText || text;
    if (!t.trim()) { setError('请先在网页上选中文字，或粘贴文本到下方输入框'); return; }

    setLoading(true);
    setError('');
    try {
      const { system, user } = PROMPTS.selectionInterpret(t);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        setResult(resp.data);
        if (!inputText) setText('');
        await addToArray('translationHistory', { id: generateId(), type: 'interpret', source: t.slice(0, 200), result: resp.data, createdAt: now() });
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  }, [text]);

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>在网页选中岗位描述文字，自动用大白话解读。也可以手动粘贴下方。</p>
      <textarea value={text} onChange={e => setText(e.target.value)}
        placeholder="粘贴需要解读的岗位描述..." rows={4}
        style={{ width: '100%', padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />
      <button onClick={() => handleInterpret()} disabled={loading}
        style={{ marginTop: 8, padding: '10px 20px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, width: '100%' }}>
        {loading ? '解读中...' : '解读'}
      </button>
      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}
      {result && (
        <div style={{ marginTop: 12, background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7 }}>
          {result}
        </div>
      )}
    </div>
  );
}
