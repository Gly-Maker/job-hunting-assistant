import { useState } from 'react';
import AutoReply from './AutoReply';
import PhraseLibrary from './PhraseLibrary';
import Polish from './Polish';
import Greeting from './Greeting';

type SubTab = 'reply' | 'greeting' | 'phrases' | 'polish';

export default function CommunicateTab() {
  const [subTab, setSubTab] = useState<SubTab>('reply');

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ margin: '0 0 12px', fontSize: 18 }}>沟通</h2>

      <div style={{ display: 'flex', background: '#eee', borderRadius: 8, padding: 3, marginBottom: 16 }}>
        {(['reply', 'greeting', 'phrases', 'polish'] as const).map(s => (
          <button key={s} onClick={() => setSubTab(s)}
            style={{
              flex: 1, padding: '8px 0', border: 'none', borderRadius: 6,
              background: subTab === s ? '#fff' : 'transparent',
              fontWeight: subTab === s ? 600 : 400, cursor: 'pointer', fontSize: 11,
              boxShadow: subTab === s ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
            }}>
            {{ reply: '自动回复', greeting: '招呼语', phrases: '话术库', polish: '润色' }[s]}
          </button>
        ))}
      </div>

      {subTab === 'reply' && <AutoReply />}
      {subTab === 'greeting' && <Greeting />}
      {subTab === 'phrases' && <PhraseLibrary />}
      {subTab === 'polish' && <Polish />}
    </div>
  );
}
