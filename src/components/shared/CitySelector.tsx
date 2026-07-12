import { useState, useMemo } from 'react';
import { HOT_CITIES, ALL_CITIES } from '../../data/cities';

interface Props {
  selected: string[];
  onChange: (cities: string[]) => void;
}

export default function CitySelector({ selected, onChange }: Props) {
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggle = (city: string) => {
    if (selected.includes(city)) {
      onChange(selected.filter(c => c !== city));
    } else {
      onChange([...selected, city]);
    }
  };

  const remove = (city: string) => {
    onChange(selected.filter(c => c !== city));
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.trim().toLowerCase();
    const results: string[] = [];
    for (const city of [...HOT_CITIES]) {
      if (city.toLowerCase().includes(q) || city === search.trim()) results.push(city);
    }
    for (const group of ALL_CITIES) {
      for (const city of group.cities) {
        if (!results.includes(city) && (city.toLowerCase().includes(q) || city === search.trim())) {
          results.push(city);
        }
      }
    }
    return results.slice(0, 20);
  }, [search]);

  return (
    <div style={{ position: 'relative' }}>
      {/* Selected tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6, minHeight: 28 }}>
        {selected.length === 0 && <span style={{ fontSize: 12, color: '#999' }}>请选择城市</span>}
        {selected.map(c => (
          <span key={c} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, background: '#4f46e5', color: '#fff', padding: '2px 8px', borderRadius: 12, fontSize: 12 }}>
            {c}
            <button onClick={() => remove(c)} style={{ border: 'none', background: 'none', color: '#fff', cursor: 'pointer', fontSize: 14, padding: 0, lineHeight: 1 }}>×</button>
          </span>
        ))}
      </div>

      {/* Search input */}
      <input
        value={search}
        onChange={e => { setSearch(e.target.value); setDropdownOpen(true); }}
        onFocus={() => setDropdownOpen(true)}
        placeholder="搜索城市..."
        style={{ width: '100%', padding: '8px 10px', border: '1px solid #ddd', borderRadius: 6, fontSize: 13, boxSizing: 'border-box' }}
      />

      {/* Dropdown */}
      {dropdownOpen && (
        <>
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9 }} onClick={() => setDropdownOpen(false)} />
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
            background: '#fff', border: '1px solid #ddd', borderRadius: 8, maxHeight: 280, overflowY: 'auto',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginTop: 4,
          }}>
            {filtered ? (
              // Search results
              filtered.length === 0 ? (
                <p style={{ padding: 12, fontSize: 12, color: '#999', textAlign: 'center' }}>未找到匹配城市</p>
              ) : (
                filtered.map(c => (
                  <CityItem key={c} city={c} active={selected.includes(c)} onClick={() => toggle(c)} />
                ))
              )
            ) : (
              // Full list: hot first, then alphabetical
              <>
                <div style={{ padding: '6px 10px', fontSize: 11, color: '#999', fontWeight: 600 }}>热门城市</div>
                {HOT_CITIES.map(c => (
                  <CityItem key={c} city={c} active={selected.includes(c)} onClick={() => toggle(c)} />
                ))}
                <div style={{ borderTop: '1px solid #eee', margin: '4px 0' }} />
                {ALL_CITIES.map(group => (
                  <div key={group.letter}>
                    <div style={{ padding: '4px 10px', fontSize: 11, color: '#999', fontWeight: 600, background: '#f8f9fa' }}>{group.letter}</div>
                    {group.cities.map(c => (
                      <CityItem key={c} city={c} active={selected.includes(c)} onClick={() => toggle(c)} />
                    ))}
                  </div>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function CityItem({ city, active, onClick }: { city: string; active: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        padding: '6px 10px', cursor: 'pointer', fontSize: 13,
        background: active ? '#e8e8ff' : 'transparent',
        color: active ? '#4f46e5' : '#333',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}
    >
      {city}
      {active && <span style={{ fontSize: 12 }}>✓</span>}
    </div>
  );
}
