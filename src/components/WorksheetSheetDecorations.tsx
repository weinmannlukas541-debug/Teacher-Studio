import React from 'react';
import { WorksheetProject } from '../types/studio';

export function formatSheetVariables(
  text: string | undefined,
  worksheet: WorksheetProject,
  pageNum: number,
  totalPoints: number
): string {
  if (!text) return '';
  const today = new Date().toLocaleDateString('de-DE');
  return text
    .replace(/\{\{DATUM\}\}/gi, today)
    .replace(/\{\{FACH\}\}/gi, worksheet.subject || '')
    .replace(/\{\{KLASSE\}\}/gi, worksheet.gradeLevel || '')
    .replace(/\{\{PUNKTE\}\}/gi, String(totalPoints))
    .replace(/\{\{SEITE\}\}/gi, `${pageNum}/${worksheet.pageCount}`);
}

export function getPagePatternStyle(pattern?: WorksheetProject['pagePattern']): React.CSSProperties {
  if (!pattern || pattern === 'blank') return {};
  if (pattern === 'grid5') {
    return {
      backgroundImage:
        'linear-gradient(to right, rgba(148,163,184,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.28) 1px, transparent 1px)',
      backgroundSize: '18.9px 18.9px',
    };
  }
  if (pattern === 'grid4') {
    return {
      backgroundImage:
        'linear-gradient(to right, rgba(148,163,184,0.26) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.26) 1px, transparent 1px)',
      backgroundSize: '15.1px 15.1px',
    };
  }
  if (pattern === 'millimeter') {
    return {
      backgroundImage:
        'linear-gradient(to right, rgba(14,165,233,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(14,165,233,0.18) 1px, transparent 1px), linear-gradient(to right, rgba(14,165,233,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(14,165,233,0.08) 1px, transparent 1px)',
      backgroundSize: '37.8px 37.8px, 37.8px 37.8px, 7.56px 7.56px, 7.56px 7.56px',
    };
  }
  if (pattern === 'lined') {
    return {
      backgroundImage: 'linear-gradient(to bottom, transparent 27px, rgba(148,163,184,0.34) 28px)',
      backgroundSize: '100% 28px',
    };
  }
  if (pattern === 'dots') {
    return {
      backgroundImage: 'radial-gradient(rgba(100,116,139,0.35) 1.2px, transparent 1.2px)',
      backgroundSize: '18px 18px',
    };
  }
  return {};
}

interface WorksheetSheetDecorationsProps {
  worksheet: WorksheetProject;
}

export const WorksheetSheetDecorations: React.FC<WorksheetSheetDecorationsProps> = ({ worksheet }) => {
  const border = worksheet.pageBorderStyle || 'none';
  const watermark = worksheet.watermarkText?.trim();

  return (
    <>
      {border === 'thin' && (
        <div className="pointer-events-none absolute inset-4 border border-slate-400/80" />
      )}
      {border === 'double' && (
        <>
          <div className="pointer-events-none absolute inset-4 border-2 border-slate-700" />
          <div className="pointer-events-none absolute inset-[21px] border border-slate-500" />
        </>
      )}
      {border === 'dashed' && (
        <div className="pointer-events-none absolute inset-4 border border-dashed border-slate-500" />
      )}
      {border === 'corners' && (
        <>
          <div className="pointer-events-none absolute left-4 top-4 h-7 w-7 border-l-2 border-t-2 border-slate-700" />
          <div className="pointer-events-none absolute right-4 top-4 h-7 w-7 border-r-2 border-t-2 border-slate-700" />
          <div className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 border-b-2 border-l-2 border-slate-700" />
          <div className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 border-b-2 border-r-2 border-slate-700" />
        </>
      )}

      {watermark && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="-rotate-35 select-none font-display text-6xl font-bold tracking-widest text-slate-900/[0.06]">
            {watermark}
          </div>
        </div>
      )}
    </>
  );
};
