import { useState } from 'react';
import { setStorage } from '../../lib/storage';
import type { JobPreferences } from '../../types';
import CitySelector from '../shared/CitySelector';
import SalaryPicker from '../shared/SalaryPicker';

export default function PreferencesForm({ onDone }: { onDone: () => void }) {
  const [prefs, setPrefs] = useState<JobPreferences>({ cities: [], salaryRange: '8K-20K', targetRoles: [], workMode: '' });
  const [salaryMin, setSalaryMin] = useState('8K');
  const [salaryMax, setSalaryMax] = useState('20K');

  const handleSalaryChange = (min: string, max: string) => {
    setSalaryMin(min);
    setSalaryMax(max);
    setPrefs(prev => ({ ...prev, salaryRange: `${min}-${max}` }));
  };

  const handleSubmit = async () => {
    await setStorage('preferences', prefs);
    onDone();
  };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ margin: '0 0 4px', fontSize: 18 }}>设置求职偏好</h2>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 16 }}>这些信息会帮助AI更好地为你优化简历和生成回复。</p>

      <label style={labelStyle}>期望城市</label>
      <CitySelector selected={prefs.cities} onChange={cities => setPrefs({ ...prefs, cities })} />

      <label style={{ ...labelStyle, marginTop: 16 }}>薪资范围</label>
      <SalaryPicker min={salaryMin} max={salaryMax} onChange={handleSalaryChange} />

      <label style={{ ...labelStyle, marginTop: 16 }}>意向岗位（逗号分隔）</label>
      <input value={prefs.targetRoles.join(',')} onChange={e => setPrefs({ ...prefs, targetRoles: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
        placeholder="前端开发,大数据开发" style={inputStyle} />

      <label style={labelStyle}>工作模式</label>
      <select value={prefs.workMode} onChange={e => setPrefs({ ...prefs, workMode: e.target.value })} style={inputStyle}>
        <option value="">不限</option>
        <option value="remote">远程</option>
        <option value="onsite">线下</option>
        <option value="hybrid">混合</option>
      </select>

      <button onClick={handleSubmit}
        style={{ marginTop: 16, padding: '12px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>
        确认
      </button>
    </div>
  );
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: '#666', marginTop: 10, marginBottom: 4 };
const inputStyle: React.CSSProperties = { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: 8, fontSize: 13, boxSizing: 'border-box' };
