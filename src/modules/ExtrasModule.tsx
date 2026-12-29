import React, { useMemo, useState } from 'react';
import {
  Printer,
  Banknote,
  Square,
  Sparkles,
  Files,
  Scissors,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import {
  HOME_TEMPLATES,
  HomeTemplateId,
  renderHomeTemplateHtml,
} from '../data/extraPrintTemplates';
import {
  FAZBEAR_DOCS,
  FazbearAuditForm,
  FazbearDocId,
  renderFazbearAuditHtml,
} from '../data/fazbearAuditDocs';
import {
  NightGuardAppForm,
  renderNightGuardAppHtml,
} from '../data/nightGuardApplicationDoc';

type ExtrasTab = 'bills' | 'coins' | 'custom' | 'fazbearAudit' | 'nightGuardApp' | HomeTemplateId;
type BillLayout = 'grid8' | 'grid10' | 'fold4';
type CoinGridSize = 'large' | 'medium' | 'compact';

interface ExtrasModuleProps {
  inkSaver?: boolean;
}

const BILL_VALUES = [5, 10, 20, 50, 100, 200, 500];
const DEFAULT_MIX_BILLS = [5, 5, 10, 10, 20, 20, 50, 100, 200, 500];

const BILL_PASTEL: Record<number, string> = {
  5: '#e2e8f0',
  10: '#fee2e2',
  20: '#dbeafe',
  50: '#ffedd5',
  100: '#dcfce7',
  200: '#fef9c3',
  500: '#f3e8ff',
};

const COIN_DENOMS = [
  { id: '1ct', num: '1', unit: 'ct', tint: '#f3e3d3' },
  { id: '2ct', num: '2', unit: 'ct', tint: '#f3e3d3' },
  { id: '5ct', num: '5', unit: 'ct', tint: '#f3e3d3' },
  { id: '10ct', num: '10', unit: 'ct', tint: '#fef3c7' },
  { id: '20ct', num: '20', unit: 'ct', tint: '#fef3c7' },
  { id: '50ct', num: '50', unit: 'ct', tint: '#fef3c7' },
  { id: '1eur', num: '1', unit: '€', tint: '#e2e8f0' },
  { id: '2eur', num: '2', unit: '€', tint: '#fef9c3' },
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openPrintDoc(html: string, title: string) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html lang="de"><head><meta charset="utf-8"/><title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 8mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; background: #fff; }
  .ex-page { page-break-after: always; }
  .ex-page:last-child { page-break-after: auto; }
</style></head><body>${html}</body></html>`);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }
  }, 160);
}

function renderBillFace(
  valueText: string,
  unit: string,
  bankName: string,
  serial: string,
  bgHex: string,
  isBack: boolean
): string {
  const label = `${escapeHtml(valueText)} ${escapeHtml(unit)}`.trim();
  const shortVal = escapeHtml(valueText);
  return `
    <div class="bill" style="background:${bgHex}">
      <div class="bill-inner">
        <div class="corner tl">${label}</div>
        <div class="corner tr">${label}</div>
        <div class="corner bl">${shortVal}</div>
        <div class="corner br">${shortVal}</div>

        <svg class="guilloche" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="100" cy="50" rx="88" ry="38" fill="none" stroke="#0f172a" stroke-opacity="0.16" stroke-width="0.9"/>
          <ellipse cx="100" cy="50" rx="74" ry="31" fill="none" stroke="#0f172a" stroke-opacity="0.18" stroke-width="0.7" stroke-dasharray="3 2"/>
          <ellipse cx="100" cy="50" rx="60" ry="24" fill="none" stroke="#0f172a" stroke-opacity="0.14" stroke-width="0.7"/>
          <line x1="8" y1="18" x2="192" y2="18" stroke="#0f172a" stroke-opacity="0.12" stroke-width="0.6"/>
          <line x1="8" y1="82" x2="192" y2="82" stroke="#0f172a" stroke-opacity="0.12" stroke-width="0.6"/>
        </svg>

        <div class="center-wrap">
          <div class="bank-top">${escapeHtml(bankName)}</div>
          <div class="big-val">${shortVal}<span class="big-unit">${escapeHtml(unit)}</span></div>
          <div class="stamp">${isBack ? 'RÜCKSEITE · SPIELGELD' : 'SPIELGELD · KEIN ECHTES GELD'}</div>
        </div>

        <div class="serial">${escapeHtml(serial)}</div>
      </div>
    </div>
  `;
}

function renderBillsSheetHtml(
  items: { valueText: string; unit: string; color: string }[],
  layout: BillLayout,
  bankName: string,
  bw: boolean,
  showHint: boolean
): string {
  const isFold = layout === 'fold4';
  const count = layout === 'grid10' ? 10 : layout === 'grid8' ? 8 : 4;
  const rows = isFold ? 4 : count / 2;
  const billH = isFold ? '63mm' : layout === 'grid10' ? '50mm' : '63mm';

  const billCss = `
    .sheet-head { font-size: 7.5pt; color:#334155; display:flex; justify-content:space-between; margin-bottom:2.5mm; border-bottom:1px solid #94a3b8; padding-bottom:1mm; }
    .bill-grid { display:grid; grid-template-columns: repeat(2, 1fr); gap: 0; border-top: 1.4px dashed #0f172a; border-left: 1.4px dashed #0f172a; }
    .bill-fold-stack { border-top: 1.4px dashed #0f172a; border-left: 1.4px dashed #0f172a; border-right: 1.4px dashed #0f172a; }
    .bill-fold-row { display:grid; grid-template-columns: 1fr 1fr; border-bottom: 1.4px dashed #0f172a; margin-bottom: 0; }
    .bill-fold-row .bill-cell:first-child { border-right: 1.2px dotted #0f172a; }
    .bill-cell { padding: 0; }
    .bill-wrap { border-right: 1.4px dashed #0f172a; border-bottom: 1.4px dashed #0f172a; padding: 0; }
    .bill { position:relative; height: ${billH}; padding: 2.2mm; display:flex; }
    .bill-inner { position:relative; flex:1; border: 1.5px solid #0f172a; border-radius: 1.5mm; display:flex; align-items:center; justify-content:center; overflow:hidden; background: transparent; }
    .guilloche { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
    .corner { position:absolute; font-weight:900; font-size: ${layout === 'grid10' ? '8.5pt' : '10pt'}; color:#0f172a; background:#fff; padding:0.4mm 1.2mm; border:0.8px solid #0f172a; border-radius:0.8mm; line-height:1; z-index:2; }
    .corner.tl { top:1.5mm; left:1.5mm; }
    .corner.tr { top:1.5mm; right:1.5mm; }
    .corner.bl { bottom:1.5mm; left:1.5mm; font-size:${layout === 'grid10' ? '7.5pt' : '8.5pt'}; }
    .corner.br { bottom:1.5mm; right:1.5mm; font-size:${layout === 'grid10' ? '7.5pt' : '8.5pt'}; }
    .center-wrap { position:relative; z-index:2; text-align:center; }
    .bank-top { font-size:6.2pt; font-weight:800; letter-spacing:0.12em; text-transform:uppercase; color:#334155; }
    .big-val { font-size: ${layout === 'grid10' ? '22pt' : '27pt'}; font-weight:900; line-height:1; color:#0f172a; margin:0.8mm 0; letter-spacing:-0.02em; }
    .big-unit { font-size: ${layout === 'grid10' ? '13pt' : '16pt'}; font-weight:800; margin-left:1mm; }
    .stamp { display:inline-block; font-size:5.6pt; font-weight:800; letter-spacing:0.06em; border:0.9px solid #0f172a; padding:0.4mm 1.6mm; background:#fff; color:#0f172a; }
    .serial { position:absolute; bottom:1.8mm; left:50%; transform:translateX(-50%); font-family:"JetBrains Mono", monospace; font-size:5.2pt; color:#475569; letter-spacing:0.08em; z-index:2; }
    .grid-rows { min-height: ${rows * 10}mm; }
  `;

  const head = showHint
    ? `<div class="sheet-head"><span><strong>Spielgeld-Bogen</strong> · ${isFold ? 'Falten, laminieren &amp; an den gemeinsamen Linien mit einem Schnitt trennen' : 'Drucken, laminieren &amp; an den gemeinsamen Linien mit einem Schnitt trennen'}</span><span>${bw ? 'S/W-Druck' : 'Farbe'} · Kein echtes Geld</span></div>`
    : '';

  if (isFold) {
    return `<style>${billCss}</style>${head}<div class="bill-fold-stack">${Array.from({ length: count })
      .map((_, i) => {
        const it = items[i % items.length];
        const bg = bw ? '#ffffff' : it.color;
        const serial = `SG-${String(i + 1).padStart(4, '0')}`;
        return `<div class="bill-fold-row">
          <div class="bill-cell">${renderBillFace(it.valueText, it.unit, bankName, serial, bg, false)}</div>
          <div class="bill-cell">${renderBillFace(it.valueText, it.unit, bankName, serial, bg, true)}</div>
        </div>`;
      })
      .join('')}</div>`;
  }

  return `<style>${billCss}</style>${head}<div class="bill-grid grid-rows">${Array.from({
    length: count,
  })
    .map((_, i) => {
      const it = items[i % items.length];
      const bg = bw ? '#ffffff' : it.color;
      const serial = `SG-${String(i + 1).padStart(4, '0')}`;
      return `<div class="bill-wrap">${renderBillFace(it.valueText, it.unit, bankName, serial, bg, false)}</div>`;
    })
    .join('')}</div>`;
}

function renderCoinsSheetHtml(
  coins: { num: string; unit: string; tint: string }[],
  gridSize: CoinGridSize,
  bw: boolean,
  showHint: boolean
): string {
  const cols = gridSize === 'large' ? 4 : gridSize === 'medium' ? 5 : 6;
  const rows = gridSize === 'large' ? 6 : gridSize === 'medium' ? 7 : 8;
  const total = cols * rows;
  const cellMm = gridSize === 'large' ? 42 : gridSize === 'medium' ? 35 : 30;
  const numSize = gridSize === 'large' ? '18pt' : gridSize === 'medium' ? '15pt' : '12.5pt';
  const unitSize = gridSize === 'large' ? '9pt' : gridSize === 'medium' ? '7.5pt' : '6.8pt';

  return `<style>
    .sheet-head { font-size: 7.5pt; color:#334155; display:flex; justify-content:space-between; margin-bottom:2.5mm; border-bottom:1px solid #94a3b8; padding-bottom:1mm; }
    .coin-grid { display:grid; grid-template-columns: repeat(${cols}, ${cellMm}mm); justify-content:center; border-top: 1.5px dashed #0f172a; border-left: 1.5px dashed #0f172a; width: fit-content; margin: 0 auto; }
    .coin { width:${cellMm}mm; height:${cellMm}mm; border-right: 1.5px dashed #0f172a; border-bottom: 1.5px dashed #0f172a; padding: 2mm; display:flex; align-items:center; justify-content:center; }
    .coin-inner { width:100%; height:100%; border: 1.6px solid #0f172a; border-radius: 2mm; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; }
    .coin-ring { width:84%; height:84%; border: 1px dotted #0f172a; border-radius: 999px; display:flex; flex-direction:column; align-items:center; justify-content:center; }
    .coin-num { font-size: ${numSize}; font-weight: 900; line-height: 1; color:#0f172a; }
    .coin-unit { font-size: ${unitSize}; font-weight: 800; color:#0f172a; margin-top: 0.6mm; }
    .coin-tag { font-size: 4.5pt; font-weight: 700; letter-spacing: 0.08em; color:#334155; margin-top: 1mm; text-transform: uppercase; }
    .coin-corner { position:absolute; top:1mm; right:1.4mm; font-size:5pt; font-weight:700; color:#475569; }
  </style>
  ${
    showHint
      ? `<div class="sheet-head"><span><strong>Quadratische Spielmünzen (${total}×)</strong> · Nur gerade schneiden, laminieren, fertig!</span><span>${bw ? 'S/W-Druck' : 'Farbe'} · Kein echtes Geld</span></div>`
      : ''
  }
  <div class="coin-grid">${Array.from({ length: total })
    .map((_, i) => {
      const c = coins[i % coins.length];
      const bg = bw ? '#ffffff' : c.tint;
      return `<div class="coin" style="background:${bg}">
        <div class="coin-inner">
          <span class="coin-corner">${escapeHtml(c.num)}${escapeHtml(c.unit)}</span>
          <div class="coin-ring">
            <div class="coin-num">${escapeHtml(c.num)}</div>
            <div class="coin-unit">${escapeHtml(c.unit)}</div>
            <div class="coin-tag">Spielgeld</div>
          </div>
        </div>
      </div>`;
    })
    .join('')}</div>`;
}

export const ExtrasModule: React.FC<ExtrasModuleProps> = ({ inkSaver = false }) => {
  const [tab, setTab] = useState<ExtrasTab>('bills');
  const [bwMode, setBwMode] = useState(true);
  const [showCutHint, setShowCutHint] = useState(true);
  const [bankName, setBankName] = useState('SPIELBANK');

  // Bills state
  const [billMode, setBillMode] = useState<'mix' | 'single'>('mix');
  const [billSingle, setBillSingle] = useState<number>(20);
  const [billLayout, setBillLayout] = useState<BillLayout>('grid8');

  // Coins state
  const [coinMode, setCoinMode] = useState<'mix' | 'single'>('mix');
  const [coinSingleId, setCoinSingleId] = useState<string>('1eur');
  const [coinGridSize, setCoinGridSize] = useState<CoinGridSize>('medium');

  // Custom play money state
  const [customVal, setCustomVal] = useState('1000');
  const [customUnit, setCustomUnit] = useState('€');
  const [customBank, setCustomBank] = useState('FAMILIEN-BANK');
  const [customKind, setCustomKind] = useState<'bill' | 'coin'>('bill');

  // Home template states
  const [customPlanTitle, setCustomPlanTitle] = useState('Wochenplaner');
  const [paperKind, setPaperKind] = useState<'grid' | 'lined' | 'dots'>('grid');
  const [cityCols, setCityCols] = useState('Stadt, Land, Fluss, Name, Tier, Beruf');

  // Fazbear multi-document audit pack states
  const [fazbearForm, setFazbearForm] = useState<FazbearAuditForm>({
    branchName: "Freddy Fazbear's Pizza",
    branchCode: 'Filiale #04',
    city: 'Hurricane, UT',
    caseNumber: `FZ-${new Date().getFullYear()}-004`,
    operatorName: 'Franchise-Leitung',
    inspectorName: 'Prüfstelle Nord',
    inspectionDate: new Date().toLocaleDateString('de-DE'),
    decision: 'open',
    notes: '',
  });
  const [fazbearSelectedDocs, setFazbearSelectedDocs] = useState<FazbearDocId[]>(
    FAZBEAR_DOCS.map((d) => d.id)
  );
  const [fazbearPreviewDoc, setFazbearPreviewDoc] = useState<FazbearDocId>('cover');

  // Night guard official job application states
  const [ngForm, setNgForm] = useState<NightGuardAppForm>({
    applicantName: 'Mike Schmidt',
    birthDate: '14.05.1995',
    address: 'Musterstraße 12, 84763 Hurricane',
    phone: '0151 / 5550192',
    branchName: "Freddy Fazbear's Pizza",
    branchCode: 'Filiale #04',
    employeeId: 'NW-0419',
    caseNumber: `FE-NW-${new Date().getFullYear()}-042`,
    startDate: new Date().toLocaleDateString('de-DE'),
    shiftTime: '00:00 – 06:00 Uhr (Nachtschicht)',
    hourlyWage: '12,50 € / Std. (zzgl. Nachtzuschlag)',
    emergencyContact: 'Familie / Notfallkontakt · Tel.: 0170 / 5550100',
    sealStatus: 'approved',
    notes: '',
  });
  const [ngIncludeBadgePage, setNgIncludeBadgePage] = useState(true);

  const effectiveBw = inkSaver || bwMode;
  const activeHomeMeta = useMemo(
    () => HOME_TEMPLATES.find((t) => t.id === tab) || null,
    [tab]
  );

  const fazbearPrintHtml = useMemo(
    () => renderFazbearAuditHtml(fazbearSelectedDocs, fazbearForm, { bw: effectiveBw }),
    [fazbearSelectedDocs, fazbearForm, effectiveBw]
  );

  const nightGuardPrintHtml = useMemo(
    () => renderNightGuardAppHtml(ngForm, { bw: effectiveBw, includeBadgePage: ngIncludeBadgePage }),
    [ngForm, effectiveBw, ngIncludeBadgePage]
  );

  const previewHtml = useMemo(() => {
    if (tab === 'nightGuardApp') {
      return renderNightGuardAppHtml(ngForm, { bw: effectiveBw, includeBadgePage: false });
    }
    if (tab === 'fazbearAudit') {
      return renderFazbearAuditHtml([fazbearPreviewDoc], fazbearForm, { bw: effectiveBw });
    }
    if (activeHomeMeta) {
      return renderHomeTemplateHtml(activeHomeMeta.id, {
        bw: effectiveBw,
        customTitle: customPlanTitle,
        paperKind,
        cityCols,
      });
    }
    if (tab === 'bills') {
      const items =
        billMode === 'single'
          ? [{ valueText: String(billSingle), unit: '€', color: BILL_PASTEL[billSingle] || '#f1f5f9' }]
          : DEFAULT_MIX_BILLS.map((v) => ({
              valueText: String(v),
              unit: '€',
              color: BILL_PASTEL[v] || '#f1f5f9',
            }));
      return renderBillsSheetHtml(items, billLayout, bankName, effectiveBw, showCutHint);
    }

    if (tab === 'coins') {
      const selected =
        coinMode === 'single'
          ? COIN_DENOMS.filter((c) => c.id === coinSingleId)
          : COIN_DENOMS;
      return renderCoinsSheetHtml(selected, coinGridSize, effectiveBw, showCutHint);
    }

    // Custom play money
    if (customKind === 'bill') {
      return renderBillsSheetHtml(
        [{ valueText: customVal || '100', unit: customUnit || '★', color: '#e2e8f0' }],
        billLayout,
        customBank || 'SPIELBANK',
        effectiveBw,
        showCutHint
      );
    }
    return renderCoinsSheetHtml(
      [{ num: customVal || '10', unit: customUnit || '★', tint: '#e2e8f0' }],
      coinGridSize,
      effectiveBw,
      showCutHint
    );
  }, [
    tab,
    billMode,
    billSingle,
    billLayout,
    bankName,
    effectiveBw,
    showCutHint,
    coinMode,
    coinSingleId,
    coinGridSize,
    customVal,
    customUnit,
    customBank,
    customKind,
    activeHomeMeta,
    customPlanTitle,
    paperKind,
    cityCols,
    fazbearForm,
    fazbearPreviewDoc,
    ngForm,
  ]);

  const handlePrintStarterPack = () => {
    const billsPage = renderBillsSheetHtml(
      DEFAULT_MIX_BILLS.map((v) => ({
        valueText: String(v),
        unit: '€',
        color: BILL_PASTEL[v] || '#f1f5f9',
      })),
      'grid10',
      bankName,
      effectiveBw,
      true
    );
    const coinsPage = renderCoinsSheetHtml(COIN_DENOMS, 'medium', effectiveBw, true);
    openPrintDoc(
      `<div class="ex-page">${billsPage}</div><div class="ex-page">${coinsPage}</div>`,
      'Spielgeld Komplett-Set (Scheine & quadratische Münzen)'
    );
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Sidebar */}
      <aside className="no-print hidden w-68 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Extra zeugs
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Nicht für Schule · Spielgeld drucken, laminieren &amp; schneiden.
          </p>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto p-3">
          <div>
            <div className="mb-1 px-2 text-[11px] font-semibold text-slate-500">Spielgeld</div>
            <div className="space-y-0.5">
              {[
                { id: 'bills' as const, label: 'Geldscheine', sub: '5 € bis 500 € · S/W bereit', icon: Banknote },
                { id: 'coins' as const, label: 'Quadratische Münzen', sub: '1 ct bis 2 € · gerade schneiden', icon: Square },
                { id: 'custom' as const, label: 'Eigenes Spielgeld', sub: 'Eigener Wert & eigene Währung', icon: Sparkles },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{item.label}</div>
                      <div className={`mt-0.5 truncate text-[10.5px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {(['Planer & Listen', 'Spiele & Papier'] as const).map((grp) => (
            <div key={grp}>
              <div className="mb-1 px-2 text-[11px] font-semibold text-slate-500">{grp}</div>
              <div className="space-y-0.5">
                {HOME_TEMPLATES.filter((t) => t.group === grp).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">{item.label}</div>
                        <div className={`mt-0.5 truncate text-[10.5px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                          {item.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div>
            <div className="mb-1 px-2 text-[11px] font-semibold text-slate-500">Prüfmappen &amp; Dokumente</div>
            <div className="space-y-0.5">
              <button
                onClick={() => setTab('fazbearAudit')}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                  tab === 'fazbearAudit'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">FNAF Filial-Prüfmappe</div>
                  <div className={`mt-0.5 truncate text-[10.5px] ${tab === 'fazbearAudit' ? 'text-white/80' : 'text-slate-400'}`}>
                    6 Dokumente + Bestätigung
                  </div>
                </div>
              </button>
              <button
                onClick={() => setTab('nightGuardApp')}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                  tab === 'nightGuardApp'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">Nachtwächter Anmeldung</div>
                  <div className={`mt-0.5 truncate text-[10.5px] ${tab === 'nightGuardApp' ? 'text-white/80' : 'text-slate-400'}`}>
                    Mit Siegel, Stempel &amp; Ausweis
                  </div>
                </div>
              </button>
            </div>
          </div>
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            <Scissors className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>Tipp: In Schwarz-Weiß drucken, laminieren &amp; gerade an den Linien schneiden.</span>
          </div>
          <button
            onClick={handlePrintStarterPack}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Files className="h-3.5 w-3.5" /> Spielgeld-Set (2 Seiten)
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-1.5 overflow-x-auto md:hidden">
            {[
              { id: 'bills' as const, label: 'Geldscheine' },
              { id: 'coins' as const, label: 'Münzen' },
              { id: 'custom' as const, label: 'Eigenes' },
              { id: 'fazbearAudit' as const, label: 'FNAF Prüfmappe' },
              { id: 'nightGuardApp' as const, label: 'Nachtwächter' },
              ...HOME_TEMPLATES.map((t) => ({ id: t.id, label: t.label })),
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  tab === t.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {tab === 'nightGuardApp'
                ? 'Offizielle Job-Anmeldung (Nachtwächter)'
                : tab === 'fazbearAudit'
                ? 'FNAF Filial-Prüfmappe (Freigabe-Dokumente)'
                : activeHomeMeta
                ? activeHomeMeta.label
                : tab === 'bills'
                ? 'Spielgeld-Geldscheine'
                : tab === 'coins'
                ? 'Quadratische Spielmünzen'
                : 'Eigenes Spielgeld'}
            </div>
            <div className="text-[11px] text-slate-500">
              {tab === 'nightGuardApp'
                ? `A4 Hochformat · Inkl. offiziellem Prüfsiegel, Stempel & Barcode (${ngIncludeBadgePage ? '2 Seiten inkl. Dienstausweis' : '1 Seite'})`
                : tab === 'fazbearAudit'
                ? `Mehrseitige A4-Prüfmappe · ${fazbearSelectedDocs.length} von ${FAZBEAR_DOCS.length} Dokumenten ausgewählt`
                : activeHomeMeta
                ? `A4 Hochformat · ${activeHomeMeta.sub}`
                : 'A4 Hochformat · Immer deutlich als „SPIELGELD“ markiert'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-[11px] font-semibold dark:border-slate-700">
              <button
                onClick={() => setBwMode(true)}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                  effectiveBw ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Schwarz-Weiß
              </button>
              <button
                onClick={() => setBwMode(false)}
                disabled={inkSaver}
                className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap disabled:opacity-40 ${
                  !effectiveBw ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
                }`}
                title={inkSaver ? 'Globaler Tinten-Spar-Modus ist aktiv' : 'Dezent in Pastell drucken'}
              >
                Farbe
              </button>
            </div>

            <button
              onClick={() =>
                openPrintDoc(
                  tab === 'nightGuardApp'
                    ? nightGuardPrintHtml
                    : tab === 'fazbearAudit'
                    ? fazbearPrintHtml
                    : previewHtml,
                  tab === 'nightGuardApp'
                    ? `Nachtwächter Job-Anmeldung – ${ngForm.applicantName}`
                    : tab === 'fazbearAudit'
                    ? `FNAF Prüfmappe – ${fazbearForm.branchName} (${fazbearSelectedDocs.length} Seiten)`
                    : activeHomeMeta
                    ? activeHomeMeta.label
                    : tab === 'bills'
                    ? 'Spielgeld – Geldscheine'
                    : tab === 'coins'
                    ? 'Spielgeld – Quadratische Münzen'
                    : 'Eigenes Spielgeld'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" />
              {tab === 'nightGuardApp'
                ? `Anmeldung drucken (${ngIncludeBadgePage ? '2 S.' : '1 S.'})`
                : tab === 'fazbearAudit'
                ? `Prüfmappe drucken (${fazbearSelectedDocs.length} S.)`
                : 'A4 drucken'}
            </button>
          </div>
        </div>

        {/* Controls + Live Preview */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-5 text-xs lg:w-80 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#141720]">
            {tab === 'bills' && (
              <>
                <div>
                  <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                    Auswahl auf dem Bogen
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setBillMode('mix')}
                      className={`rounded-lg py-1.5 font-medium ${billMode === 'mix' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Gemischt
                    </button>
                    <button
                      onClick={() => setBillMode('single')}
                      className={`rounded-lg py-1.5 font-medium ${billMode === 'single' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Nur 1 Wert
                    </button>
                  </div>
                </div>

                {billMode === 'single' && (
                  <div>
                    <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                      Wert wählen
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {BILL_VALUES.map((v) => (
                        <button
                          key={v}
                          onClick={() => setBillSingle(v)}
                          className={`rounded-lg py-1.5 font-semibold ${billSingle === v ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 dark:border-slate-700'}`}
                        >
                          {v} €
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                    Layout pro A4-Blatt
                  </label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'grid8' as const, label: '8 Scheine (groß & stabil)' },
                      { id: 'grid10' as const, label: '10 Scheine (mehr pro Blatt)' },
                      { id: 'fold4' as const, label: '4 Falt-Scheine (Vorder- & Rückseite)' },
                    ].map((l) => (
                      <button
                        key={l.id}
                        onClick={() => setBillLayout(l.id)}
                        className={`w-full rounded-lg px-3 py-2 text-left font-medium ${billLayout === l.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
                    Aufdruck / Bankname
                  </label>
                  <input
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </>
            )}

            {tab === 'coins' && (
              <>
                <div>
                  <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                    Münzen auf dem Bogen
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setCoinMode('mix')}
                      className={`rounded-lg py-1.5 font-medium ${coinMode === 'mix' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Alle gemischt
                    </button>
                    <button
                      onClick={() => setCoinMode('single')}
                      className={`rounded-lg py-1.5 font-medium ${coinMode === 'single' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Nur 1 Wert
                    </button>
                  </div>
                </div>

                {coinMode === 'single' && (
                  <div>
                    <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                      Münzwert
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {COIN_DENOMS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setCoinSingleId(c.id)}
                          className={`rounded-lg py-1.5 font-semibold ${coinSingleId === c.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 dark:border-slate-700'}`}
                        >
                          {c.num} {c.unit}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                    Größe der Quadrate
                  </label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'large' as const, label: 'Groß (24 Münzen · 42 mm)' },
                      { id: 'medium' as const, label: 'Mittel (35 Münzen · 35 mm)' },
                      { id: 'compact' as const, label: 'Kompakt (48 Münzen · 30 mm)' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setCoinGridSize(s.id)}
                        className={`w-full rounded-lg px-3 py-2 text-left font-medium ${coinGridSize === s.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'custom' && (
              <>
                <div>
                  <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-200">
                    Art
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setCustomKind('bill')}
                      className={`rounded-lg py-1.5 font-medium ${customKind === 'bill' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Geldschein
                    </button>
                    <button
                      onClick={() => setCustomKind('coin')}
                      className={`rounded-lg py-1.5 font-medium ${customKind === 'coin' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Quadrat-Münze
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="mb-1 block text-slate-500">Wert / Zahl</label>
                    <input
                      value={customVal}
                      onChange={(e) => setCustomVal(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-500">Zeichen</label>
                    <input
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>

                {customKind === 'bill' && (
                  <>
                    <div>
                      <label className="mb-1 block text-slate-500">Name der Bank / Gruppe</label>
                      <input
                        value={customBank}
                        onChange={(e) => setCustomBank(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([
                        { id: 'grid8', label: '8×' },
                        { id: 'grid10', label: '10×' },
                        { id: 'fold4', label: '4× Falt' },
                      ] as const).map((l) => (
                        <button
                          key={l.id}
                          onClick={() => setBillLayout(l.id)}
                          className={`rounded-lg py-1.5 font-medium ${billLayout === l.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 dark:border-slate-700'}`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {customKind === 'coin' && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'large', label: '24×' },
                      { id: 'medium', label: '35×' },
                      { id: 'compact', label: '48×' },
                    ] as const).map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setCoinGridSize(s.id)}
                        className={`rounded-lg py-1.5 font-medium ${coinGridSize === s.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeHomeMeta && (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{activeHomeMeta.label}</div>
                  <p className="mt-1">{activeHomeMeta.sub} — direkt fertig für A4 Hochformat.</p>
                </div>

                {activeHomeMeta.id === 'weekPlanner' && (
                  <div>
                    <label className="mb-1 block font-medium text-slate-700 dark:text-slate-200">Überschrift</label>
                    <input
                      value={customPlanTitle}
                      onChange={(e) => setCustomPlanTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}

                {activeHomeMeta.id === 'cityCountryRiver' && (
                  <div>
                    <label className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
                      Spalten (kommagetrennt, bis 7)
                    </label>
                    <textarea
                      rows={3}
                      value={cityCols}
                      onChange={(e) => setCityCols(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}

                {activeHomeMeta.id === 'paperSheets' && (
                  <div className="space-y-1.5">
                    <label className="block font-medium text-slate-700 dark:text-slate-200">Papier-Art</label>
                    {[
                      { id: 'grid' as const, label: 'Kariert (5 mm)' },
                      { id: 'lined' as const, label: 'Liniert (9 mm)' },
                      { id: 'dots' as const, label: 'Punktraster (5 mm)' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setPaperKind(p.id)}
                        className={`w-full rounded-lg px-3 py-2 text-left font-medium ${paperKind === p.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'fazbearAudit' && (
              <div className="space-y-3.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  Druckt eine komplette mehrseitige <strong>Prüf- &amp; Freigabeakte</strong> für eine fiktive FNAF-Filiale (Rechtliches, Sicherheit, Technik, Mängelbericht) mit <strong>offizieller Bestätigung &amp; Unterschrift</strong> auf der letzten Seite.
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Filialname</label>
                    <input
                      value={fazbearForm.branchName}
                      onChange={(e) => setFazbearForm((f) => ({ ...f, branchName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Filial-Nr.</label>
                      <input
                        value={fazbearForm.branchCode}
                        onChange={(e) => setFazbearForm((f) => ({ ...f, branchCode: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Aktenzeichen</label>
                      <input
                        value={fazbearForm.caseNumber}
                        onChange={(e) => setFazbearForm((f) => ({ ...f, caseNumber: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Ort / Standort</label>
                      <input
                        value={fazbearForm.city}
                        onChange={(e) => setFazbearForm((f) => ({ ...f, city: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Prüfdatum</label>
                      <input
                        value={fazbearForm.inspectionDate}
                        onChange={(e) => setFazbearForm((f) => ({ ...f, inspectionDate: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Betreiber / Franchise-Nehmer</label>
                    <input
                      value={fazbearForm.operatorName}
                      onChange={(e) => setFazbearForm((f) => ({ ...f, operatorName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Prüfer / Prüfstelle</label>
                    <input
                      value={fazbearForm.inspectorName}
                      onChange={(e) => setFazbearForm((f) => ({ ...f, inspectorName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Entscheidung auf Bestätigung</label>
                    <select
                      value={fazbearForm.decision}
                      onChange={(e) =>
                        setFazbearForm((f) => ({
                          ...f,
                          decision: e.target.value as FazbearAuditForm['decision'],
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="open">Offen (zum Ankreuzen auf Papier)</option>
                      <option value="approved">☑ Freigegeben (ohne Auflagen)</option>
                      <option value="conditional">☑ Freigegeben mit Auflagen</option>
                      <option value="rejected">☑ Nicht freigegeben (Nachprüfung)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Bemerkungen / Hinweise</label>
                    <textarea
                      rows={2}
                      value={fazbearForm.notes}
                      onChange={(e) => setFazbearForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Optionale Auflagen oder Hinweise für Deckblatt & Bestätigung"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">Dokumente drucken &amp; Vorschau</span>
                    <button
                      type="button"
                      onClick={() => setFazbearSelectedDocs(FAZBEAR_DOCS.map((d) => d.id))}
                      className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                    >
                      Alle 6 wählen
                    </button>
                  </div>
                  <div className="space-y-1">
                    {FAZBEAR_DOCS.map((doc) => {
                      const checked = fazbearSelectedDocs.includes(doc.id);
                      const isPreview = fazbearPreviewDoc === doc.id;
                      return (
                        <div
                          key={doc.id}
                          className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors ${
                            isPreview
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setFazbearSelectedDocs((prev) => {
                                if (e.target.checked) {
                                  return FAZBEAR_DOCS.map((d) => d.id).filter(
                                    (id) => id === doc.id || prev.includes(id)
                                  );
                                }
                                if (prev.length <= 1) return prev;
                                return prev.filter((id) => id !== doc.id);
                              });
                            }}
                            className="h-3.5 w-3.5 accent-[var(--accent)]"
                          />
                          <button
                            type="button"
                            onClick={() => setFazbearPreviewDoc(doc.id)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate font-semibold text-slate-800 dark:text-slate-100">
                              {doc.pageLabel}
                            </div>
                            <div className="truncate text-[10px] text-slate-500">{doc.subtitle}</div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'nightGuardApp' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  Offizielle <strong>Nachtwächter Job-Anmeldung</strong> mit fertig aufgedrucktem <strong>Rundsiegel, Registrierungs-Stempel &amp; Barcode</strong>. Auf Wunsch direkt mit ausschneidbarem Dienstausweis (Seite 2).
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Stempel-Status (bereits aufgedruckt)</label>
                    <select
                      value={ngForm.sealStatus}
                      onChange={(e) =>
                        setNgForm((f) => ({
                          ...f,
                          sealStatus: e.target.value as NightGuardAppForm['sealStatus'],
                        }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="approved">GENEHMIGT / EINSTELLUNG FREIGEGEBEN</option>
                      <option value="received">EINGEGANGEN / AKTE REGISTRIERT</option>
                      <option value="pending">IN PRÜFUNG / PRÜFUNG LÄUFT</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Name Bewerber</label>
                      <input
                        value={ngForm.applicantName}
                        onChange={(e) => setNgForm((f) => ({ ...f, applicantName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Geburtsdatum</label>
                      <input
                        value={ngForm.birthDate}
                        onChange={(e) => setNgForm((f) => ({ ...f, birthDate: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Wohnanschrift</label>
                    <input
                      value={ngForm.address}
                      onChange={(e) => setNgForm((f) => ({ ...f, address: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Telefon</label>
                      <input
                        value={ngForm.phone}
                        onChange={(e) => setNgForm((f) => ({ ...f, phone: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Personal-Nr.</label>
                      <input
                        value={ngForm.employeeId}
                        onChange={(e) => setNgForm((f) => ({ ...f, employeeId: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Filiale</label>
                      <input
                        value={ngForm.branchName}
                        onChange={(e) => setNgForm((f) => ({ ...f, branchName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Filial-Nr.</label>
                      <input
                        value={ngForm.branchCode}
                        onChange={(e) => setNgForm((f) => ({ ...f, branchCode: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Aktenzeichen</label>
                      <input
                        value={ngForm.caseNumber}
                        onChange={(e) => setNgForm((f) => ({ ...f, caseNumber: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono-tabular dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Dienstbeginn</label>
                      <input
                        value={ngForm.startDate}
                        onChange={(e) => setNgForm((f) => ({ ...f, startDate: e.target.value }))}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Schichtzeit</label>
                    <input
                      value={ngForm.shiftTime}
                      onChange={(e) => setNgForm((f) => ({ ...f, shiftTime: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Vergütung</label>
                    <input
                      value={ngForm.hourlyWage}
                      onChange={(e) => setNgForm((f) => ({ ...f, hourlyWage: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Notfallkontakt</label>
                    <input
                      value={ngForm.emergencyContact}
                      onChange={(e) => setNgForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-0.5 block font-medium text-slate-700 dark:text-slate-200">Vermerk beim Stempel</label>
                    <textarea
                      rows={2}
                      value={ngForm.notes}
                      onChange={(e) => setNgForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Optionaler Vermerk neben dem offiziellen Siegel"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                  <input
                    type="checkbox"
                    checked={ngIncludeBadgePage}
                    onChange={(e) => setNgIncludeBadgePage(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Seite 2 (Dienstausweis &amp; Übergabeprotokoll) mitdrucken</span>
                </label>
              </div>
            )}

            {!activeHomeMeta && tab !== 'fazbearAudit' && tab !== 'nightGuardApp' && (
              <label className="flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <input
                  type="checkbox"
                  checked={showCutHint}
                  onChange={(e) => setShowCutHint(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>Kleine Schneide-Info oben anzeigen</span>
              </label>
            )}
          </div>

          {/* Live A4 Portrait Preview */}
          <div className="flex flex-1 items-start justify-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            <div className="aspect-[210/297] w-full max-w-[580px] overflow-hidden rounded-lg border border-slate-900/20 bg-white p-3 shadow-xl">
              <iframe
                title="Druckvorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>body{margin:0;padding:8px;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#0f172a;zoom:0.72;}*{box-sizing:border-box;}</style></head><body>${previewHtml}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
