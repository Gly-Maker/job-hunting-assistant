import { useState, useEffect } from 'react';
import { getStorage } from '../../lib/storage';

export default function TokenUsage() {
  const [usage, setUsage] = useState({ today: 0, total: 0 });

  useEffect(() => {
    (async () => setUsage(await getStorage('tokenUsage')))();
  }, []);

  return (
    <section style={{ padding: 12, background: '#fff', borderRadius: 8, border: '1px solid #e0e0e0' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 14, color: '#4f46e5' }}>API 用量</h3>
      <p style={{ fontSize: 12, color: '#666', margin: 2 }}>今日消耗：{usage.today.toLocaleString()} tokens</p>
      <p style={{ fontSize: 12, color: '#666', margin: 2 }}>累计消耗：{usage.total.toLocaleString()} tokens</p>
      <p style={{ fontSize: 11, color: '#999', margin: '4px 0 0' }}>估算值，DeepSeek 约 ¥1/百万 tokens</p>
    </section>
  );
}
