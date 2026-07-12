import { useState } from 'react';
import { getStorage } from '../../lib/storage';

export default function Greeting() {
  const [jdText, setJdText] = useState('');
  const [fetching, setFetching] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleFetchPage = async () => {
    setFetching(true);
    setError('');
    try {
      const resp = await chrome.runtime.sendMessage({ type: 'REQUEST_PAGE_TEXT' });
      if (resp?.error) { setError(resp.error); }
      else if (resp?.text?.trim()) { setJdText(resp.text); }
      else { setError('当前页面没有可提取的文本内容'); }
    } catch (e) { setError((e as Error).message); }
    setFetching(false);
  };

  const handleGenerate = async () => {
    if (!jdText.trim()) { setError('请先提取岗位描述或粘贴内容'); return; }
    setLoading(true);
    setError('');
    try {
      const resume = await getStorage('resumeSource');
      const prefs = await getStorage('preferences');

      const systemPrompt = `你是一个求职沟通专家。根据用户的简历背景和岗位描述，生成一段简短的打招呼语，用于在招聘平台向HR发送第一条消息。

要求：
1. 开头简单自我介绍（姓名、毕业院校/专业、求职意向）
2. 结合岗位JD，说明自己为什么对这个岗位感兴趣，以及自己的匹配点
3. 语气专业得体，不谄媚不傲慢
4. 控制在150字以内
5. 不要编造简历中没有的经历
6. 留出可以补充的空间（如面试时间等）`;

      const userPrompt = `用户简历：\n${resume?.fullResume || '未填写'}\n\n岗位描述：\n${jdText}\n\n求职偏好：城市:${prefs.cities.join(',')} 薪资:${prefs.salaryRange} 岗位:${prefs.targetRoles.join(',')}`;

      const resp = await chrome.runtime.sendMessage({
        type: 'API_CALL',
        payload: { prompt: userPrompt, systemPrompt },
      });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        setResult(resp.data);
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  const handleCopy = () => navigator.clipboard.writeText(result);

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>提取岗位描述，AI结合你的简历生成一段得体的打招呼语。</p>

      <button onClick={handleFetchPage} disabled={fetching || loading}
        style={{ marginBottom: 12, padding: '10px 0', width: '100%', background: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {fetching ? '提取中...' : '从当前页面提取岗位描述'}
      </button>

      <textarea value={jdText} onChange={e => setJdText(e.target.value)}
        placeholder="或手动粘贴岗位描述..." rows={4}
        style={{ width: '100%', padding: 10, border: '1px solid #ddd', borderRadius: 8, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />

      <button onClick={handleGenerate} disabled={loading}
        style={{ marginTop: 8, padding: '10px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {loading ? '生成中...' : '生成招呼语'}
      </button>

      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 12, position: 'relative' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={handleCopy}
              style={{ flex: 1, padding: '6px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>复制</button>
            <button onClick={handleGenerate}
              style={{ flex: 1, padding: '6px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>重新生成</button>
          </div>
          <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.7 }}>
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
