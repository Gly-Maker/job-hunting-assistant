import { useState } from 'react';
import { PROMPTS } from '../../lib/prompts';

export default function Polish() {
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [polished, setPolished] = useState('');
  const [diff, setDiff] = useState('');
  const [error, setError] = useState('');

  const handlePolish = async () => {
    if (!draft.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { system, user } = PROMPTS.polish(draft);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        try {
          const parsed = JSON.parse(resp.data);
          setPolished(parsed.polished);
          setDiff(parsed.diff);
        } catch {
          setPolished(resp.data);
          setDiff('润色完成');
        }
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>输入你拟的回复草稿，AI 帮你润色得更专业。</p>

      <textarea value={draft} onChange={e => setDraft(e.target.value)}
        placeholder="输入你要发给HR的回复草稿..." rows={4}
        style={{ width: '100%', padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />

      <button onClick={handlePolish} disabled={loading}
        style={{ marginTop: 8, padding: '10px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {loading ? '润色中...' : '润色'}
      </button>

      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}

      {polished && (
        <div style={{ marginTop: 12 }}>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 10, marginBottom: 8 }}>
            <h4 style={{ margin: '0 0 4px', fontSize: 13, color: '#166534' }}>改动说明</h4>
            <p style={{ fontSize: 12, margin: 0, color: '#15803d' }}>{diff}</p>
          </div>
          <div style={{ position: 'relative', background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: '12px 48px 12px 12px', whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7 }}>
            <button onClick={() => navigator.clipboard.writeText(polished)}
              style={{ position: 'absolute', top: 8, right: 8, padding: '4px 10px', border: '1px solid #ddd', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 11 }}>
              复制
            </button>
            {polished}
          </div>
        </div>
      )}
    </div>
  );
}
