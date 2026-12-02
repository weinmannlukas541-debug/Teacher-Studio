import React, { useRef, useState } from 'react';
import { Upload, Crop, Trash2, Plus, FileText, LayoutGrid, Presentation, BarChart3 } from 'lucide-react';
import { MediaItem, ModuleId } from '../types/studio';
import { uid } from '../services/storage';

interface MediaLibraryModuleProps {
  media: MediaItem[];
  onChangeMedia: (list: MediaItem[]) => void;
  onInsertIntoModule: (targetModule: ModuleId, dataUrl: string, name: string) => void;
}

const PRESET_VECTOR_GRAPHICS: { name: string; category: MediaItem['category']; svg: string }[] = [
  {
    name: 'Koordinatenkreuz Leer',
    category: 'Grafik',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ffffff"/><g stroke="#e2e8f0" stroke-width="1">${Array.from({ length: 19 }).map((_, i) => `<line x1="${20 + i * 20}" y1="10" x2="${20 + i * 20}" y2="290"/>`).join('')}${Array.from({ length: 14 }).map((_, i) => `<line x1="10" y1="${20 + i * 20}" x2="390" y2="${20 + i * 20}"/>`).join('')}</g><line x1="20" y1="150" x2="380" y2="150" stroke="#0f172a" stroke-width="2"/><line x1="200" y1="280" x2="200" y2="20" stroke="#0f172a" stroke-width="2"/></svg>`,
  },
  {
    name: 'Kreislauf-Diagramm (4 Schritte)',
    category: 'Diagramm',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280" viewBox="0 0 400 280"><rect width="400" height="280" fill="#ffffff"/><rect x="30" y="30" width="140" height="60" rx="10" fill="#eff6ff" stroke="#3b82f6" stroke-width="2"/><text x="100" y="65" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#1e3a8a">1. Einstieg</text><rect x="230" y="30" width="140" height="60" rx="10" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/><text x="300" y="65" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#065f46">2. Erarbeitung</text><rect x="230" y="180" width="140" height="60" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="300" y="215" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#78350f">3. Sicherung</text><rect x="30" y="180" width="140" height="60" rx="10" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><text x="100" y="215" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#0f172a">4. Reflexion</text><path d="M175 60 H222 M300 95 V172 M225 210 H178 M100 175 V98" stroke="#475569" stroke-width="2" fill="none"/></svg>`,
  },
  {
    name: 'Pro & Contra Waage',
    category: 'Grafik',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="#ffffff"/><polygon points="180,230 220,230 200,190" fill="#334155"/><line x1="200" y1="60" x2="200" y2="195" stroke="#334155" stroke-width="4"/><line x1="70" y1="80" x2="330" y2="80" stroke="#0f172a" stroke-width="3"/><rect x="40" y="100" width="110" height="70" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="95" y="140" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#14532d">PRO</text><rect x="250" y="100" width="110" height="70" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="305" y="140" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="bold" fill="#7f1d1d">CONTRA</text></svg>`,
  },
];

export const MediaLibraryModule: React.FC<MediaLibraryModuleProps> = ({
  media,
  onChangeMedia,
  onInsertIntoModule,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(100);
  const [cropH, setCropH] = useState(100);
  const [scalePct, setScalePct] = useState(100);
  const [catFilter, setCatFilter] = useState<'Alle' | MediaItem['category']>('Alle');

  const uploadRef = useRef<HTMLInputElement | null>(null);
  const selectedItem = media.find((m) => m.id === selectedId) || null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        const img = new Image();
        img.onload = () => {
          const item: MediaItem = {
            id: uid('med'),
            name: file.name.replace(/\.[^.]+$/, ''),
            category: 'Bild',
            dataUrl,
            width: img.width,
            height: img.height,
            createdAt: new Date().toISOString().slice(0, 10),
          };
          onChangeMedia([item, ...media]);
          setSelectedId(item.id);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const applyCropAndScale = () => {
    if (!selectedItem) return;
    const img = new Image();
    img.onload = () => {
      const sx = Math.round((cropX / 100) * img.width);
      const sy = Math.round((cropY / 100) * img.height);
      const sw = Math.max(20, Math.round((cropW / 100) * img.width));
      const sh = Math.max(20, Math.round((cropH / 100) * img.height));
      const targetW = Math.max(20, Math.round((sw * scalePct) / 100));
      const targetH = Math.max(20, Math.round((sh * scalePct) / 100));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      const newUrl = canvas.toDataURL('image/png');
      onChangeMedia(
        media.map((m) => (m.id === selectedItem.id ? { ...m, dataUrl: newUrl, width: targetW, height: targetH } : m))
      );
      setCropX(0);
      setCropY(0);
      setCropW(100);
      setCropH(100);
      setScalePct(100);
    };
    img.src = selectedItem.dataUrl;
  };

  const filtered = catFilter === 'Alle' ? media : media.filter((m) => m.category === catFilter);

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h1 className="font-display text-2xl font-semibold">Medienbibliothek</h1>
            <p className="text-xs text-slate-500">
              Bilder hochladen, zuschneiden, skalieren, Grafiken erstellen und direkt in Dokumente einfügen
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['Alle', 'Bild', 'Grafik', 'Diagramm'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCatFilter(c)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    catFilter === c ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={() => uploadRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
            >
              <Upload className="h-4 w-4" /> Medien hochladen
            </button>
            <input ref={uploadRef} type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
          </div>
        </div>

        {/* Built-in Vector Graphics & Diagrams */}
        <div>
          <h2 className="font-display mb-2.5 text-xs font-semibold text-slate-500">
            Schul-Grafiken & Diagramm-Bausteine hinzufügen
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PRESET_VECTOR_GRAPHICS.map((g) => {
              const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(g.svg)}`;
              return (
                <div
                  key={g.name}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div className="flex items-center gap-3">
                    <img src={url} alt={g.name} className="h-12 w-16 rounded border border-slate-200 bg-white object-contain" />
                    <div>
                      <div className="text-xs font-semibold">{g.name}</div>
                      <div className="text-[11px] text-slate-500">{g.category}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const item: MediaItem = {
                        id: uid('med'),
                        name: g.name,
                        category: g.category,
                        dataUrl: url,
                        width: 400,
                        height: 280,
                        createdAt: new Date().toISOString().slice(0, 10),
                      };
                      onChangeMedia([item, ...media]);
                      setSelectedId(item.id);
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
                    title="Zur Bibliothek hinzufügen"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Media Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#141720]">
            <BarChart3 className="mx-auto mb-3 h-8 w-8 text-slate-400" />
            <p className="text-sm font-medium">Noch keine eigenen Medien gespeichert</p>
            <p className="mt-1 text-xs text-slate-500">
              Laden Sie Fotos, Scans oder Skizzen hoch oder fügen Sie oben eine Schul-Grafik hinzu.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`cursor-pointer overflow-hidden rounded-2xl border bg-white transition-all dark:bg-[#141720] ${
                  selectedId === item.id
                    ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/20'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                }`}
              >
                <div className="h-36 bg-slate-100 p-2 dark:bg-slate-900">
                  <img src={item.dataUrl} alt={item.name} className="h-full w-full object-contain" />
                </div>
                <div className="p-3">
                  <div className="truncate text-xs font-semibold">{item.name}</div>
                  <div className="font-mono-tabular text-[11px] text-slate-500">
                    {item.category} · {item.width}×{item.height} px
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Crop/Scale & Insert Inspector */}
      {selectedItem && (
        <div className="w-80 shrink-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#141720]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">Bild bearbeiten</h3>
            <button
              onClick={() => {
                onChangeMedia(media.filter((m) => m.id !== selectedItem.id));
                setSelectedId(null);
              }}
              className="text-red-500 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <input
            value={selectedItem.name}
            onChange={(e) =>
              onChangeMedia(media.map((m) => (m.id === selectedItem.id ? { ...m, name: e.target.value } : m)))
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          />

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <Crop className="h-3.5 w-3.5 text-[var(--accent)]" /> Zuschneiden & Skalieren
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <label>
                Links ({cropX}%)
                <input type="range" min={0} max={70} value={cropX} onChange={(e) => setCropX(Number(e.target.value))} className="w-full" />
              </label>
              <label>
                Oben ({cropY}%)
                <input type="range" min={0} max={70} value={cropY} onChange={(e) => setCropY(Number(e.target.value))} className="w-full" />
              </label>
              <label>
                Breite ({cropW}%)
                <input type="range" min={20} max={100} value={cropW} onChange={(e) => setCropW(Number(e.target.value))} className="w-full" />
              </label>
              <label>
                Höhe ({cropH}%)
                <input type="range" min={20} max={100} value={cropH} onChange={(e) => setCropH(Number(e.target.value))} className="w-full" />
              </label>
            </div>
            <label className="block text-[11px]">
              Skalierung ({scalePct}%)
              <input type="range" min={25} max={150} value={scalePct} onChange={(e) => setScalePct(Number(e.target.value))} className="w-full" />
            </label>
            <button
              onClick={applyCropAndScale}
              className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-medium text-white dark:bg-slate-100 dark:text-slate-900"
            >
              Zuschnitt & Skalierung anwenden
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold">Direkt einfügen in:</div>
            <button
              onClick={() => onInsertIntoModule('documents', selectedItem.dataUrl, selectedItem.name)}
              className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium hover:border-[var(--accent)] dark:border-slate-700"
            >
              <FileText className="h-4 w-4 text-[var(--accent)]" /> Aktuelles Dokument
            </button>
            <button
              onClick={() => onInsertIntoModule('worksheets', selectedItem.dataUrl, selectedItem.name)}
              className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium hover:border-[var(--accent)] dark:border-slate-700"
            >
              <LayoutGrid className="h-4 w-4 text-[var(--accent)]" /> Aktuelles Arbeitsblatt
            </button>
            <button
              onClick={() => onInsertIntoModule('presentations', selectedItem.dataUrl, selectedItem.name)}
              className="flex w-full items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium hover:border-[var(--accent)] dark:border-slate-700"
            >
              <Presentation className="h-4 w-4 text-[var(--accent)]" /> Aktuelle Präsentation
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
