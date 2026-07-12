import React from 'react';
import type { ResumeTemplate } from '../types';

export const TEMPLATES: ResumeTemplate[] = [
  {
    id: 'single1',
    name: '经典居中',
    description: '姓名居中显示，信息排列整齐，适合传统行业',
    layout: 'single',
  },
  {
    id: 'single2',
    name: '简洁左对齐',
    description: '左对齐排版，用横线分隔模块，清晰利落',
    layout: 'single',
  },
  {
    id: 'single3',
    name: '现代色块',
    description: '彩色模块标题，紧凑排版，适合互联网行业',
    layout: 'single',
  },
  {
    id: 'twoColumn',
    name: '侧栏双栏',
    description: '左侧个人信息与技能，右侧经历与教育',
    layout: 'twoColumn',
  },
  {
    id: 'split',
    name: '左右分栏',
    description: '左右均分，左边教育背景，右边工作经历',
    layout: 'split',
  },
];

// Mini preview renderer for template picker
export function renderTemplatePreview(templateId: string): React.CSSProperties {
  const base: React.CSSProperties = {
    width: '100%',
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    fontSize: 8,
    fontFamily: 'sans-serif',
    background: '#fff',
    border: '2px solid #e0e0e0',
  };

  return base;
}

// Get template-specific preview content as JSX
export function getTemplatePreviewContent(templateId: string) {
  switch (templateId) {
    case 'single1':
      return (
        <div style={{ textAlign: 'center', padding: '8px 12px', fontSize: 7 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 2 }}>张三</div>
          <div style={{ color: '#666', marginBottom: 4 }}>📞 138-0000-0000 | ✉️ zhangsan@email.com | 📍 北京</div>
          <div style={{ height: 1, background: '#333', margin: '4px 0' }} />
          <div style={{ textAlign: 'left', marginTop: 4 }}>
            <div style={{ fontWeight: 700, fontSize: 9, marginBottom: 2 }}>教育背景</div>
            <div style={{ marginBottom: 1 }}>北京大学 · 计算机科学 · 本科 · 2020-2024</div>
            <div style={{ fontWeight: 700, fontSize: 9, margin: '4px 0 2px' }}>实习经历</div>
            <div style={{ marginBottom: 1 }}>字节跳动 · 前端开发实习生 · 2023.06-2023.09</div>
            <div style={{ fontWeight: 700, fontSize: 9, margin: '4px 0 2px' }}>项目经历</div>
            <div style={{ marginBottom: 1 }}>电商平台重构 · 前端负责人</div>
            <div style={{ fontWeight: 700, fontSize: 9, margin: '4px 0 2px' }}>技能</div>
            <div>React, TypeScript, Python, SQL</div>
          </div>
        </div>
      );
    case 'single2':
      return (
        <div style={{ padding: '8px 12px', fontSize: 7 }}>
          <div style={{ fontSize: 12, fontWeight: 700 }}>张三</div>
          <div style={{ color: '#666', fontSize: 6, marginBottom: 4 }}>138-0000-0000 | zhangsan@email.com | 北京</div>
          <div style={{ borderTop: '2px solid #333', paddingTop: 3, marginTop: 3 }}>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>教育背景</div>
            <div>北京大学 · 计算机科学 · 本科 · 2020-2024</div>
          </div>
          <div style={{ borderTop: '1px solid #ccc', paddingTop: 3, marginTop: 3 }}>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>实习经历</div>
            <div>字节跳动 · 前端开发实习生 · 2023.06-2023.09</div>
          </div>
          <div style={{ borderTop: '1px solid #ccc', paddingTop: 3, marginTop: 3 }}>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>项目经历</div>
            <div>电商平台重构 · 前端负责人</div>
          </div>
          <div style={{ borderTop: '1px solid #ccc', paddingTop: 3, marginTop: 3 }}>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>技能</div>
            <div>React, TypeScript, Python, SQL</div>
          </div>
        </div>
      );
    case 'single3':
      return (
        <div style={{ padding: '6px 10px', fontSize: 7 }}>
          <div style={{ background: '#4f46e5', color: '#fff', padding: '6px 10px', margin: '-6px -10px 6px' }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>张三</div>
            <div style={{ fontSize: 6, opacity: 0.9 }}>138-0000-0000 | zhangsan@email.com | 北京</div>
          </div>
          <div style={{ marginBottom: 3 }}>
            <span style={{ background: '#e8e8ff', color: '#4f46e5', padding: '1px 6px', borderRadius: 2, fontWeight: 700 }}>教育背景</span>
            <div style={{ marginTop: 1 }}>北京大学 · 计算机科学 · 本科 · 2020-2024</div>
          </div>
          <div style={{ marginBottom: 3 }}>
            <span style={{ background: '#e8e8ff', color: '#4f46e5', padding: '1px 6px', borderRadius: 2, fontWeight: 700 }}>实习经历</span>
            <div style={{ marginTop: 1 }}>字节跳动 · 前端开发实习生 · 2023.06-2023.09</div>
          </div>
          <div style={{ marginBottom: 3 }}>
            <span style={{ background: '#e8e8ff', color: '#4f46e5', padding: '1px 6px', borderRadius: 2, fontWeight: 700 }}>项目经历</span>
            <div style={{ marginTop: 1 }}>电商平台重构 · 前端负责人</div>
          </div>
          <div style={{ marginBottom: 3 }}>
            <span style={{ background: '#e8e8ff', color: '#4f46e5', padding: '1px 6px', borderRadius: 2, fontWeight: 700 }}>技能</span>
            <div style={{ marginTop: 1 }}>React, TypeScript, Python, SQL</div>
          </div>
        </div>
      );
    case 'twoColumn':
      return (
        <div style={{ display: 'flex', height: '100%', fontSize: 7 }}>
          <div style={{ width: '35%', background: '#2d3748', color: '#fff', padding: '6px 5px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 6 }}>张三</div>
            <div style={{ fontSize: 6, marginBottom: 1, opacity: 0.8 }}>📞 138-0000-0000</div>
            <div style={{ fontSize: 6, marginBottom: 1, opacity: 0.8 }}>✉️ zhangsan@email.com</div>
            <div style={{ fontSize: 6, marginBottom: 6, opacity: 0.8 }}>📍 北京</div>
            <div style={{ borderTop: '1px solid #4a5568', paddingTop: 4 }}>
              <div style={{ fontWeight: 700, fontSize: 8, marginBottom: 2 }}>技能</div>
              <div style={{ fontSize: 6 }}>React, TS, Python</div>
            </div>
          </div>
          <div style={{ flex: 1, padding: '4px 5px' }}>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>教育</div>
            <div style={{ fontSize: 6, marginBottom: 3 }}>北京大学 · 计算机 · 2020-2024</div>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>经历</div>
            <div style={{ fontSize: 6, marginBottom: 2 }}>字节跳动 · 前端实习 · 2023</div>
            <div style={{ fontWeight: 700, marginBottom: 1 }}>项目</div>
            <div style={{ fontSize: 6 }}>电商平台重构</div>
          </div>
        </div>
      );
    case 'split':
      return (
        <div style={{ display: 'flex', height: '100%', fontSize: 7 }}>
          <div style={{ flex: 1, borderRight: '1px solid #ddd', padding: '8px 6px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>张三</div>
            <div style={{ fontSize: 6, color: '#666', marginBottom: 4 }}>138-0000-0000<br/>zhangsan@email.com<br/>北京</div>
            <div style={{ fontWeight: 700, marginBottom: 2, borderBottom: '1px solid #333' }}>教育背景</div>
            <div style={{ fontSize: 6, marginBottom: 1 }}>北京大学</div>
            <div style={{ fontSize: 6, color: '#666', marginBottom: 3 }}>计算机科学 · 本科 · 2020-2024</div>
            <div style={{ fontWeight: 700, marginBottom: 2, borderBottom: '1px solid #333' }}>技能</div>
            <div style={{ fontSize: 6 }}>React, TypeScript, Python, SQL</div>
          </div>
          <div style={{ flex: 1, padding: '8px 6px' }}>
            <div style={{ fontWeight: 700, marginBottom: 2, borderBottom: '1px solid #333' }}>实习经历</div>
            <div style={{ fontSize: 6, marginBottom: 1 }}>字节跳动</div>
            <div style={{ fontSize: 6, color: '#666', marginBottom: 3 }}>前端开发实习生 · 2023.06-09</div>
            <div style={{ fontWeight: 700, marginBottom: 2, borderBottom: '1px solid #333' }}>项目经历</div>
            <div style={{ fontSize: 6, marginBottom: 1 }}>电商平台重构</div>
            <div style={{ fontSize: 6, color: '#666' }}>前端负责人</div>
          </div>
        </div>
      );
    default:
      return <div style={{ padding: 12, fontSize: 10, color: '#999', textAlign: 'center' }}>模板预览</div>;
  }
}
