import { useState, useEffect } from 'react';
import { getStorage, setStorage } from '../../lib/storage';
import type { Phrase } from '../../types';

export default function PhraseLibrary() {
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [newText, setNewText] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  useEffect(() => { (async () => setPhrases(await getStorage('phraseLibrary')))(); }, []);

  const categories = [...new Set(phrases.map(p => p.category))];
  const filtered = activeCategory ? phrases.filter(p => p.category === activeCategory) : phrases;

  const handleAdd = async () => {
    if (!newCategory.trim() || !newText.trim()) return;
    const updated = [...phrases, { category: newCategory.trim(), text: newText.trim() }];
    setPhrases(updated);
    await setStorage('phraseLibrary', updated);
    setNewText('');
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>常用话术模板，点击即可复制。</p>

      <div style={{ display: 'flex', gap: 4, marginBottom: 12, flexWrap: 'wrap' }}>
        <button onClick={() => setActiveCategory('')}
          style={tagStyle(!activeCategory)}>全部</button>
        {categories.map(c => (
          <button key={c} onClick={() => setActiveCategory(c)}
            style={tagStyle(activeCategory === c)}>{c}</button>
        ))}
      </div>

      {filtered.map((p, i) => (
        <div key={i} onClick={() => navigator.clipboard.writeText(p.text)}
          style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 10, marginBottom: 8, cursor: 'pointer', fontSize: 13, lineHeight: 1.5 }}>
          <span style={{ fontSize: 10, background: '#e8e8ff', padding: '1px 6px', borderRadius: 4, marginRight: 6 }}>{p.category}</span>
          {p.text}
        </div>
      ))}

      <div style={{ marginTop: 16, padding: 12, background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8 }}>
        <h4 style={{ margin: '0 0 8px', fontSize: 13 }}>添加自定义话术</h4>
        <input value={newCategory} onChange={e => setNewCategory(e.target.value)}
          placeholder="分类,如 打招呼" style={inputStyle} />
        <textarea value={newText} onChange={e => setNewText(e.target.value)}
          placeholder="话术内容..." rows={2}
          style={{ ...inputStyle, resize: 'vertical', marginTop: 4 }} />
        <button onClick={handleAdd}
          style={{ marginTop: 8, padding: '8px 0', width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
          添加
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' };
const tagStyle = (active: boolean): React.CSSProperties => ({
  padding: '4px 10px', border: active ? '1px solid #4f46e5' : '1px solid #ddd', borderRadius: 14,
  background: active ? '#e8e8ff' : '#fff', color: active ? '#4f46e5' : '#666',
  cursor: 'pointer', fontSize: 11,
});
