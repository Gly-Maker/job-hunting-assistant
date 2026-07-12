import { useState, useEffect } from 'react';
import { getStorage, setStorage } from '../../lib/storage';
import type { JobPreferences } from '../../types';
import TokenUsage from './TokenUsage';
import CitySelector from '../shared/CitySelector';
import SalaryPicker from '../shared/SalaryPicker';

function parseSalary(salaryRange: string): { min: string; max: string } {
  const parts = salaryRange.split('-');
  return {
    min: parts[0] || '8K',
    max: parts[1] || '20K',
  };
}

export default function SettingsTab() {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [preferences, setPreferences] = useState<JobPreferences>({ cities: [], salaryRange: '', targetRoles: [], workMode: '' });
  const [salaryMin, setSalaryMin] = useState('8K');
  const [salaryMax, setSalaryMax] = useState('20K');
  const [domains, setDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [autoEnabled, setAutoEnabled] = useState(true);

  useEffect(() => {
    (async () => {
      const key = await getStorage('apiKey') || '';
      setApiKey(key);
      setShowApiKey(!key);
      const p = await getStorage('preferences');
      setPreferences(p);
      const { min, max } = parseSalary(p.salaryRange);
      setSalaryMin(min);
      setSalaryMax(max);
      setDomains(await getStorage('autoInterpretDomains'));
      setAutoEnabled(await getStorage('autoInterpretEnabled'));
    })();
  }, []);

  const saveApiKey = async () => { await setStorage('apiKey', apiKey); setSaved(true); setShowApiKey(false); setTimeout(() => setSaved(false), 2000); };

  const savePreferences = async () => { await setStorage('preferences', preferences); setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const handleSalaryChange = (min: string, max: string) => {
    setSalaryMin(min);
    setSalaryMax(max);
    setPreferences(prev => ({ ...prev, salaryRange: `${min}-${max}` }));
  };

  const addDomain = async () => {
    if (!newDomain.trim()) return;
    const updated = [...domains, newDomain.trim()];
    setDomains(updated);
    setNewDomain('');
    await setStorage('autoInterpretDomains', updated);
  };

  const removeDomain = async (d: string) => {
    const updated = domains.filter(x => x !== d);
    setDomains(updated);
    await setStorage('autoInterpretDomains', updated);
  };

  const toggleAuto = async () => { const v = !autoEnabled; setAutoEnabled(v); await setStorage('autoInterpretEnabled', v); };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ margin: '0 0 16px', fontSize: 18 }}>设置</h2>

      {/* API Key */}
      <section style={sectionStyle}>
        <h3 style={headingStyle}>DeepSeek API Key</h3>
        {showApiKey ? (
          <>
            <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)}
              placeholder="sk-..." style={inputStyle} autoFocus />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={saveApiKey} style={btnStyle}>{saved ? '已保存' : '保存'}</button>
              <button onClick={() => setShowApiKey(false)} style={{ ...btnStyle, background: '#fff', color: '#666', border: '1px solid #ddd' }}>取消</button>
            </div>
          </>
        ) : (
          <div onClick={() => setShowApiKey(true)}
            style={{ padding: '8px 10px', background: '#f8f9fa', border: '1px dashed #ddd', borderRadius: 6, cursor: 'pointer', fontSize: 13, color: '#999' }}>
            {apiKey ? '••••••••（点击修改）' : '点击设置 API Key'}
          </div>
        )}
      </section>

      {/* Job Preferences */}
      <section style={sectionStyle}>
        <h3 style={headingStyle}>求职偏好</h3>

        <label style={labelStyle}>期望城市</label>
        <CitySelector selected={preferences.cities} onChange={cities => setPreferences({ ...preferences, cities })} />

        <label style={{ ...labelStyle, marginTop: 16 }}>薪资范围</label>
        <SalaryPicker min={salaryMin} max={salaryMax} onChange={handleSalaryChange} />

        <label style={labelStyle}>意向岗位（逗号分隔）</label>
        <input value={preferences.targetRoles.join(',')} onChange={e => setPreferences({ ...preferences, targetRoles: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
          placeholder="前端开发,大数据开发" style={inputStyle} />

        <label style={labelStyle}>工作模式</label>
        <select value={preferences.workMode} onChange={e => setPreferences({ ...preferences, workMode: e.target.value })} style={inputStyle}>
          <option value="">不限</option>
          <option value="remote">远程</option>
          <option value="onsite">线下</option>
          <option value="hybrid">混合</option>
        </select>
        <button onClick={savePreferences} style={btnStyle}>{saved ? '已保存' : '保存偏好'}</button>
      </section>

      {/* Auto Interpret Domains */}
      <section style={sectionStyle}>
        <h3 style={headingStyle}>自动解读</h3>
        <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" checked={autoEnabled} onChange={toggleAuto} />
          在招聘网站选中文本时自动解读
        </label>
        <div style={{ marginTop: 8 }}>
          {domains.map(d => (
            <span key={d} style={{ display: 'inline-block', background: '#e8e8ff', padding: '2px 8px', borderRadius: 4, margin: '0 4px 4px 0', fontSize: 12 }}>
              {d} <button onClick={() => removeDomain(d)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 12 }}>×</button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input value={newDomain} onChange={e => setNewDomain(e.target.value)} placeholder="添加域名,如 zhipin.com" style={inputStyle} />
          <button onClick={addDomain} style={btnStyle}>添加</button>
        </div>
      </section>

      <TokenUsage />
    </div>
  );
}

const sectionStyle: React.CSSProperties = { marginBottom: 20, padding: 12, background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0' };
const headingStyle: React.CSSProperties = { margin: '0 0 8px', fontSize: 14, color: '#4f46e5' };
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#666', marginTop: 8, marginBottom: 2 };
const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 6, fontSize: 13, boxSizing: 'border-box', marginBottom: 4 };
const btnStyle: React.CSSProperties = { marginTop: 8, padding: '8px 16px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 };
