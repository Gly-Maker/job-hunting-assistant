import { useState } from 'react';
import { PROMPTS } from '../../lib/prompts';
import { getStorage, setStorage } from '../../lib/storage';

interface Props {
  resumeText: string;
  onResult: (r: { content: string; changes: string }) => void;
}

export default function ResumeMatcher({ resumeText, onResult }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleMatch = async () => {
    const confirmed = await getStorage('privacyConfirmed');
    if (!confirmed) { setShowPrivacy(true); return; }
    await doMatch();
  };

  const doMatch = async () => {
    setLoading(true);
    setError('');
    setShowPrivacy(false);

    try {
      const pageResp = await chrome.runtime.sendMessage({ type: 'REQUEST_PAGE_TEXT' });
      if (pageResp?.error) { setError(pageResp.error); setLoading(false); return; }
      if (!pageResp?.text?.trim()) { setError('当前页面没有可提取的岗位描述'); setLoading(false); return; }

      const prefs = await getStorage('preferences');
      const prefStr = `城市:${prefs.cities.join(',')} 薪资:${prefs.salaryRange} 岗位:${prefs.targetRoles.join(',')} 模式:${prefs.workMode}`;
      const { system, user } = PROMPTS.resumeMatch(resumeText, pageResp.text, prefStr);

      const resp = await chrome.runtime.sendMessage({ type: 'API_CALL', payload: { prompt: user, systemPrompt: system } });
      if (resp.type === 'API_ERROR') { setError(resp.error); } else {
        try {
          const parsed = JSON.parse(resp.data);
          onResult({ content: parsed.content, changes: Array.isArray(parsed.changes) ? parsed.changes.join('\n') : parsed.changes });
        } catch {
          onResult({ content: resp.data, changes: '简历已根据JD优化（AI直接生成，未结构化返回）' });
        }
      }
    } catch (e) { setError((e as Error).message); }
    setLoading(false);
  };

  const handlePrivacyConfirm = async () => {
    await setStorage('privacyConfirmed', true);
    await doMatch();
  };

  return (
    <div>
      <button onClick={handleMatch} disabled={loading}
        style={{ padding: '12px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        {loading ? '匹配中...' : '匹配此岗位'}
      </button>

      {error && <p style={{ color: '#e53e3e', fontSize: 12, marginTop: 8 }}>{error}</p>}

      {showPrivacy && (
        <div style={{ marginTop: 12, padding: 16, background: '#fff8e1', border: '1px solid #fcd34d', borderRadius: 8 }}>
          <p style={{ fontSize: 13, margin: '0 0 8px' }}>你的简历包含个人信息（姓名、手机、邮箱等），确认发送给 AI 处理？</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handlePrivacyConfirm}
              style={{ flex: 1, padding: '8px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
              确认发送
            </button>
            <button onClick={() => setShowPrivacy(false)}
              style={{ flex: 1, padding: '8px', background: '#fff', border: '1px solid #ddd', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
