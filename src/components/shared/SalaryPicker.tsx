import { useRef, useEffect, useCallback } from 'react';

interface Props {
  min: string;
  max: string;
  onChange: (min: string, max: string) => void;
}

// 3K to 50K, step 0.5K
const OPTIONS: string[] = [];
for (let k = 3; k <= 50; k += 0.5) {
  OPTIONS.push(k % 1 === 0 ? `${k}K` : `${k.toFixed(1)}K`);
}

const ITEM_HEIGHT = 36;
const VISIBLE_COUNT = 5;

export default function SalaryPicker({ min, max, onChange }: Props) {
  const minIdx = OPTIONS.indexOf(min);
  const maxIdx = OPTIONS.indexOf(max);
  const minRef = useRef<HTMLDivElement>(null);
  const maxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (minRef.current && minIdx >= 0) {
      minRef.current.scrollTop = minIdx * ITEM_HEIGHT - ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2);
    }
  }, []);

  useEffect(() => {
    if (maxRef.current && maxIdx >= 0) {
      maxRef.current.scrollTop = maxIdx * ITEM_HEIGHT - ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2);
    }
  }, []);

  const handleScroll = useCallback((col: 'min' | 'max') => {
    const ref = col === 'min' ? minRef : maxRef;
    if (!ref.current) return;
    const scrollTop = ref.current.scrollTop;
    const idx = Math.round(scrollTop / ITEM_HEIGHT);
    const clamped = Math.max(0, Math.min(idx, OPTIONS.length - 1));
    if (col === 'min') {
      const newMin = OPTIONS[clamped];
      const newMaxIdx = OPTIONS.indexOf(max);
      if (clamped <= newMaxIdx) {
        onChange(newMin, max);
      } else {
        onChange(newMin, OPTIONS[clamped]);
      }
    } else {
      const newMax = OPTIONS[clamped];
      const newMinIdx = OPTIONS.indexOf(min);
      if (newMinIdx <= clamped) {
        onChange(min, newMax);
      } else {
        onChange(OPTIONS[clamped], newMax);
      }
    }
  }, [min, max, onChange]);

  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      {/* Min column */}
      <div style={{ flex: 1 }}>
        <div style={{ textAlign: 'center', fontSize: 11, color: '#999', marginBottom: 4 }}>最低薪资</div>
        <div
          ref={minRef}
          onScroll={() => handleScroll('min')}
          style={{
            height: ITEM_HEIGHT * VISIBLE_COUNT,
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: 8,
            scrollSnapType: 'y mandatory',
            background: '#fff',
          }}
        >
          <div style={{ height: ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2) }} />
          {OPTIONS.map((val, i) => (
            <div
              key={val}
              style={{
                height: ITEM_HEIGHT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: i === minIdx ? 16 : 13,
                fontWeight: i === minIdx ? 700 : 400,
                color: i === minIdx ? '#4f46e5' : '#999',
                scrollSnapAlign: 'start',
                cursor: 'pointer',
              }}
              onClick={() => {
                if (minRef.current) {
                  minRef.current.scrollTo({ top: i * ITEM_HEIGHT - ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2), behavior: 'smooth' });
                }
              }}
            >
              {val}
            </div>
          ))}
          <div style={{ height: ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2) }} />
        </div>
      </div>

      {/* Max column */}
      <div style={{ flex: 1 }}>
        <div style={{ textAlign: 'center', fontSize: 11, color: '#999', marginBottom: 4 }}>最高薪资</div>
        <div
          ref={maxRef}
          onScroll={() => handleScroll('max')}
          style={{
            height: ITEM_HEIGHT * VISIBLE_COUNT,
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: 8,
            scrollSnapType: 'y mandatory',
            background: '#fff',
          }}
        >
          <div style={{ height: ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2) }} />
          {OPTIONS.map((val, i) => (
            <div
              key={val}
              style={{
                height: ITEM_HEIGHT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: i === maxIdx ? 16 : 13,
                fontWeight: i === maxIdx ? 700 : 400,
                color: i === maxIdx ? '#4f46e5' : '#999',
                scrollSnapAlign: 'start',
                cursor: 'pointer',
              }}
              onClick={() => {
                if (maxRef.current) {
                  maxRef.current.scrollTo({ top: i * ITEM_HEIGHT - ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2), behavior: 'smooth' });
                }
              }}
            >
              {val}
            </div>
          ))}
          <div style={{ height: ITEM_HEIGHT * Math.floor(VISIBLE_COUNT / 2) }} />
        </div>
      </div>
    </div>
  );
}
