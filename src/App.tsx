import { useState } from 'react';
import TabBar from './components/TabBar';
import TranslateTab from './components/Translation/TranslateTab';
import ResumeTab from './components/Resume/ResumeTab';
import CommunicateTab from './components/Communication/CommunicateTab';
import SettingsTab from './components/Settings/SettingsTab';
import styles from './App.module.css';

export type TabId = 'translate' | 'resume' | 'communicate' | 'settings';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('translate');

  const renderTab = () => {
    switch (activeTab) {
      case 'translate': return <TranslateTab />;
      case 'resume': return <ResumeTab />;
      case 'communicate': return <CommunicateTab />;
      case 'settings': return <SettingsTab />;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>{renderTab()}</div>
      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
