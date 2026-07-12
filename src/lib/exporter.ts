import {
  Document, Packer, Paragraph, TextRun,
  AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle,
} from 'docx';
import { jsPDF } from 'jspdf';
import type { ResumeStructured } from '../types';

// ============================================================
// Helpers
// ============================================================

async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function wp(text: string, opts?: { bold?: boolean; size?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; color?: string; spacing?: number }): Paragraph {
  return new Paragraph({
    alignment: opts?.align,
    spacing: { after: opts?.spacing ?? 80, before: 0 },
    children: [new TextRun({ text, bold: opts?.bold, size: opts?.size ?? 22, color: opts?.color })],
  });
}

function sectionHr(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 60, before: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: '999999' } },
    children: [new TextRun({ text, bold: true, size: 26 })],
  });
}

function wbullet(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 40 },
    children: [new TextRun({ text: `· ${text}`, size: 22 })],
  });
}

// Single column layout — used by single1, single2, single3
function singleColumnDoc(d: ResumeStructured): Document {
  const children: Paragraph[] = [];

  children.push(wp(d.personal.name, { bold: true, size: 36, align: AlignmentType.CENTER }));
  const contact = [d.personal.phone, d.personal.email, d.personal.city].filter(Boolean).join(' | ');
  children.push(wp(contact, { size: 20, align: AlignmentType.CENTER, color: '666666', spacing: 120 }));

  if (d.education.length) {
    children.push(sectionHr('教育背景'));
    for (const e of d.education) {
      children.push(wp(`${e.school} · ${e.major} · ${e.degree} · ${e.start}-${e.end}`, { bold: true }));
      if (e.description) children.push(wbullet(e.description));
    }
  }
  if (d.experience.length) {
    children.push(sectionHr('工作/实习经历'));
    for (const e of d.experience) {
      children.push(wp(`${e.company} · ${e.role} · ${e.start}-${e.end}`, { bold: true }));
      if (e.description) children.push(wbullet(e.description));
    }
  }
  if (d.projects.length) {
    children.push(sectionHr('项目经历'));
    for (const pj of d.projects) {
      children.push(wp(`${pj.name} · ${pj.role}`, { bold: true }));
      if (pj.description) children.push(wbullet(pj.description));
    }
  }
  if (d.skills.length) {
    children.push(sectionHr('技能'));
    children.push(wp(d.skills.join('、'), { size: 22 }));
  }

  return new Document({ sections: [{ children }] });
}

// Two column layout — left sidebar (dark) + right content
function twoColumnDoc(d: ResumeStructured): Document {
  const left: Paragraph[] = [];
  left.push(wp(d.personal.name, { bold: true, size: 28, color: 'FFFFFF', spacing: 60 }));
  left.push(wp(d.personal.phone, { size: 18, color: 'CCCCCC', spacing: 30 }));
  left.push(wp(d.personal.email, { size: 18, color: 'CCCCCC', spacing: 30 }));
  left.push(wp(d.personal.city, { size: 18, color: 'CCCCCC', spacing: 120 }));
  if (d.skills.length) {
    left.push(wp('技能', { bold: true, size: 24, color: 'FFFFFF', spacing: 40 }));
    for (const s of d.skills) {
      left.push(new Paragraph({
        spacing: { after: 30 },
        children: [new TextRun({ text: `· ${s}`, size: 20, color: 'CCCCCC' })],
      }));
    }
  }

  const right: Paragraph[] = [];
  if (d.education.length) {
    right.push(sectionHr('教育背景'));
    for (const e of d.education) {
      right.push(wp(`${e.school} · ${e.major} · ${e.degree}`, { bold: true }));
      right.push(wp(`${e.start}-${e.end}`, { size: 20, color: '666666' }));
    }
  }
  if (d.experience.length) {
    right.push(sectionHr('工作/实习经历'));
    for (const e of d.experience) {
      right.push(wp(`${e.company} · ${e.role}`, { bold: true }));
      right.push(wp(`${e.start}-${e.end}`, { size: 20, color: '666666' }));
      if (e.description) right.push(wbullet(e.description));
    }
  }
  if (d.projects.length) {
    right.push(sectionHr('项目经历'));
    for (const pj of d.projects) {
      right.push(wp(pj.name, { bold: true }));
      if (pj.description) right.push(wbullet(pj.description));
    }
  }

  return new Document({
    sections: [{
      children: [new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [new TableRow({
          children: [
            new TableCell({
              width: { size: 32, type: WidthType.PERCENTAGE },
              shading: { fill: '2D3748' },
              children: left,
              margins: { top: 300, bottom: 100, left: 200, right: 200 },
            }),
            new TableCell({
              width: { size: 68, type: WidthType.PERCENTAGE },
              children: right,
              margins: { top: 300, bottom: 100, left: 300, right: 300 },
            }),
          ],
        })],
      })],
    }],
  });
}

// Split layout — left (personal+edu+skills) / right (exp+projects)
function splitColumnDoc(d: ResumeStructured): Document {
  const left: Paragraph[] = [];
  left.push(wp(d.personal.name, { bold: true, size: 32 }));
  left.push(wp([d.personal.phone, d.personal.email, d.personal.city].filter(Boolean).join(' · '), { size: 20, color: '666666', spacing: 160 }));
  if (d.education.length) {
    left.push(sectionHr('教育背景'));
    for (const e of d.education) {
      left.push(wp(e.school, { bold: true }));
      left.push(wp(`${e.major} · ${e.degree}`, { size: 20 }));
      left.push(wp(`${e.start}-${e.end}`, { size: 20, color: '666666' }));
    }
  }
  if (d.skills.length) {
    left.push(sectionHr('技能'));
    left.push(wp(d.skills.join('、'), { size: 22 }));
  }

  const right: Paragraph[] = [];
  if (d.experience.length) {
    right.push(sectionHr('工作/实习经历'));
    for (const e of d.experience) {
      right.push(wp(`${e.company} · ${e.role}`, { bold: true }));
      right.push(wp(`${e.start}-${e.end}`, { size: 20, color: '666666' }));
      if (e.description) right.push(wbullet(e.description));
    }
  }
  if (d.projects.length) {
    right.push(sectionHr('项目经历'));
    for (const pj of d.projects) {
      right.push(wp(pj.name, { bold: true }));
      if (pj.description) right.push(wbullet(pj.description));
    }
  }

  return new Document({
    sections: [{
      children: [new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: left,
              margins: { top: 300, bottom: 100, left: 300, right: 200 },
              borders: { right: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: right,
              margins: { top: 300, bottom: 100, left: 200, right: 300 },
            }),
          ],
        })],
      })],
    }],
  });
}

// ============================================================
// Public API
// ============================================================

export async function exportWordWithTemplate(templateId: string, data: ResumeStructured, filename: string): Promise<void> {
  let doc: Document;
  switch (templateId) {
    case 'twoColumn': doc = twoColumnDoc(data); break;
    case 'split': doc = splitColumnDoc(data); break;
    default: doc = singleColumnDoc(data); break;
  }
  const blob = await Packer.toBlob(doc);
  await downloadBlob(blob, `${filename}.docx`);
}

export function exportPdfWithTemplate(templateId: string, data: ResumeStructured, filename: string): void {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 50;
  const pageW = 595;
  let y = margin;

  const write = (text: string, opts?: { bold?: boolean; size?: number; color?: string; center?: boolean }) => {
    const fs = opts?.size ?? 11;
    pdf.setFontSize(fs);
    pdf.setFont('Helvetica', opts?.bold ? 'bold' : 'normal');
    pdf.setTextColor(opts?.color ?? '#1a1a2e');
    if (opts?.center) {
      pdf.text(text, pageW / 2, y, { align: 'center' });
    } else {
      pdf.text(text, margin, y);
    }
    y += fs * 1.6;
  };

  const sectionTitle = (title: string) => {
    y += 6;
    if (templateId === 'single3') {
      pdf.setFillColor(79, 70, 229);
      pdf.setTextColor('#ffffff');
      pdf.rect(margin, y - 2, pdf.getTextWidth(title) + 16, 16, 'F');
      pdf.text(title, margin + 8, y + 10);
      pdf.setTextColor('#1a1a2e');
    } else {
      pdf.setFontSize(14);
      pdf.setFont('Helvetica', 'bold');
      pdf.text(title, margin, y + 10);
      if (templateId === 'single2') {
        pdf.setDrawColor(150);
        pdf.line(margin, y + 14, pageW - margin, y + 14);
      }
    }
    y += 22;
  };

  // Header
  write(data.personal.name, { bold: true, size: 20, center: templateId === 'single1' });
  const contact = [data.personal.phone, data.personal.email, data.personal.city].filter(Boolean).join(' | ');
  write(contact, { size: 9, color: '#666666', center: templateId === 'single1' });
  y += 6;

  if (data.education.length) { sectionTitle('教育背景'); for (const e of data.education) { write(`${e.school} · ${e.major} · ${e.degree} · ${e.start}-${e.end}`, { bold: true, size: 10 }); if (e.description) write(e.description, { size: 10 }); } }
  if (data.experience.length) { sectionTitle('工作/实习经历'); for (const e of data.experience) { write(`${e.company} · ${e.role} · ${e.start}-${e.end}`, { bold: true, size: 10 }); if (e.description) write(e.description, { size: 10 }); } }
  if (data.projects.length) { sectionTitle('项目经历'); for (const pj of data.projects) { write(`${pj.name} · ${pj.role}`, { bold: true, size: 10 }); if (pj.description) write(pj.description, { size: 10 }); } }
  if (data.skills.length) { sectionTitle('技能'); write(data.skills.join('、'), { size: 10 }); }

  pdf.save(`${filename}.pdf`);
}

// Backward-compatible plain text export (no template)
export async function exportWord(title: string, content: string): Promise<void> {
  const paragraphs = content.split('\n').filter(Boolean).map(line =>
    new Paragraph({ children: [new TextRun({ text: line, size: 22 })], spacing: { after: 120 } })
  );
  const doc = new Document({ sections: [{ children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  await downloadBlob(blob, `${title}.docx`);
}

export function exportPdf(title: string, content: string): void {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  pdf.setFont('Helvetica');
  pdf.setFontSize(11);
  const lines = pdf.splitTextToSize(content, 480);
  let my = 60;
  for (const line of lines) {
    if (my > 780) { pdf.addPage(); my = 60; }
    pdf.text(line, 60, my);
    my += 16;
  }
  pdf.save(`${title}.pdf`);
}
