import { useState } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { generateId, now, addToArray } from '../../lib/storage';

export default function BidirectionalTrans() {
  const [input, setInput] = useState('');
  const [direction, setDirection] = useState<'cn2en' | 'en2cn'>('cn2en');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { system, user } = PROMPTS.bidirectionalTranslate(input, direction);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        setResult(resp.data);
        await addToArray('translationHistory', { id: generateId(), type: 'bidirectional', source: input.slice(0, 200), result: resp.data, createdAt: now() });
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  const handleCopy = () => navigator.clipboard.writeText(result);

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>输入文本，选择翻译方向，用于和HR聊天时的快速翻译。</p>
      <div style={{ display: 'flex', background: '#eee', borderRadius: 8, padding: 3, marginBottom: 12 }}>
        {(['cn2en', 'en2cn'] as const).map(d => (
          <button key={d} onClick={() => setDirection(d)}
            style={{
              flex: 1, padding: '8px 0', border: 'none', borderRadius: 6,
              background: direction === d ? '#fff' : 'transparent',
              fontWeight: direction === d ? 600 : 400, cursor: 'pointer', fontSize: 12,
              boxShadow: direction === d ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}>
            {d === 'cn2en' ? '中 → 英' : '英 → 中'}
          </button>
        ))}
      </div>
      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={direction === 'cn2en' ? '输入中文...' : 'Paste English text...'} rows={3}
        style={{ width: '100%', padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />
      <button onClick={handleTranslate} disabled={loading}
        style={{ marginTop: 8, padding: '10px 20px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, width: '100%' }}>
        {loading ? '翻译中...' : '翻译'}
      </button>
      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}
      {result && (
        <div style={{ marginTop: 12, position: 'relative' }}>
          <button onClick={handleCopy}
            style={{ position: 'absolute', top: 8, right: 8, padding: '4px 10px', border: '1px solid #ddd', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 11 }}>
            复制
          </button>
          <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: '12px 48px 12px 12px', whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7 }}>
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
