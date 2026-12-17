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

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });
}

function nextPaintFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export async function captureCleanPng(element: HTMLElement, pixelRatio = 2): Promise<string> {
  const width = element.offsetWidth || element.scrollWidth;
  const height = Math.max(element.offsetHeight, element.scrollHeight);

  return toPng(element, {
    pixelRatio,
    backgroundColor: '#ffffff',
    cacheBust: true,
    width,
    height,
    filter: (node) => {
      if (node instanceof HTMLElement && node.classList.contains('no-print')) {
        return false;
      }
      return true;
    },
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      boxShadow: 'none',
      outline: 'none',
    },
  });
}

async function convertDataUrlToGrayscale(dataUrl: string): Promise<string> {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
    d[i] = lum;
    d[i + 1] = lum;
    d[i + 2] = lum;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

export interface PdfExportOptions {
  marginMm?: number;
  grayscale?: boolean;
  customFormatMm?: { width: number; height: number };
}

export async function exportElementsToPdf(
  elements: HTMLElement[],
  filename: string,
  orientation: 'portrait' | 'landscape' = 'portrait',
  format: 'a4' | 'a3' | 'a5' = 'a4',
  options?: PdfExportOptions
) {
  if (elements.length === 0) return;
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();

  const pdfFormat: 'a4' | 'a3' | 'a5' | [number, number] = options?.customFormatMm
    ? [options.customFormatMm.width, options.customFormatMm.height]
    : format;
  const pdfOrientation = options?.customFormatMm
    ? options.customFormatMm.width > options.customFormatMm.height
      ? 'landscape'
      : 'portrait'
    : orientation;

  const pdf = new jsPDF({ orientation: pdfOrientation, unit: 'mm', format: pdfFormat });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = options?.marginMm ?? 0;
  const availW = pageWidth - margin * 2;
  const availH = pageHeight - margin * 2;

  document.documentElement.classList.add('exporting-pdf');
  try {
    await nextPaintFrames();

    let firstPageWritten = false;
    for (let i = 0; i < elements.length; i++) {
      const rawUrl = await captureCleanPng(elements[i]);
      const dataUrl = options?.grayscale ? await convertDataUrlToGrayscale(rawUrl) : rawUrl;
      const img = await loadImage(dataUrl);
      const scaledHeightMm = (img.height * availW) / Math.max(1, img.width);

      if (scaledHeightMm <= availH * 1.02) {
        if (firstPageWritten) pdf.addPage();
        firstPageWritten = true;

        const fitScale = Math.min(availW / img.width, availH / img.height);
        const drawW = img.width * fitScale;
        const drawH = img.height * fitScale;
        const offsetX = margin + (availW - drawW) / 2;
        const offsetY =
          orientation === 'landscape' && drawH < availH * 0.96
            ? margin + (availH - drawH) / 2
            : margin;

        pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, drawW, drawH);
      } else {
        const pxPerMm = img.width / availW;
        const sliceHeightPx = Math.max(120, Math.floor(availH * pxPerMm));
        let offsetY = 0;

        while (offsetY < img.height) {
          if (firstPageWritten) pdf.addPage();
          firstPageWritten = true;

          const chunkH = Math.min(sliceHeightPx, img.height - offsetY);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = img.width;
          sliceCanvas.height = chunkH;
          const ctx = sliceCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
            ctx.drawImage(img, 0, offsetY, img.width, chunkH, 0, 0, img.width, chunkH);
          }

          const sliceDataUrl = sliceCanvas.toDataURL('image/png');
          const chunkDrawH = chunkH / pxPerMm;
          pdf.addImage(sliceDataUrl, 'PNG', margin, margin, availW, chunkDrawH);
          offsetY += chunkH;
        }
      }
    }

    pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
  } finally {
    document.documentElement.classList.remove('exporting-pdf');
  }
}

export async function exportElementToPng(element: HTMLElement, filename: string) {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();

  document.documentElement.classList.add('exporting-pdf');
  try {
    await nextPaintFrames();
    const dataUrl = await captureCleanPng(element);
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    downloadBlob(blob, filename.endsWith('.png') ? filename : `${filename}.png`);
  } finally {
    document.documentElement.classList.remove('exporting-pdf');
  }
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
