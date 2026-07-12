import { useState } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { getStorage, generateId, now, addToArray } from '../../lib/storage';

const SCENARIOS = ['打招呼', '要薪资', '约面试', '问福利', '自定义'];

export default function AutoReply() {
  const [scenario, setScenario] = useState('打招呼');
  const [hrMessage, setHrMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!hrMessage.trim()) return;
    setLoading(true);
    setError('');
    try {
      const resume = await getStorage('resumeSource');
      const prefs = await getStorage('preferences');
      const prefStr = `城市:${prefs.cities.join(',')} 薪资:${prefs.salaryRange} 岗位:${prefs.targetRoles.join(',')}`;
      const { system, user } = PROMPTS.autoReply(hrMessage, scenario, resume?.fullResume || '', prefStr);
      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        setReply(resp.data);
        await addToArray('chatHistory', { role: 'hr', content: hrMessage, reply: resp.data, createdAt: now() });
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>粘贴HR消息，选择场景，AI根据你的简历生成回复。</p>

      <label style={labelStyle}>场景</label>
      <select value={scenario} onChange={e => setScenario(e.target.value)} style={inputStyle}>
        {SCENARIOS.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <label style={labelStyle}>HR 消息</label>
      <textarea value={hrMessage} onChange={e => setHrMessage(e.target.value)}
        placeholder="粘贴HR发来的消息..." rows={3}
        style={{ ...inputStyle, resize: 'vertical', height: 72 }} />

      <button onClick={handleGenerate} disabled={loading}
        style={{ marginTop: 8, padding: '10px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {loading ? '生成中...' : '生成回复'}
      </button>

      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}

      {reply && (
        <div style={{ marginTop: 12, position: 'relative' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={() => navigator.clipboard.writeText(reply)}
              style={{ flex: 1, padding: '6px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>复制</button>
            <button onClick={() => setReply('')}
              style={{ flex: 1, padding: '6px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>重新生成</button>
          </div>
          <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7 }}>
            {reply}
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#666', marginTop: 8, marginBottom: 4 };
const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' };
