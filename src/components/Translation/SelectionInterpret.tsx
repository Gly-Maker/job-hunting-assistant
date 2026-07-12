import { useState, useEffect, useCallback } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { generateId, now, addToArray } from '../../lib/storage';

export default function SelectionInterpret() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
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

  const handleFetchPage = async () => {
    setFetching(true);
    setError('');
    try {
      const resp = await chrome.runtime.sendMessage({ type: 'REQUEST_PAGE_TEXT' });
      if (resp?.error) { setError(resp.error); }
      else if (resp?.text?.trim()) {
        setText(resp.text);
        await handleInterpret(resp.text);
      } else {
        setError('当前页面没有可提取的文本内容');
      }
    } catch (e) { setError((e as Error).message); }
    setFetching(false);
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>在网页选中文字自动解读；页面禁选时可点击下方按钮抓取整页内容。</p>
      <button onClick={handleFetchPage} disabled={fetching || loading}
        style={{ marginBottom: 12, padding: '10px 0', width: '100%', background: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {fetching ? '抓取中...' : '抓取当前页面文本'}
      </button>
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
