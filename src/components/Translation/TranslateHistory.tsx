import { useState, useEffect } from 'react';
import { getStorage, setStorage } from '../../lib/storage';
import type { TranslationRecord } from '../../types';

interface Props { onBack: () => void; }

export default function TranslateHistory({ onBack }: Props) {
  const [records, setRecords] = useState<TranslationRecord[]>([]);

  useEffect(() => { (async () => setRecords(await getStorage('translationHistory')))(); }, []);

  const handleDelete = async (id: string) => {
    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    await setStorage('translationHistory', updated);
  };

  const handleClear = async () => { setRecords([]); await setStorage('translationHistory', []); };

  const typeLabel: Record<string, string> = { fullPage: '整页翻译', interpret: '解读', bidirectional: '双向翻译' };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <button onClick={onBack} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 16 }}>← 返回</button>
        <button onClick={handleClear} style={{ border: 'none', background: 'none', color: '#e53e3e', cursor: 'pointer', fontSize: 12 }}>清空</button>
      </div>
      {records.length === 0 ? (
        <p style={{ color: '#999', textAlign: 'center', marginTop: 40 }}>暂无翻译记录</p>
      ) : (
        records.reverse().map(r => (
          <div key={r.id} style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, padding: 12, marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, background: '#e8e8ff', padding: '1px 6px', borderRadius: 4 }}>{typeLabel[r.type]}</span>
              <span style={{ fontSize: 11, color: '#999' }}>{new Date(r.createdAt).toLocaleString('zh-CN')}</span>
            </div>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0' }}>{r.source.slice(0, 100)}</p>
            <p style={{ fontSize: 13, margin: 0, lineHeight: 1.5, maxHeight: 120, overflow: 'hidden' }}>{r.result.slice(0, 300)}</p>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={() => navigator.clipboard.writeText(r.result)}
                style={{ padding: '2px 10px', fontSize: 11, border: '1px solid #ddd', borderRadius: 4, background: '#fff', cursor: 'pointer' }}>复制</button>
              <button onClick={() => handleDelete(r.id)}
                style={{ padding: '2px 10px', fontSize: 11, border: '1px solid #ddd', borderRadius: 4, background: '#fff', color: '#e53e3e', cursor: 'pointer' }}>删除</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
