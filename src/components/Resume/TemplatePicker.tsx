import { TEMPLATES, getTemplatePreviewContent } from '../../data/templates';

interface Props {
  selected: string;
  onSelect: (templateId: string) => void;
}

export default function TemplatePicker({ selected, onSelect }: Props) {
  return (
    <div style={{ marginBottom: 12 }}>
      <h3 style={{ fontSize: 13, margin: '0 0 8px', color: '#333' }}>选择简历模板</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {TEMPLATES.map(t => (
          <div
            key={t.id}
            onClick={() => onSelect(t.id)}
            style={{
              cursor: 'pointer',
              borderRadius: 10,
              border: selected === t.id ? '2px solid #4f46e5' : '2px solid #e0e0e0',
              background: selected === t.id ? '#f5f3ff' : '#fff',
              overflow: 'hidden',
              transition: 'border-color 0.15s',
            }}
          >
            <div style={{ padding: '8px 10px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                  <span style={{ fontSize: 11, color: '#999', marginLeft: 8 }}>{t.description}</span>
                </div>
                {selected === t.id && (
                  <span style={{ background: '#4f46e5', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✓</span>
                )}
              </div>
            </div>
            <div style={{ height: 200, margin: '6px 8px 8px', border: '1px solid #eee', borderRadius: 4, overflow: 'hidden', background: '#fff' }}>
              {getTemplatePreviewContent(t.id)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
