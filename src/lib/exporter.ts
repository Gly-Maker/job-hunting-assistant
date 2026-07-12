import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { jsPDF } from 'jspdf';

export async function exportWord(title: string, content: string): Promise<void> {
  const paragraphs = content.split('\n').filter(Boolean).map((line) => {
    const isHeading = line.length < 40 && !line.startsWith(' ') && !line.startsWith('·');
    return new Paragraph({
      heading: isHeading ? HeadingLevel.HEADING_2 : undefined,
      children: [new TextRun({ text: line, size: isHeading ? 28 : 22 })],
      spacing: { after: 120 },
    });
  });

  const doc = new Document({ sections: [{ children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  await downloadBlob(blob, `${title}.docx`);
}

export function exportPdf(title: string, content: string): void {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  pdf.setFont('Helvetica');
  pdf.setFontSize(11);

  const lines = pdf.splitTextToSize(content, 480);
  const margin = 60;
  let y = margin;

  lines.forEach((line: string) => {
    if (y > 780) {
      pdf.addPage();
      y = margin;
    }
    pdf.text(line, margin, y);
    y += 16;
  });

  pdf.save(`${title}.pdf`);
}

async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
