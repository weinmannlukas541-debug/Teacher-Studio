import React, { useMemo, useRef, useState } from 'react';
import {
  Printer,
  Copy,
  Image as ImageIcon,
  Droplets,
  Ruler,
  Type,
  Contrast,
  Crosshair,
  Files,
  Upload,
  Trash2,
} from 'lucide-react';

type TesterToolId =
  | 'duplex'
  | 'imageTest'
  | 'colorNozzle'
  | 'marginRuler'
  | 'sharpness'
  | 'grayscale'
  | 'alignment'
  | 'fullPack';

interface PrinterTesterModuleProps {
  inkSaver: boolean;
  onToggleInkSaver: () => void;
}

const TEST_TABS: {
  id: TesterToolId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'duplex', label: 'Duplexdruck (2 Seiten)', desc: 'Vorder- & Rückseite prüfen', icon: Copy },
  { id: 'imageTest', label: 'Bild auf A4 testen', desc: 'Eigenes Foto oder Testbild', icon: ImageIcon },
  { id: 'colorNozzle', label: 'Farb- & Düsentest', desc: 'CMYK, Linien & Verläufe', icon: Droplets },
  { id: 'marginRuler', label: 'Rand- & Maßstab-Test', desc: 'mm-Lineal & 10×10-cm-Quadrat', icon: Ruler },
  { id: 'sharpness', label: 'Schrift & Schärfe', desc: '4–36 pt, Umlaute & Stern', icon: Type },
  { id: 'grayscale', label: 'Graustufen & Kontrast', desc: '16 Stufen & Rasterflächen', icon: Contrast },
  { id: 'alignment', label: 'Einzug & Schieflage', desc: 'Fadenkreuz & Ausrichtung', icon: Crosshair },
  { id: 'fullPack', label: 'Komplettpaket (4 Seiten)', desc: 'Alle Haupttests auf einmal', icon: Files },
];

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function openPrintDoc(html: string, title: string, landscape = false, marginMm = 0) {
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
  @page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: ${marginMm}mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { margin: 0; padding: 0; font-family: "Plus Jakarta Sans", Arial, sans-serif; color: #0f172a; background: #fff; }
  .pt-page { position: relative; width: ${landscape ? '297mm' : '210mm'}; height: ${landscape ? '210mm' : '297mm'}; page-break-after: always; overflow: hidden; background: #fff; }
  .pt-page:last-child { page-break-after: auto; }
</style></head><body>${html}</body></html>`);
  doc.close();
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1200);
    }
  }, 180);
}

function buildSiemensStarSvg(sizeMm = 48, rays = 36): string {
  const cx = 100;
  const cy = 100;
  const r = 95;
  const parts: string[] = [];
  for (let i = 0; i < rays; i++) {
    const a1 = (i * 2 * Math.PI) / rays;
    const a2 = ((i + 0.5) * 2 * Math.PI) / rays;
    const x1 = (cx + r * Math.cos(a1)).toFixed(2);
    const y1 = (cy + r * Math.sin(a1)).toFixed(2);
    const x2 = (cx + r * Math.cos(a2)).toFixed(2);
    const y2 = (cy + r * Math.sin(a2)).toFixed(2);
    parts.push(`<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} Z" fill="#0f172a"/>`);
  }
  return `<svg width="${sizeMm}mm" height="${sizeMm}mm" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="96" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>${parts.join('')}<circle cx="100" cy="100" r="7" fill="#fff"/></svg>`;
}

function buildCalibrationImageDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="60%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#fef3c7"/>
      </linearGradient>
      <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ef4444"/>
        <stop offset="20%" stop-color="#f59e0b"/>
        <stop offset="40%" stop-color="#eab308"/>
        <stop offset="60%" stop-color="#22c55e"/>
        <stop offset="80%" stop-color="#06b6d4"/>
        <stop offset="100%" stop-color="#7c3aed"/>
      </linearGradient>
      <linearGradient id="gray" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#000000"/>
        <stop offset="100%" stop-color="#ffffff"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="460" fill="url(#sky)"/>
    <circle cx="960" cy="135" r="70" fill="#fde047"/>
    <path d="M0 460 L220 260 L410 410 L610 210 L840 395 L1030 280 L1200 420 L1200 460 Z" fill="#334155"/>
    <path d="M0 460 L190 320 L380 460 Z" fill="#1e293b"/>
    <path d="M510 310 L610 210 L710 310 L660 295 L610 320 L560 295 Z" fill="#f8fafc"/>
    <rect y="460" width="1200" height="390" fill="#f8fafc"/>
    <rect x="48" y="492" width="1104" height="58" rx="8" fill="url(#rainbow)"/>
    <rect x="48" y="568" width="1104" height="46" rx="8" fill="url(#gray)" stroke="#cbd5e1" stroke-width="2"/>
    <g transform="translate(48,638)">
      <rect x="0" y="0" width="170" height="110" rx="8" fill="#00aeef"/>
      <rect x="186" y="0" width="170" height="110" rx="8" fill="#ec008c"/>
      <rect x="372" y="0" width="170" height="110" rx="8" fill="#fff200"/>
      <rect x="558" y="0" width="170" height="110" rx="8" fill="#111827"/>
      <rect x="744" y="0" width="170" height="110" rx="8" fill="#e6b89c"/>
      <rect x="930" y="0" width="174" height="110" rx="8" fill="#16a34a"/>
      <text x="85" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">CYAN</text>
      <text x="271" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">MAGENTA</text>
      <text x="457" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">YELLOW</text>
      <text x="643" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">BLACK</text>
      <text x="829" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">HAUTTON</text>
      <text x="1017" y="138" text-anchor="middle" font-family="Arial" font-size="22" font-weight="700" fill="#0f172a">GRÜN</text>
    </g>
    <text x="60" y="70" font-family="Arial" font-size="36" font-weight="800" fill="#0f172a">A4 Foto- &amp; Farb-Kalibrierungsbild</text>
    <text x="60" y="108" font-family="Arial" font-size="22" fill="#1e293b">Prüft Hauttöne, Verläufe, Deckung und Kontrast</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildRulerMarks(lengthMm: number, vertical: boolean): string {
  const parts: string[] = [];
  for (let mm = 0; mm <= lengthMm; mm++) {
    const isMajor = mm % 10 === 0;
    const isMid = mm % 5 === 0;
    const tickLen = isMajor ? 5.5 : isMid ? 3.8 : 2.2;
    if (!vertical) {
      parts.push(`<div style="position:absolute;left:${mm}mm;bottom:0;width:0.25mm;height:${tickLen}mm;background:#0f172a;"></div>`);
      if (isMajor && mm > 0 && mm < lengthMm) {
        parts.push(`<div style="position:absolute;left:${mm}mm;bottom:6mm;transform:translateX(-50%);font-size:6.5pt;font-weight:700;">${mm / 10}</div>`);
      }
    } else {
      parts.push(`<div style="position:absolute;top:${mm}mm;right:0;height:0.25mm;width:${tickLen}mm;background:#0f172a;"></div>`);
      if (isMajor && mm > 0 && mm < lengthMm) {
        parts.push(`<div style="position:absolute;top:${mm}mm;right:6.2mm;transform:translateY(-50%);font-size:6.5pt;font-weight:700;">${mm / 10}</div>`);
      }
    }
  }
  return parts.join('');
}

export const PrinterTesterModule: React.FC<PrinterTesterModuleProps> = ({
  inkSaver,
  onToggleInkSaver,
}) => {
  const [activeTool, setActiveTool] = useState<TesterToolId>('duplex');

  // Duplex options
  const [duplexBinding, setDuplexBinding] = useState<'long' | 'short'>('long');
  const [duplexLandscape, setDuplexLandscape] = useState(false);
  const [duplexShowGrid, setDuplexShowGrid] = useState(true);
  const [duplexNote, setDuplexNote] = useState('');

  // Image on A4 options
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [customImageUrl, setCustomImageUrl] = useState<string>('');
  const [customImageName, setCustomImageName] = useState<string>('');
  const [imageFit, setImageFit] = useState<'contain' | 'cover' | 'center' | 'tile4'>('contain');
  const [imageLandscape, setImageLandscape] = useState(false);
  const [imageMarginMm, setImageMarginMm] = useState<0 | 5 | 10>(5);
  const [imageBrightness, setImageBrightness] = useState(100);
  const [imageContrast, setImageContrast] = useState(100);
  const [imageGrayscale, setImageGrayscale] = useState(false);
  const [imageShowFooter, setImageShowFooter] = useState(true);

  // Color / nozzle options
  const [nozzleMode, setNozzleMode] = useState<'full' | 'mono' | 'mini'>('full');

  // Alignment options
  const [alignDuplex, setAlignDuplex] = useState(false);

  const calibrationUrl = useMemo(() => buildCalibrationImageDataUrl(), []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomImageUrl(reader.result);
        setCustomImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const renderDuplexPage = (side: 1 | 2, forcePortrait = false) => {
    const isLand = forcePortrait ? false : duplexLandscape;
    const w = isLand ? 297 : 210;
    const h = isLand ? 210 : 297;
    const accent = inkSaver ? '#0f172a' : side === 1 ? '#0284c7' : '#7c3aed';
    const sideLabel = side === 1 ? 'SEITE 1 · VORDERSEITE' : 'SEITE 2 · RÜCKSEITE';
    const flipHint =
      duplexBinding === 'long'
        ? 'Bindung: Lange Kante (wie ein Buch umblättern)'
        : 'Bindung: Kurze Kante (wie ein Kalender hochklappen)';
    const gridBg = duplexShowGrid
      ? `background-image:linear-gradient(to right,#e2e8f0 0.25mm,transparent 0.25mm),linear-gradient(to bottom,#e2e8f0 0.25mm,transparent 0.25mm);background-size:10mm 10mm;`
      : '';
    const cornerMarks = [
      `top:10mm;left:10mm;`,
      `top:10mm;right:10mm;`,
      `bottom:10mm;left:10mm;`,
      `bottom:10mm;right:10mm;`,
    ]
      .map(
        (pos) =>
          `<div style="position:absolute;${pos}width:12mm;height:12mm;border:1.5px solid ${accent};border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:11pt;font-weight:900;color:${accent};background:#fff;">+</div>`
      )
      .join('');

    return `<div class="pt-page" style="width:${w}mm;height:${h}mm;${gridBg}">
      <div style="position:absolute;inset:16mm;border:1.6px dashed ${accent};border-radius:3mm;pointer-events:none;"></div>
      ${cornerMarks}
      <div style="position:absolute;top:18mm;left:22mm;right:22mm;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid ${accent};padding-bottom:3mm;">
        <div style="font-size:10pt;font-weight:800;color:${accent};letter-spacing:0.08em;">${escapeHtml(sideLabel)}</div>
        <div style="font-size:9pt;font-weight:700;color:#334155;">↑ OBEN (Kopfseite) ↑</div>
        <div style="font-size:8.5pt;color:#475569;">${escapeHtml(isLand ? 'A4 Querformat' : 'A4 Hochformat')}</div>
      </div>

      <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30mm 28mm;">
        <div style="font-size:64pt;font-weight:900;color:${accent};line-height:1;border:4px solid ${accent};border-radius:6mm;padding:5mm 14mm;background:#fff;">${side}</div>
        <div style="font-size:24pt;font-weight:900;color:#0f172a;margin-top:6mm;">${side === 1 ? 'VORDERSEITE' : 'RÜCKSEITE'}</div>
        <div style="font-size:11pt;font-weight:600;color:#475569;margin-top:2mm;">${escapeHtml(flipHint)}</div>

        <div style="margin-top:8mm;display:flex;align-items:center;gap:10mm;justify-content:center;background:#fff;border:1.5px solid #334155;border-radius:3mm;padding:4mm 8mm;">
          <div style="font-size:13pt;font-weight:800;">← LINKS</div>
          <div style="width:18mm;height:18mm;border:2px solid ${accent};border-radius:999px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:9pt;color:${accent};">MITTE</div>
          <div style="font-size:13pt;font-weight:800;">RECHTS →</div>
        </div>

        <div style="margin-top:8mm;max-width:130mm;text-align:left;background:#fff;border:1.2px solid #94a3b8;border-radius:3mm;padding:4mm 6mm;font-size:8.8pt;line-height:1.65;">
          <strong>So prüfst du den Duplexdruck:</strong><br/>
          ☐ Blatt gegen eine Lampe halten: Liegen die 4 Eckkreuze <strong>(+)</strong> genau übereinander?<br/>
          ☐ Zeigt <strong>„↑ OBEN“</strong> auf Vorder- und Rückseite in dieselbe Richtung?<br/>
          ☐ Ist der gestrichelte Rahmen auf beiden Seiten gleich weit vom Rand entfernt?
          ${duplexNote.trim() ? `<br/><span style="color:#475569;"><strong>Notiz:</strong> ${escapeHtml(duplexNote.trim())}</span>` : ''}
        </div>
      </div>

      <div style="position:absolute;bottom:18mm;left:22mm;right:22mm;display:flex;justify-content:space-between;font-size:8pt;color:#475569;border-top:1px solid #cbd5e1;padding-top:2mm;">
        <span>↓ UNTEN (Fußseite) ↓</span>
        <span>Drucker Tester · Duplexdruck (${duplexBinding === 'long' ? 'Lange Kante' : 'Kurze Kante'})</span>
        <span>Seite ${side} / 2</span>
      </div>
    </div>`;
  };

  const renderColorNozzlePage = () => {
    const isMono = nozzleMode === 'mono' || inkSaver;
    const isMini = nozzleMode === 'mini';
    const colors = isMono
      ? [
          { name: 'Schwarz (K)', hex: '#000000' },
          { name: 'Dunkelgrau', hex: '#334155' },
          { name: 'Mittelgrau', hex: '#64748b' },
          { name: 'Hellgrau', hex: '#cbd5e1' },
        ]
      : [
          { name: 'Cyan (C)', hex: '#00aeef' },
          { name: 'Magenta (M)', hex: '#ec008c' },
          { name: 'Yellow (Y)', hex: '#fff200' },
          { name: 'Black (K)', hex: '#000000' },
        ];
    const barH = isMini ? '14mm' : '26mm';
    const steps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const nozzleSteps = (hex: string) =>
      `<div style="display:grid;grid-template-columns:repeat(16,1fr);gap:1mm;height:12mm;margin-bottom:2mm;">${Array.from({ length: 16 })
        .map(
          (_, i) =>
            `<div style="position:relative;height:100%;"><div style="position:absolute;left:0;right:0;top:${(i % 4) * 2.5}mm;height:0.55mm;background:${hex};"></div></div>`
        )
        .join('')}</div>`;

    return `<div class="pt-page" style="padding:12mm;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:2.5mm;margin-bottom:5mm;">
        <div style="font-size:16pt;font-weight:900;">Farb-, Deckungs- &amp; Düsentest</div>
        <div style="font-size:9pt;color:#475569;">${isMono ? 'Schwarz/Grau' : isMini ? 'Tinte sparen (kompakt)' : 'Vollfarb-Test (CMYK)'} · A4 Hochformat</div>
      </div>

      <div style="font-size:8.5pt;font-weight:700;margin-bottom:2mm;">1. Vollflächen (${isMono ? 'Graustufen' : 'CMYK-Grundfarben'})</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-bottom:5mm;">
        ${colors
          .map(
            (c) => `<div>
              <div style="height:${barH};background:${c.hex};border:0.8px solid #94a3b8;border-radius:1.5mm;"></div>
              <div style="font-size:7.5pt;font-weight:700;text-align:center;margin-top:1mm;">${c.name}</div>
            </div>`
          )
          .join('')}
      </div>

      ${!isMono ? `<div style="font-size:8.5pt;font-weight:700;margin-bottom:2mm;">2. Mischfarben (RGB + Grau + Hautton)</div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:3mm;margin-bottom:5mm;">
        ${[
          { n: 'Rot (M+Y)', h: '#ef4444' },
          { n: 'Grün (C+Y)', h: '#16a34a' },
          { n: 'Blau (C+M)', h: '#2563eb' },
          { n: 'Orange', h: '#f97316' },
          { n: 'Hautton', h: '#e6b89c' },
        ]
          .map(
            (c) => `<div><div style="height:${isMini ? '11mm' : '16mm'};background:${c.h};border:0.6px solid #cbd5e1;border-radius:1.2mm;"></div><div style="font-size:7pt;text-align:center;margin-top:0.8mm;">${c.n}</div></div>`
          )
          .join('')}
      </div>` : ''}

      <div style="font-size:8.5pt;font-weight:700;margin-bottom:2mm;">${isMono ? '2.' : '3.'} Abstufungen (10 % → 100 % Deckung)</div>
      ${colors
        .map(
          (c) => `<div style="display:grid;grid-template-columns:22mm repeat(10,1fr);gap:1mm;align-items:center;margin-bottom:1.8mm;">
            <div style="font-size:7pt;font-weight:700;">${c.name}</div>
            ${steps.map((s) => `<div style="height:${isMini ? '6mm' : '9mm'};background:${c.hex};opacity:${s / 100};border:0.4px solid #cbd5e1;display:flex;align-items:flex-end;justify-content:center;font-size:5.5pt;color:${s >= 60 && c.hex !== '#fff200' ? '#fff' : '#0f172a'};">${s}%</div>`).join('')}
          </div>`
        )
        .join('')}

      <div style="font-size:8.5pt;font-weight:700;margin:5mm 0 2mm;">${isMono ? '3.' : '4.'} Düsen-Treppenmuster (Lücken = verstopfte Düse)</div>
      <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;">
        ${colors.map((c) => `<div style="font-size:6.5pt;font-weight:700;color:#334155;">${c.name}</div>${nozzleSteps(c.hex)}`).join('')}
      </div>

      <div style="font-size:8.5pt;font-weight:700;margin:5mm 0 2mm;">${isMono ? '4.' : '5.'} Feine Haarlinien (0,25 pt bis 2 pt)</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm;">
        <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;">
          ${['0.25pt', '0.5pt', '0.75pt', '1pt', '1.5pt', '2pt']
            .map((w) => `<div style="display:flex;align-items:center;gap:3mm;margin:2.2mm 0;"><span style="font-size:6.5pt;width:12mm;">${w}</span><div style="flex:1;height:${w};background:#0f172a;"></div></div>`)
            .join('')}
        </div>
        <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;display:flex;flex-direction:column;justify-content:center;align-items:center;">
          ${buildSiemensStarSvg(32, 36)}
          <div style="font-size:6.5pt;color:#475569;margin-top:1mm;">Schärfe- &amp; Streifenkontrolle</div>
        </div>
      </div>

      <div style="position:absolute;bottom:10mm;left:12mm;right:12mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#475569;border-top:1px solid #cbd5e1;padding-top:1.8mm;">
        <span>Prüfung: ☐ Keine weißen Streifen  ☐ Saubere Kanten  ☐ Richtige Farben</span>
        <span>Drucker Tester · A4</span>
      </div>
    </div>`;
  };

  const renderSharpnessPage = () => `<div class="pt-page" style="padding:12mm;">
    <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:2.5mm;margin-bottom:4mm;">
      <div style="font-size:16pt;font-weight:900;">Schrift- &amp; Schärfe-Test</div>
      <div style="font-size:9pt;color:#475569;">4 pt bis 36 pt · Umlaute · Negativdruck</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 56mm;gap:5mm;margin-bottom:5mm;">
      <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3.5mm;">
        ${[4, 5, 6, 7, 8, 9, 10, 12, 14, 18, 24]
          .map(
            (sz) =>
              `<div style="font-size:${sz}pt;line-height:1.25;margin-bottom:1.2mm;white-space:nowrap;overflow:hidden;"><strong>${sz}pt:</strong> Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich. 0123456789</div>`
          )
          .join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:4mm;">
        <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;text-align:center;">
          ${buildSiemensStarSvg(46, 48)}
          <div style="font-size:7pt;font-weight:700;margin-top:1.5mm;">Siemensstern (48 Strahlen)</div>
          <div style="font-size:6.3pt;color:#475569;">Je kleiner der verwaschene Kreis in der Mitte, desto schärfer der Druck.</div>
        </div>
        <div style="background:#0f172a;color:#fff;border-radius:2mm;padding:3.5mm;">
          <div style="font-size:11pt;font-weight:800;margin-bottom:1.5mm;">Negativdruck</div>
          ${[6, 8, 10, 12]
            .map((sz) => `<div style="font-size:${sz}pt;line-height:1.3;">${sz} pt: Weiß auf Schwarz</div>`)
            .join('')}
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-bottom:5mm;">
      <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;font-family:Arial,sans-serif;">
        <div style="font-size:8pt;font-weight:800;margin-bottom:1mm;">Sans-Serif (Arial)</div>
        <div style="font-size:9pt;line-height:1.45;">Aa Bb Cc Dd Ee Ff Gg<br/>Ää Öö Üü ß € @ &amp; % #<br/><strong>Fett</strong> · <em>Kursiv</em> · <u>Linie</u></div>
      </div>
      <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;font-family:Georgia,serif;">
        <div style="font-size:8pt;font-weight:800;margin-bottom:1mm;">Serif (Georgia)</div>
        <div style="font-size:9pt;line-height:1.45;">Aa Bb Cc Dd Ee Ff Gg<br/>Ää Öö Üü ß € @ &amp; % #<br/><strong>Fett</strong> · <em>Kursiv</em> · <u>Linie</u></div>
      </div>
      <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3mm;font-family:'Courier New',monospace;">
        <div style="font-size:8pt;font-weight:800;margin-bottom:1mm;">Monospace</div>
        <div style="font-size:8.5pt;line-height:1.45;">0123456789 +-×÷=<br/>|Il1 O0 {} [] &lt;&gt;<br/><strong>Fett</strong> · <em>Kursiv</em></div>
      </div>
    </div>

    <div style="border:1px solid #cbd5e1;border-radius:2mm;padding:3.5mm;">
      <div style="font-size:32pt;font-weight:900;letter-spacing:-0.02em;line-height:1.1;">32 pt Überschrift — ÄÖÜß</div>
      <div style="font-size:10pt;color:#334155;margin-top:2mm;line-height:1.5;">
        Arbeitsblatt-Lesbarkeit: Ein guter Drucker stellt auch feine Buchstaben, Brüche (½, ¾, ⅝), Klammern und dünne Kästchen sauber dar, ohne dass Tinte verläuft oder Buchstaben Schatten bilden.
      </div>
    </div>

    <div style="position:absolute;bottom:10mm;left:12mm;right:12mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#475569;border-top:1px solid #cbd5e1;padding-top:1.8mm;">
      <span>Prüfung: ☐ 6 pt klar lesbar  ☐ Keine Doppellinien/Schatten  ☐ Umlaute korrekt</span>
      <span>Drucker Tester · A4</span>
    </div>
  </div>`;

  const renderMarginRulerPage = () => {
    const borders = [3, 5, 8, 10, 12, 15, 20];
    return `<div class="pt-page">
      ${borders
        .map(
          (mm) =>
            `<div style="position:absolute;inset:${mm}mm;border:${mm === 10 ? '0.6mm' : '0.3mm'} ${mm % 2 === 0 ? 'solid' : 'dashed'} ${mm === 10 ? '#0f172a' : '#475569'};pointer-events:none;">
              <span style="position:absolute;top:0.5mm;left:2mm;font-size:5.8pt;font-weight:700;background:#fff;padding:0 1mm;">${mm} mm</span>
            </div>`
        )
        .join('')}

      <div style="position:absolute;top:24mm;left:25mm;right:25mm;font-size:14pt;font-weight:900;">
        Rand- &amp; Maßstab-Test (100 % echte Größe)
        <div style="font-size:8.2pt;font-weight:500;color:#475569;margin-top:1mm;">Lege ein echtes Lineal an! Wichtig: Im Druckdialog „Tatsächliche Größe / 100 %“ wählen (nicht „An Seite anpassen“).</div>
      </div>

      <div style="position:absolute;top:46mm;left:25mm;right:25mm;height:12mm;border-bottom:1.2px solid #0f172a;">
        ${buildRulerMarks(160, false)}
        <div style="position:absolute;right:0;top:0;font-size:6.8pt;font-weight:700;">16 cm X-Lineal</div>
      </div>

      <div style="position:absolute;top:68mm;left:25mm;width:12mm;height:160mm;border-right:1.2px solid #0f172a;">
        ${buildRulerMarks(160, true)}
      </div>

      <div style="position:absolute;top:76mm;left:55mm;width:100mm;height:100mm;border:2px solid #0f172a;background:rgba(241,245,249,0.5);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
        <div style="font-size:18pt;font-weight:900;">100 × 100 mm</div>
        <div style="font-size:9pt;font-weight:700;color:#334155;margin-top:2mm;">exakt 10 cm × 10 cm</div>
        <div style="font-size:7.5pt;color:#475569;margin-top:3mm;max-width:74mm;">Wenn dieses Quadrat genau 10 cm breit und 10 cm hoch ist, druckt dein Drucker maßstabsgetreu!</div>
        <div style="width:50mm;height:50mm;border:1px dashed #64748b;margin-top:5mm;display:flex;align-items:center;justify-content:center;font-size:7.5pt;font-weight:700;">50 × 50 mm</div>
      </div>

      <div style="position:absolute;top:186mm;left:55mm;right:25mm;font-size:8pt;border:1px solid #94a3b8;border-radius:2mm;padding:3mm 4mm;background:#fff;">
        <strong>Nicht bedruckbarer Rand meines Druckers:</strong><br/>
        Erster vollständig sichtbarer Rahmen: &nbsp; Oben: ____ mm · Unten: ____ mm · Links: ____ mm · Rechts: ____ mm
      </div>
    </div>`;
  };

  const renderGrayscalePage = () => {
    const steps16 = Array.from({ length: 16 }).map((_, i) => Math.round((i * 100) / 15));
    return `<div class="pt-page" style="padding:12mm;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0f172a;padding-bottom:2.5mm;margin-bottom:5mm;">
        <div style="font-size:16pt;font-weight:900;">Graustufen- &amp; Kontrast-Test</div>
        <div style="font-size:9pt;color:#475569;">16 Stufen · Schatten · Raster</div>
      </div>

      <div style="font-size:9pt;font-weight:700;margin-bottom:2mm;">1. 16-stufige Grautreppe (0 % Weiß bis 100 % Tiefschwarz)</div>
      <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:2mm;margin-bottom:6mm;">
        ${steps16
          .map((p) => {
            const v = Math.round(255 * (1 - p / 100));
            return `<div style="height:24mm;background:rgb(${v},${v},${v});border:0.6px solid #64748b;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1.5mm;font-size:8pt;font-weight:700;color:${p >= 55 ? '#fff' : '#0f172a'};">${p}%</div>`;
          })
          .join('')}
      </div>

      <div style="font-size:9pt;font-weight:700;margin-bottom:2mm;">2. Weicher Verlauf (prüft Streifenbildung / Banding)</div>
      <div style="height:22mm;background:linear-gradient(to right,#000000,#ffffff);border:1px solid #0f172a;border-radius:1.5mm;margin-bottom:6mm;"></div>

      <div style="font-size:9pt;font-weight:700;margin-bottom:2mm;">3. Feine Schraffur &amp; Punkt-Raster</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-bottom:6mm;">
        <div style="height:30mm;border:1px solid #0f172a;background-image:repeating-linear-gradient(45deg,#0f172a 0,#0f172a 0.35mm,#fff 0.35mm,#fff 2mm);display:flex;align-items:flex-end;justify-content:center;"><span style="background:#fff;padding:0.5mm 2mm;font-size:7pt;font-weight:700;margin-bottom:1mm;">Schraffur 45°</span></div>
        <div style="height:30mm;border:1px solid #0f172a;background-image:repeating-linear-gradient(0deg,#0f172a 0,#0f172a 0.3mm,#fff 0.3mm,#fff 1.6mm);display:flex;align-items:flex-end;justify-content:center;"><span style="background:#fff;padding:0.5mm 2mm;font-size:7pt;font-weight:700;margin-bottom:1mm;">Horizontal</span></div>
        <div style="height:30mm;border:1px solid #0f172a;background-image:repeating-linear-gradient(90deg,#0f172a 0,#0f172a 0.3mm,#fff 0.3mm,#fff 1.6mm);display:flex;align-items:flex-end;justify-content:center;"><span style="background:#fff;padding:0.5mm 2mm;font-size:7pt;font-weight:700;margin-bottom:1mm;">Vertikal</span></div>
        <div style="height:30mm;border:1px solid #0f172a;background-image:radial-gradient(#0f172a 0.45mm,transparent 0.45mm);background-size:2mm 2mm;display:flex;align-items:flex-end;justify-content:center;"><span style="background:#fff;padding:0.5mm 2mm;font-size:7pt;font-weight:700;margin-bottom:1mm;">Punktraster</span></div>
      </div>

      <div style="font-size:9pt;font-weight:700;margin-bottom:2mm;">4. Extrem-Kontrast-Check</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm;">
        <div style="height:30mm;background:#111827;border:1px solid #000;display:flex;align-items:center;justify-content:center;font-size:11pt;font-weight:700;color:#334155;">Dunkelgrau auf Schwarz</div>
        <div style="height:30mm;background:#f8fafc;border:1px solid #94a3b8;display:flex;align-items:center;justify-content:center;font-size:11pt;font-weight:700;color:#cbd5e1;">Hellgrau auf Fast-Weiß</div>
      </div>

      <div style="position:absolute;bottom:10mm;left:12mm;right:12mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#475569;border-top:1px solid #cbd5e1;padding-top:1.8mm;">
        <span>Prüfung: ☐ 5 % und 93 % erkennbar  ☐ Gleichmäßiger Verlauf ohne Bänder</span>
        <span>Drucker Tester · A4</span>
      </div>
    </div>`;
  };

  const renderAlignmentPage = (label: string) => `<div class="pt-page">
    <svg width="210mm" height="297mm" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <rect x="10" y="10" width="190" height="277" fill="none" stroke="#0f172a" stroke-width="0.6"/>
      <rect x="20" y="20" width="170" height="257" fill="none" stroke="#64748b" stroke-width="0.35" stroke-dasharray="3,2"/>
      <line x1="105" y1="0" x2="105" y2="297" stroke="#0f172a" stroke-width="0.45"/>
      <line x1="0" y1="148.5" x2="210" y2="148.5" stroke="#0f172a" stroke-width="0.45"/>
      <line x1="10" y1="10" x2="200" y2="287" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="4,3"/>
      <line x1="200" y1="10" x2="10" y2="287" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="4,3"/>
      <circle cx="105" cy="148.5" r="36" fill="#fff" stroke="#0f172a" stroke-width="0.7"/>
      <circle cx="105" cy="148.5" r="20" fill="none" stroke="#0f172a" stroke-width="0.4"/>
      <circle cx="105" cy="148.5" r="5" fill="none" stroke="#0f172a" stroke-width="0.5"/>
      <text x="105" y="143" text-anchor="middle" font-family="Arial" font-size="6.5" font-weight="800" fill="#0f172a">EINZUG &amp; SCHIEFLAGE</text>
      <text x="105" y="158" text-anchor="middle" font-family="Arial" font-size="5" fill="#334155">${escapeHtml(label)}</text>
      <rect x="14" y="14" width="16" height="16" fill="none" stroke="#0f172a" stroke-width="0.6"/>
      <rect x="180" y="14" width="16" height="16" fill="none" stroke="#0f172a" stroke-width="0.6"/>
      <rect x="14" y="267" width="16" height="16" fill="none" stroke="#0f172a" stroke-width="0.6"/>
      <rect x="180" y="267" width="16" height="16" fill="none" stroke="#0f172a" stroke-width="0.6"/>
      <text x="105" y="17" text-anchor="middle" font-family="Arial" font-size="4.2" font-weight="700" fill="#0f172a">↑ OBEN (10 mm Linie)</text>
      <text x="105" y="283" text-anchor="middle" font-family="Arial" font-size="4.2" font-weight="700" fill="#0f172a">↓ UNTEN (10 mm Linie)</text>
    </svg>
  </div>`;

  const renderImageTestPage = () => {
    const src = customImageUrl || calibrationUrl;
    const filterCss = `brightness(${imageBrightness}%) contrast(${imageContrast}%)${imageGrayscale || inkSaver ? ' grayscale(100%)' : ''}`;
    const footerH = imageShowFooter ? 9 : 0;
    const availW = (imageLandscape ? 297 : 210) - imageMarginMm * 2;
    const availH = (imageLandscape ? 210 : 297) - imageMarginMm * 2 - footerH;

    let inner = '';
    if (imageFit === 'tile4') {
      inner = `<div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3mm;width:${availW}mm;height:${availH}mm;">
        ${Array.from({ length: 4 })
          .map(
            () => `<div style="border:0.8px dashed #94a3b8;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff;">
              <img src="${src}" alt="Testbild" style="width:100%;height:100%;object-fit:cover;filter:${filterCss};"/>
            </div>`
          )
          .join('')}
      </div>`;
    } else if (imageFit === 'center') {
      inner = `<div style="width:${availW}mm;height:${availH}mm;display:flex;align-items:center;justify-content:center;background:#fff;">
        <img src="${src}" alt="Testbild" style="max-width:75%;max-height:75%;filter:${filterCss};border:0.5px solid #cbd5e1;"/>
      </div>`;
    } else {
      inner = `<div style="width:${availW}mm;height:${availH}mm;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff;">
        <img src="${src}" alt="Testbild" style="width:100%;height:100%;object-fit:${imageFit};filter:${filterCss};"/>
      </div>`;
    }

    return `<div class="pt-page" style="width:${imageLandscape ? '297mm' : '210mm'};height:${imageLandscape ? '210mm' : '297mm'};padding:${imageMarginMm}mm;display:flex;flex-direction:column;justify-content:space-between;">
      ${inner}
      ${
        imageShowFooter
          ? `<div style="height:8mm;display:flex;align-items:center;justify-content:space-between;font-size:7pt;color:#475569;border-top:0.8px solid #cbd5e1;padding:0 1mm;">
              <span>Bild: ${escapeHtml(customImageName || 'Kalibrierungs-Testbild')}</span>
              <span>Modus: ${imageFit} · Rand: ${imageMarginMm} mm · Helligkeit: ${imageBrightness}% · Kontrast: ${imageContrast}%</span>
            </div>`
          : ''
      }
    </div>`;
  };

  const printPayload = useMemo(() => {
    if (activeTool === 'duplex') {
      return {
        title: 'Drucker-Tester – Duplexdruck (2 Seiten)',
        landscape: duplexLandscape,
        html: renderDuplexPage(1) + renderDuplexPage(2),
      };
    }
    if (activeTool === 'imageTest') {
      return {
        title: 'Drucker-Tester – Bild auf A4',
        landscape: imageLandscape,
        html: renderImageTestPage(),
      };
    }
    if (activeTool === 'colorNozzle') {
      return {
        title: 'Drucker-Tester – Farb- & Düsentest',
        landscape: false,
        html: renderColorNozzlePage(),
      };
    }
    if (activeTool === 'marginRuler') {
      return {
        title: 'Drucker-Tester – Rand- & Maßstab-Test',
        landscape: false,
        html: renderMarginRulerPage(),
      };
    }
    if (activeTool === 'sharpness') {
      return {
        title: 'Drucker-Tester – Schrift & Schärfe',
        landscape: false,
        html: renderSharpnessPage(),
      };
    }
    if (activeTool === 'grayscale') {
      return {
        title: 'Drucker-Tester – Graustufen & Kontrast',
        landscape: false,
        html: renderGrayscalePage(),
      };
    }
    if (activeTool === 'alignment') {
      return {
        title: 'Drucker-Tester – Einzug & Schieflage',
        landscape: false,
        html: alignDuplex
          ? renderAlignmentPage('Seite 1 · Vorderseite') + renderAlignmentPage('Seite 2 · Rückseite')
          : renderAlignmentPage('Einzelseite'),
      };
    }
    // fullPack (4 pages A4 portrait)
    return {
      title: 'Drucker-Tester – Komplettpaket (4 Seiten)',
      landscape: false,
      html:
        renderDuplexPage(1, true) +
        renderDuplexPage(2, true) +
        renderColorNozzlePage() +
        renderMarginRulerPage(),
    };
  }, [
    activeTool,
    duplexBinding,
    duplexLandscape,
    duplexShowGrid,
    duplexNote,
    customImageUrl,
    customImageName,
    calibrationUrl,
    imageFit,
    imageLandscape,
    imageMarginMm,
    imageBrightness,
    imageContrast,
    imageGrayscale,
    imageShowFooter,
    nozzleMode,
    alignDuplex,
    inkSaver,
  ]);

  const activeMeta = TEST_TABS.find((t) => t.id === activeTool) || TEST_TABS[0];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Test Picker */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-[#141720]">
        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Drucker Tester
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Duplex, Bilder auf A4, Farben, Düsen, Ränder &amp; Schärfe testen.
          </p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {TEST_TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{t.label}</div>
                  <div className={`mt-0.5 truncate text-[11px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    {t.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center gap-1.5 overflow-x-auto md:hidden">
            {TEST_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  activeTool === t.id ? 'bg-[var(--accent)] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="hidden md:block">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">{activeMeta.label}</div>
            <div className="text-[11px] text-slate-500">{activeMeta.desc}</div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onToggleInkSaver}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                inkSaver
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" />
              {inkSaver ? 'Tinte sparen: AN' : 'Tinte sparen'}
            </button>
            <button
              onClick={() => openPrintDoc(printPayload.html, printPayload.title, printPayload.landscape, 0)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Printer className="h-3.5 w-3.5" /> Testseite drucken
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Controls Column */}
          <div className="w-full shrink-0 space-y-4 overflow-y-auto border-b border-slate-200 bg-white p-5 text-xs lg:w-80 lg:border-r lg:border-b-0 dark:border-slate-800 dark:bg-[#141720]">
            {activeTool === 'duplex' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block font-semibold">Ausrichtung</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setDuplexLandscape(false)}
                      className={`rounded-lg py-1.5 font-medium ${!duplexLandscape ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Hochformat
                    </button>
                    <button
                      onClick={() => setDuplexLandscape(true)}
                      className={`rounded-lg py-1.5 font-medium ${duplexLandscape ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Querformat
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Bindung im Druckdialog</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setDuplexBinding('long')}
                      className={`rounded-lg py-1.5 font-medium ${duplexBinding === 'long' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Lange Kante
                    </button>
                    <button
                      onClick={() => setDuplexBinding('short')}
                      className={`rounded-lg py-1.5 font-medium ${duplexBinding === 'short' ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                    >
                      Kurze Kante
                    </button>
                  </div>
                </div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={duplexShowGrid} onChange={(e) => setDuplexShowGrid(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  10-mm-Kontrollraster anzeigen
                </label>
                <div>
                  <label className="mb-1 block font-medium text-slate-500">Notiz / Druckername (optional)</label>
                  <input
                    value={duplexNote}
                    onChange={(e) => setDuplexNote(e.target.value)}
                    placeholder="z. B. Canon / HP / Epson Test #1"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-[11px] leading-relaxed text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
                  <strong>Tipp:</strong> Wähle im Druckdialog <em>Beidseitig / Duplex</em> und <em>Tatsächliche Größe (100 %)</em>. Nach dem Drucken das Blatt gegen eine Lampe halten!
                </div>
              </div>
            )}

            {activeTool === 'imageTest' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block font-semibold">Eigenes Bild laden</label>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] py-2 font-semibold text-white hover:bg-[var(--accent-hover)]"
                    >
                      <Upload className="h-3.5 w-3.5" /> Bild auswählen
                    </button>
                    {customImageUrl && (
                      <button
                        onClick={() => {
                          setCustomImageUrl('');
                          setCustomImageName('');
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 text-slate-500 hover:text-rose-600 dark:border-slate-700"
                        title="Zurück zum Testbild"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1 truncate text-[11px] text-slate-500">
                    Aktiv: {customImageName || 'Integriertes Farb-Kalibrierungsbild'}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">Ausrichtung</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => setImageLandscape(false)} className={`rounded-lg py-1.5 font-medium ${!imageLandscape ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Hochformat</button>
                    <button onClick={() => setImageLandscape(true)} className={`rounded-lg py-1.5 font-medium ${imageLandscape ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}>Querformat</button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">Bild-Anpassung auf A4</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([
                      { id: 'contain', label: 'Einpassen' },
                      { id: 'cover', label: 'Ausfüllen' },
                      { id: 'center', label: 'Zentriert (75 %)' },
                      { id: 'tile4', label: '4× Kachel (2×2)' },
                    ] as const).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setImageFit(m.id)}
                        className={`rounded-lg py-1.5 font-medium ${imageFit === m.id ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">Seitenrand</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([0, 5, 10] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setImageMarginMm(m)}
                        className={`rounded-lg py-1.5 font-medium ${imageMarginMm === m ? 'bg-[var(--accent)] text-white' : 'border border-slate-200 dark:border-slate-700'}`}
                      >
                        {m === 0 ? 'Randlos' : `${m} mm`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 flex justify-between font-medium"><span>Helligkeit</span><span className="font-mono-tabular">{imageBrightness}%</span></label>
                  <input type="range" min={50} max={150} value={imageBrightness} onChange={(e) => setImageBrightness(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                </div>
                <div>
                  <label className="mb-1 flex justify-between font-medium"><span>Kontrast</span><span className="font-mono-tabular">{imageContrast}%</span></label>
                  <input type="range" min={50} max={150} value={imageContrast} onChange={(e) => setImageContrast(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
                </div>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={imageGrayscale} onChange={(e) => setImageGrayscale(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  In Schwarz-Weiß testen
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={imageShowFooter} onChange={(e) => setImageShowFooter(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  Testdaten-Fußzeile drucken
                </label>
              </div>
            )}

            {activeTool === 'colorNozzle' && (
              <div className="space-y-3">
                <label className="block font-semibold">Modus</label>
                <div className="space-y-1.5">
                  {([
                    { id: 'full', label: 'Vollfarb-Test (CMYK)', d: 'Große Farbflächen + Mischfarben + Düsen' },
                    { id: 'mini', label: 'Kompakt (Tinte sparen)', d: 'Kleinere Felder, wenig Verbrauch' },
                    { id: 'mono', label: 'Nur Schwarz / Grau', d: 'Prüft nur schwarze Patrone/Toner' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setNozzleMode(m.id)}
                      className={`w-full rounded-lg border px-3 py-2 text-left ${nozzleMode === m.id ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-slate-900 dark:text-white' : 'border-slate-200 dark:border-slate-700'}`}
                    >
                      <div className="font-semibold">{m.label}</div>
                      <div className="text-[11px] text-slate-500">{m.d}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTool === 'marginRuler' && (
              <div className="space-y-2.5 text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">So testest du Ränder &amp; Größe:</p>
                <p>1. Im Druckdialog unbedingt <strong>„100 % / Tatsächliche Größe“</strong> wählen (nicht „Auf Seite anpassen“).</p>
                <p>2. Mit einem echten Lineal das <strong>100 × 100 mm Quadrat</strong> und beide Lineale nachmessen.</p>
                <p>3. Die konzentrischen Rahmen (3–20 mm) zeigen den exakten nicht bedruckbaren Rand deines Druckers.</p>
              </div>
            )}

            {activeTool === 'sharpness' && (
              <div className="space-y-2.5 text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Schärfe &amp; Lesbarkeit prüfen:</p>
                <p>Teste Schriftgrößen von <strong>4 pt bis 32 pt</strong>, Negativdruck (weiß auf schwarz), Umlaute sowie einen 48-strahligen Siemensstern.</p>
              </div>
            )}

            {activeTool === 'grayscale' && (
              <div className="space-y-2.5 text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Graustufen &amp; Raster prüfen:</p>
                <p>Die 16-stufige Grautreppe und der weiche Verlauf decken Streifenbildung (Banding) und zu helle/dunkle Schatten sofort auf.</p>
              </div>
            )}

            {activeTool === 'alignment' && (
              <div className="space-y-3">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={alignDuplex} onChange={(e) => setAlignDuplex(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  2 Seiten für Duplex-Ausrichtung drucken
                </label>
                <p className="text-[11px] text-slate-500">
                  Zeigt sofort, ob dein Papiereinzug schräg zieht (Diagonalen, Eck-Quadrate und Zentrierkreise).
                </p>
              </div>
            )}

            {activeTool === 'fullPack' && (
              <div className="space-y-2 text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">Enthaltene 4 Testseiten:</p>
                <ul className="list-disc space-y-1 pl-4 text-[11px]">
                  <li>Seite 1: Duplex Vorderseite</li>
                  <li>Seite 2: Duplex Rückseite</li>
                  <li>Seite 3: Farb-, Mischfarben- &amp; Düsentest</li>
                  <li>Seite 4: Rand-, Lineal- &amp; Maßstab-Test</li>
                </ul>
                <p className="pt-1 text-[11px] text-slate-500">
                  Perfekt zum ersten Einrichten eines neuen Druckers!
                </p>
              </div>
            )}
          </div>

          {/* Live Preview */}
          <div className="flex flex-1 flex-col items-center overflow-auto bg-[#e9ecf2] p-6 dark:bg-[#0b0d12]">
            {activeTool === 'duplex' && (
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Vorschau: Seite 1 &amp; Seite 2 untereinander (beim Drucken automatisch als 2 Seiten!)</span>
              </div>
            )}
            <div
              className={`w-full overflow-hidden rounded-lg bg-white shadow-xl ${
                printPayload.landscape ? 'max-w-[780px]' : 'max-w-[560px]'
              }`}
              style={{
                height: activeTool === 'duplex' || activeTool === 'fullPack' || (activeTool === 'alignment' && alignDuplex)
                  ? '900px'
                  : printPayload.landscape
                    ? '545px'
                    : '785px',
              }}
            >
              <iframe
                title="Drucker-Tester Vorschau"
                srcDoc={`<!doctype html><html lang="de"><head><meta charset="utf-8"/><style>*{box-sizing:border-box;}body{margin:0;background:#cbd5e1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:12px;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#0f172a;}.pt-page{position:relative;flex-shrink:0;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,0.12);overflow:hidden;zoom:${printPayload.landscape ? '0.67' : '0.67'};}</style></head><body>${printPayload.html}</body></html>`}
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
