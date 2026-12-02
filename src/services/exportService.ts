import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import { Document as DocxDocument, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import { PresentationSlide, SpreadsheetSheet } from '../types/studio';
import { evaluateCell } from './formulaEngine';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportElementsToPdf(
  elements: HTMLElement[],
  filename: string,
  orientation: 'portrait' | 'landscape' = 'portrait',
  format: 'a4' | 'a3' | 'a5' = 'a4'
) {
  if (elements.length === 0) return;
  const pdf = new jsPDF({ orientation, unit: 'mm', format });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < elements.length; i++) {
    if (i > 0) pdf.addPage();
    const dataUrl = await toPng(elements[i], {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight);
  }

  pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export async function exportElementToPng(element: HTMLElement, filename: string) {
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  downloadBlob(blob, filename.endsWith('.png') ? filename : `${filename}.png`);
}

export interface DocxSectionBlock {
  heading?: string;
  paragraphs: string[];
}

export async function exportStructuredDocx(
  title: string,
  blocks: DocxSectionBlock[],
  filename: string
) {
  const children: Paragraph[] = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
      spacing: { after: 240 },
    }),
  ];

  for (const block of blocks) {
    if (block.heading) {
      children.push(
        new Paragraph({
          text: block.heading,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      );
    }
    for (const p of block.paragraphs) {
      if (!p.trim()) continue;
      children.push(
        new Paragraph({
          children: [new TextRun({ text: p, size: 22 })],
          spacing: { after: 120 },
        })
      );
    }
  }

  const doc = new DocxDocument({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, filename.endsWith('.docx') ? filename : `${filename}.docx`);
}

export function exportHtmlStringToDocx(title: string, htmlPages: string[], filename: string) {
  const parser = new DOMParser();
  const blocks: DocxSectionBlock[] = [];

  htmlPages.forEach((html, idx) => {
    const doc = parser.parseFromString(html, 'text/html');
    const paras: string[] = [];
    doc.body.querySelectorAll('h1, h2, h3, p, li, tr').forEach((el) => {
      const text = (el.textContent || '').trim();
      if (text) paras.push(text);
    });
    if (paras.length === 0 && doc.body.textContent?.trim()) {
      paras.push(doc.body.textContent.trim());
    }
    blocks.push({
      heading: htmlPages.length > 1 ? `Seite ${idx + 1}` : undefined,
      paragraphs: paras,
    });
  });

  return exportStructuredDocx(title, blocks, filename);
}

export function exportSpreadsheetToXlsx(sheets: SpreadsheetSheet[], filename: string) {
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const matrix: (string | number)[][] = [];
    for (let r = 0; r < sheet.rows; r++) {
      const rowArr: (string | number)[] = [];
      for (let c = 0; c < sheet.cols; c++) {
        const val = evaluateCell(`${r}:${c}`, sheet.cells);
        rowArr.push(val === undefined ? '' : val);
      }
      matrix.push(rowArr);
    }
    const ws = XLSX.utils.aoa_to_sheet(matrix);
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31) || 'Tabelle');
  }
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  downloadBlob(
    new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`
  );
}

export function exportSpreadsheetToCsv(sheet: SpreadsheetSheet, filename: string) {
  const lines: string[] = [];
  for (let r = 0; r < sheet.rows; r++) {
    const rowVals: string[] = [];
    let hasContent = false;
    for (let c = 0; c < sheet.cols; c++) {
      const val = evaluateCell(`${r}:${c}`, sheet.cells);
      const str = String(val ?? '');
      if (str) hasContent = true;
      rowVals.push(`"${str.replace(/"/g, '""')}"`);
    }
    if (hasContent || r < 5) lines.push(rowVals.join(';'));
  }
  const csv = '\uFEFF' + lines.join('\n');
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    filename.endsWith('.csv') ? filename : `${filename}.csv`
  );
}

export function exportArrayToCsv(headers: string[], rows: (string | number)[][], filename: string) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))];
  const csv = '\uFEFF' + lines.join('\n');
  downloadBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
    filename.endsWith('.csv') ? filename : `${filename}.csv`
  );
}

export async function exportPresentationToPptx(
  slides: PresentationSlide[],
  title: string,
  filename: string
) {
  const pptx = new PptxGenJS();
  pptx.title = title;
  pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 inches; canvas is 960 x 540 px

  for (const slideData of slides) {
    const slide = pptx.addSlide();
    const bgHex = slideData.background.replace('#', '');
    if (/^[0-9A-Fa-f]{6}$/.test(bgHex)) {
      slide.background = { color: bgHex };
    }

    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }

    for (const el of slideData.elements) {
      const x = (el.x / 960) * 10;
      const y = (el.y / 540) * 5.625;
      const w = Math.max(0.4, (el.width / 960) * 10);
      const h = Math.max(0.3, (el.height / 540) * 5.625);

      if (el.type === 'text' || el.type === 'formula') {
        const text = el.type === 'formula' ? `${el.content ? el.content + '\n' : ''}${el.latex || ''}` : el.content;
        slide.addText(text, {
          x,
          y,
          w,
          h,
          fontSize: el.fontSize ? Math.round(el.fontSize * 0.72) : 16,
          bold: el.fontWeight === 'bold',
          color: (el.textColor || '#0f172a').replace('#', ''),
          fill: el.bgColor && el.bgColor !== 'transparent' ? { color: el.bgColor.replace('#', '') } : undefined,
          align: el.align || 'left',
          valign: 'top',
        });
      } else if (el.type === 'shape') {
        const shapeType = el.shapeKind === 'circle' ? pptx.ShapeType.ellipse : pptx.ShapeType.rect;
        slide.addShape(shapeType, {
          x,
          y,
          w,
          h,
          fill: { color: (el.bgColor || '#eff6ff').replace('#', '') },
          line: { color: (el.borderColor || '#3b82f6').replace('#', ''), width: 1.5 },
        });
        if (el.content) {
          slide.addText(el.content, {
            x,
            y,
            w,
            h,
            fontSize: el.fontSize ? Math.round(el.fontSize * 0.72) : 14,
            color: (el.textColor || '#0f172a').replace('#', ''),
            align: el.align || 'center',
            valign: 'middle',
          });
        }
      } else if (el.type === 'image' && el.imageUrl) {
        slide.addImage({
          data: el.imageUrl,
          x,
          y,
          w,
          h,
        });
      } else if (el.type === 'table' && el.tableData) {
        const tableRows = el.tableData.map((row) => row.map((cell) => ({ text: cell })));
        slide.addTable(tableRows, { x, y, w, h, border: { pt: 1, color: 'CBD5E1' } });
      }
    }
  }

  await pptx.writeFile({ fileName: filename.endsWith('.pptx') ? filename : `${filename}.pptx` });
}
