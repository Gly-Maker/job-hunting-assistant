import type { TabId } from '../App';
import styles from './TabBar.module.css';

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'translate', label: '翻译', icon: '🔤' },
  { id: 'resume', label: '简历', icon: '📄' },
  { id: 'communicate', label: '沟通', icon: '💬' },
  { id: 'settings', label: '设置', icon: '⚙️' },
];

export default function TabBar({ active, onChange }: Props) {
  return (
    <nav className={styles.bar}>
      {tabs.map(t => (
        <button
          key={t.id}
          className={`${styles.tab} ${active === t.id ? styles.active : ''}`}
          onClick={() => onChange(t.id)}
        >
          <span className={styles.icon}>{t.icon}</span>
          <span className={styles.label}>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
