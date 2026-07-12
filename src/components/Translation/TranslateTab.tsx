import { useState } from 'react';
import FullPageTranslate from './FullPageTranslate';
import SelectionInterpret from './SelectionInterpret';
import BidirectionalTrans from './BidirectionalTrans';
import TranslateHistory from './TranslateHistory';

type Mode = 'fullPage' | 'interpret' | 'bidirectional';

export default function TranslateTab() {
  const [mode, setMode] = useState<Mode>('fullPage');
  const [showHistory, setShowHistory] = useState(false);

  if (showHistory) return <TranslateHistory onBack={() => setShowHistory(false)} />;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>翻译</h2>
        <button onClick={() => setShowHistory(true)}
          style={{ padding: '4px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 12 }}>
          历史
        </button>
      </div>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', background: '#eee', borderRadius: 8, padding: 3, marginBottom: 16 }}>
        {(['fullPage', 'interpret', 'bidirectional'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            style={{
              flex: 1, padding: '8px 0', border: 'none', borderRadius: 6,
              background: mode === m ? '#fff' : 'transparent',
              fontWeight: mode === m ? 600 : 400, cursor: 'pointer', fontSize: 12,
              boxShadow: mode === m ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}>
            {{ fullPage: '整页翻译', interpret: '选中解读', bidirectional: '双向翻译' }[m]}
          </button>
        ))}
      </div>

      {mode === 'fullPage' && <FullPageTranslate />}
      {mode === 'interpret' && <SelectionInterpret />}
      {mode === 'bidirectional' && <BidirectionalTrans />}
    </div>
  );
}
