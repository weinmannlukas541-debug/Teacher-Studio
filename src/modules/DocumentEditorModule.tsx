import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Undo2,
  Redo2,
  Plus,
  Trash2,
  Copy,
  Download,
  Printer,
  Image as ImageIcon,
  Table as TableIcon,
  Square,
  Type,
  Minus,
  FilePlus,
  Highlighter,
  Palette,
  ClipboardCopy,
  Scissors,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import { DocumentProject, FloatingDocItem, MediaItem, PaperFormat, StudioFolder } from '../types/studio';
import { uid } from '../services/storage';
import { exportElementsToPdf, exportElementToPng, exportHtmlStringToDocx } from '../services/exportService';

interface DocumentEditorModuleProps {
  documents: DocumentProject[];
  folders: StudioFolder[];
  media: MediaItem[];
  selectedId?: string;
  onSelectId: (id: string) => void;
  onChangeDocuments: (docs: DocumentProject[]) => void;
  pendingInsert?: { kind: string; content: string; nonce: number } | null;
}

const PAPER_SIZES_MM: Record<PaperFormat, { w: number; h: number }> = {
  A4: { w: 210, h: 297 },
  A3: { w: 297, h: 420 },
  A5: { w: 148, h: 210 },
  custom: { w: 210, h: 297 },
};

const MM_TO_PX = 3.7795275591;

export const DocumentEditorModule: React.FC<DocumentEditorModuleProps> = ({
  documents,
  folders,
  media,
  selectedId,
  onSelectId,
  onChangeDocuments,
  pendingInsert,
}) => {
  const activeDoc = selectedId ? documents.find((d) => d.id === selectedId) : undefined;
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [selectedFloatingId, setSelectedFloatingId] = useState<string | null>(null);
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [fontFamily, setFontFamily] = useState('DM Sans');
  const [fontSize, setFontSize] = useState('3');
  const [exporting, setExporting] = useState(false);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const editorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateDoc = (updater: (doc: DocumentProject) => DocumentProject) => {
    if (!activeDoc) return;
    const updated = updater({ ...activeDoc, updatedAt: new Date().toISOString() });
    onChangeDocuments(documents.map((d) => (d.id === activeDoc.id ? updated : d)));
  };

  useEffect(() => {
    if (!pendingInsert || !activeDoc) return;
    const el = editorRefs.current[activePageIdx];
    const htmlChunk =
      pendingInsert.kind === 'svgImage'
        ? `<p><img src="${pendingInsert.content}" alt="Grafik" style="max-width:340px;height:auto;" /></p>`
        : `<p>${pendingInsert.content.replace(/\n/g, '<br/>')}</p>`;

    if (el) {
      el.innerHTML += htmlChunk;
      const newHtml = el.innerHTML;
      updateDoc((doc) => ({
        ...doc,
        pages: doc.pages.map((p, idx) => (idx === activePageIdx ? { ...p, html: newHtml } : p)),
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingInsert?.nonce]);

  const createNewDocument = () => {
    const newDoc: DocumentProject = {
      id: uid('doc'),
      title: 'Neues Dokument',
      paperFormat: 'A4',
      customWidthMm: 210,
      customHeightMm: 297,
      marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
      headerText: '',
      footerText: '',
      showPageNumbers: true,
      pageBgColor: '#ffffff',
      borderStyle: 'none',
      defaultFont: 'DM Sans',
      defaultFontSizePt: 11,
      lineHeight: 1.5,
      pages: [{ id: uid('pg'), html: '<h1>Überschrift</h1><p>Beginnen Sie hier mit Ihrem Text…</p>' }],
      floatingItems: [],
      updatedAt: new Date().toISOString(),
    };
    onChangeDocuments([newDoc, ...documents]);
    onSelectId(newDoc.id);
    setActivePageIdx(0);
    setSelectedFloatingId(null);
  };

  const duplicateDocument = () => {
    if (!activeDoc) return;
    const copy: DocumentProject = {
      ...JSON.parse(JSON.stringify(activeDoc)),
      id: uid('doc'),
      title: `${activeDoc.title} (Kopie)`,
      updatedAt: new Date().toISOString(),
    };
    onChangeDocuments([copy, ...documents]);
    onSelectId(copy.id);
  };

  const deleteDocument = (id: string) => {
    const remaining = documents.filter((d) => d.id !== id);
    onChangeDocuments(remaining);
    if (activeDoc?.id === id) onSelectId('');
  };

  const execCmd = (cmd: string, value?: string) => {
    const editor = editorRefs.current[activePageIdx];
    if (editor) editor.focus();
    document.execCommand(cmd, false, value);
    if (editor && activeDoc) {
      const html = editor.innerHTML;
      updateDoc((doc) => ({
        ...doc,
        pages: doc.pages.map((p, i) => (i === activePageIdx ? { ...p, html } : p)),
      }));
    }
  };

  const insertTable = () => {
    const tableHtml = `<table><tbody><tr><th>Spalte 1</th><th>Spalte 2</th><th>Spalte 3</th></tr><tr><td>Eintrag</td><td>Eintrag</td><td>Eintrag</td></tr><tr><td>Eintrag</td><td>Eintrag</td><td>Eintrag</td></tr></tbody></table><p></p>`;
    execCmd('insertHTML', tableHtml);
  };

  const addFloatingItem = (type: FloatingDocItem['type'], shapeKind?: FloatingDocItem['shapeKind'], imageUrl?: string) => {
    if (!activeDoc) return;
    const item: FloatingDocItem = {
      id: uid('fdoc'),
      pageIndex: activePageIdx,
      type,
      x: 80,
      y: 120,
      width: type === 'shape' && shapeKind === 'line' ? 220 : 200,
      height: type === 'shape' && shapeKind === 'line' ? 24 : 96,
      content: type === 'textbox' ? 'Freies Textfeld' : type === 'shape' && shapeKind !== 'line' ? 'Hinweis / Kasten' : '',
      shapeKind,
      bgColor: type === 'textbox' ? '#f8fafc' : '#eff6ff',
      borderColor: '#3b82f6',
      textColor: '#0f172a',
      fontSize: 12,
      borderWidth: 1.5,
      borderRadius: shapeKind === 'circle' ? 9999 : 8,
      imageUrl,
    };
    updateDoc((doc) => ({ ...doc, floatingItems: [...doc.floatingItems, item] }));
    setSelectedFloatingId(item.id);
  };

  const startFloatingDrag = (item: FloatingDocItem, mode: 'move' | 'resize', ev: React.MouseEvent) => {
    ev.stopPropagation();
    setSelectedFloatingId(item.id);
    const sx = ev.clientX;
    const sy = ev.clientY;
    const ox = item.x;
    const oy = item.y;
    const ow = item.width;
    const oh = item.height;

    const onMove = (m: MouseEvent) => {
      const dx = m.clientX - sx;
      const dy = m.clientY - sy;
      updateDoc((d) => ({
        ...d,
        floatingItems: d.floatingItems.map((fi) => {
          if (fi.id !== item.id) return fi;
          if (mode === 'move') {
            return { ...fi, x: Math.max(0, Math.round(ox + dx)), y: Math.max(0, Math.round(oy + dy)) };
          }
          return { ...fi, width: Math.max(60, Math.round(ow + dx)), height: Math.max(24, Math.round(oh + dy)) };
        }),
      }));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      execCmd('insertHTML', `<p><img src="${dataUrl}" alt="${file.name}" style="max-width:100%;height:auto;" /></p>`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExportPdf = async () => {
    if (!activeDoc) return;
    setSelectedFloatingId(null);
    setExporting(true);
    try {
      const validEls = pageRefs.current.slice(0, activeDoc.pages.length).filter((el): el is HTMLDivElement => Boolean(el));
      const fmt = activeDoc.paperFormat === 'custom' ? 'a4' : (activeDoc.paperFormat.toLowerCase() as 'a4' | 'a3' | 'a5');
      await exportElementsToPdf(validEls, activeDoc.title, 'portrait', fmt);
    } finally {
      setExporting(false);
    }
  };

  const filteredDocs = folderFilter === 'all' ? documents : documents.filter((d) => d.folderId === folderFilter);
  const selectedFloating = activeDoc?.floatingItems.find((fi) => fi.id === selectedFloatingId) || null;

  const updateSelectedFloating = (patch: Partial<FloatingDocItem>) => {
    if (!selectedFloating) return;
    updateDoc((d) => ({
      ...d,
      floatingItems: d.floatingItems.map((fi) => (fi.id === selectedFloating.id ? { ...fi, ...patch } : fi)),
    }));
  };

  const dimsMm = activeDoc
    ? activeDoc.paperFormat === 'custom'
      ? { w: activeDoc.customWidthMm, h: activeDoc.customHeightMm }
      : PAPER_SIZES_MM[activeDoc.paperFormat]
    : PAPER_SIZES_MM.A4;

  const pageWidthPx = Math.round(dimsMm.w * MM_TO_PX);
  const pageMinHeightPx = Math.round(dimsMm.h * MM_TO_PX);

  return (
    <div className="print-shell flex h-full overflow-hidden">
      {/* Left Document List */}
      {activeDoc && (
        <div className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <span className="font-display text-xs font-semibold text-slate-700 dark:text-slate-300">
            Dokumente ({filteredDocs.length})
          </span>
          <button
            onClick={createNewDocument}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            Neu
          </button>
        </div>

        <div className="border-b border-slate-100 p-2.5 dark:border-slate-800">
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">Alle Ordner</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {filteredDocs.length === 0 && (
            <p className="p-3 text-center text-[11px] text-slate-500">Noch kein Dokument erstellt.</p>
          )}
          {filteredDocs.map((doc) => {
            const active = doc.id === activeDoc?.id;
            return (
              <div
                key={doc.id}
                onClick={() => {
                  onSelectId(doc.id);
                  setActivePageIdx(0);
                  setSelectedFloatingId(null);
                }}
                className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate">{doc.title}</div>
                  <div className="text-[11px] font-normal text-slate-500">
                    {doc.paperFormat} · {doc.pages.length} {doc.pages.length === 1 ? 'Seite' : 'Seiten'}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteDocument(doc.id);
                  }}
                  className="hidden rounded p-1 text-slate-400 hover:text-red-600 group-hover:block"
                  title="Löschen"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
        </div>
      )}

      {/* Main Editor + Right Page Setup */}
      {activeDoc ? (
        <div className="print-shell flex flex-1 flex-col overflow-hidden">
          {/* Document Ribbon Toolbar */}
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
            <button
              onClick={() => onSelectId('')}
              className="mr-1 flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Zur Dokument-Auswahl"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Alle
            </button>
            <input
              value={activeDoc.title}
              onChange={(e) => updateDoc((d) => ({ ...d, title: e.target.value }))}
              className="mr-2 w-48 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />

            <button onClick={() => execCmd('undo')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Rückgängig">
              <Undo2 className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('redo')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Wiederholen">
              <Redo2 className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('copy')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Kopieren">
              <ClipboardCopy className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('cut')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Ausschneiden">
              <Scissors className="h-4 w-4" />
            </button>

            <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />

            <select
              onChange={(e) => execCmd('formatBlock', e.target.value)}
              defaultValue="P"
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="P">Absatz</option>
              <option value="H1">Überschrift 1</option>
              <option value="H2">Überschrift 2</option>
              <option value="H3">Überschrift 3</option>
            </select>

            <select
              value={fontFamily}
              onChange={(e) => {
                setFontFamily(e.target.value);
                execCmd('fontName', e.target.value);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="DM Sans">DM Sans</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Georgia">Georgia (Serif)</option>
              <option value="Arial">Arial</option>
              <option value="JetBrains Mono">JetBrains Mono</option>
            </select>

            <select
              value={fontSize}
              onChange={(e) => {
                setFontSize(e.target.value);
                execCmd('fontSize', e.target.value);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="2">10 pt</option>
              <option value="3">12 pt</option>
              <option value="4">14 pt</option>
              <option value="5">18 pt</option>
              <option value="6">24 pt</option>
              <option value="7">32 pt</option>
            </select>

            <button onClick={() => execCmd('bold')} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" title="Fett">
              <Bold className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('italic')} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" title="Kursiv">
              <Italic className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('underline')} className="rounded p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" title="Unterstrichen">
              <Underline className="h-4 w-4" />
            </button>

            <label className="flex cursor-pointer items-center gap-1 rounded p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" title="Textfarbe">
              <Palette className="h-4 w-4" />
              <input type="color" defaultValue="#0f172a" onChange={(e) => execCmd('foreColor', e.target.value)} className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0" />
            </label>
            <label className="flex cursor-pointer items-center gap-1 rounded p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800" title="Textmarker">
              <Highlighter className="h-4 w-4" />
              <input type="color" defaultValue="#fef08a" onChange={(e) => execCmd('hiliteColor', e.target.value)} className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0" />
            </label>

            <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />

            <button onClick={() => execCmd('justifyLeft')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Linksbündig">
              <AlignLeft className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('justifyCenter')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Zentriert">
              <AlignCenter className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('justifyRight')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Rechtsbündig">
              <AlignRight className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('justifyFull')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Blocksatz">
              <AlignJustify className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('insertUnorderedList')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Aufzählung">
              <List className="h-4 w-4" />
            </button>
            <button onClick={() => execCmd('insertOrderedList')} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" title="Nummerierung">
              <ListOrdered className="h-4 w-4" />
            </button>

            <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />

            <button onClick={insertTable} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" title="Tabelle einfügen">
              <TableIcon className="h-3.5 w-3.5" /> Tabelle
            </button>
            <button onClick={() => execCmd('insertHorizontalRule')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" title="Trennlinie">
              <Minus className="h-3.5 w-3.5" /> Linie
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" title="Bild hochladen">
              <ImageIcon className="h-3.5 w-3.5" /> Bild
            </button>
            <button onClick={() => setShowMediaPicker((v) => !v)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
              Mediathek
            </button>
            <button onClick={() => addFloatingItem('textbox')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
              <Type className="h-3.5 w-3.5" /> Textfeld
            </button>
            <button onClick={() => addFloatingItem('shape', 'rect')} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
              <Square className="h-3.5 w-3.5" /> Form
            </button>
            <button
              onClick={() => {
                updateDoc((doc) => ({
                  ...doc,
                  pages: [...doc.pages, { id: uid('pg'), html: '<p>Neue Seite…</p>' }],
                }));
                setActivePageIdx(activeDoc.pages.length);
              }}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <FilePlus className="h-3.5 w-3.5" /> Seitenumbruch
            </button>

            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

            <div className="ml-auto flex items-center gap-1.5">
              <button onClick={duplicateDocument} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200" title="Duplizieren">
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleExportPdf}
                disabled={exporting}
                className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting ? 'Export…' : 'PDF'}
              </button>
              <button
                onClick={() =>
                  exportHtmlStringToDocx(
                    activeDoc.title,
                    activeDoc.pages.map((p) => p.html),
                    activeDoc.title
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                DOCX
              </button>
              <button
                onClick={() => {
                  const firstPage = pageRefs.current[activePageIdx] || pageRefs.current[0];
                  if (firstPage) {
                    setSelectedFloatingId(null);
                    exportElementToPng(firstPage, activeDoc.title);
                  }
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                PNG
              </button>
              <button
                onClick={() => {
                  setSelectedFloatingId(null);
                  requestAnimationFrame(() => window.print());
                }}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                title="Drucken"
              >
                <Printer className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {showMediaPicker && (
            <div className="no-print flex items-center gap-3 overflow-x-auto border-b border-slate-200 bg-slate-50 px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-medium text-slate-500">Mediathek:</span>
              {media.length === 0 && (
                <span className="text-xs text-slate-400">Keine Medien gespeichert. Laden Sie im Bereich „Medien“ Bilder hoch.</span>
              )}
              {media.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    execCmd('insertHTML', `<p><img src="${m.dataUrl}" alt="${m.name}" style="max-width:320px;height:auto;" /></p>`);
                    setShowMediaPicker(false);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <img src={m.dataUrl} alt={m.name} className="h-6 w-6 rounded object-cover" />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          )}

          {/* Workspace Canvas + Right Inspector */}
          <div className="print-shell flex flex-1 overflow-hidden">
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedFloatingId(null);
              }}
              className="print-scroll-area flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]"
            >
              <div className="print-page-stack mx-auto flex flex-col items-center gap-8">
                {activeDoc.pages.map((page, idx) => {
                  const borderCss =
                    activeDoc.borderStyle === 'thin'
                      ? '1px solid #cbd5e1'
                      : activeDoc.borderStyle === 'double'
                      ? '4px double #64748b'
                      : activeDoc.borderStyle === 'rounded'
                      ? '2px solid #94a3b8'
                      : 'none';

                  return (
                    <div
                      key={page.id}
                      ref={(el) => {
                        pageRefs.current[idx] = el;
                      }}
                      onClick={() => {
                        setActivePageIdx(idx);
                        setSelectedFloatingId(null);
                      }}
                      style={{
                        width: `${pageWidthPx}px`,
                        minHeight: `${pageMinHeightPx}px`,
                        backgroundColor: activeDoc.pageBgColor,
                        paddingTop: `${activeDoc.marginsMm.top * MM_TO_PX}px`,
                        paddingRight: `${activeDoc.marginsMm.right * MM_TO_PX}px`,
                        paddingBottom: `${activeDoc.marginsMm.bottom * MM_TO_PX}px`,
                        paddingLeft: `${activeDoc.marginsMm.left * MM_TO_PX}px`,
                        border: borderCss,
                        borderRadius: activeDoc.borderStyle === 'rounded' ? '14px' : '2px',
                      }}
                      className={`print-only-page print-clean relative flex flex-col text-slate-900 shadow-lg transition-shadow ${
                        activePageIdx === idx ? 'ring-2 ring-[var(--accent)]/40' : ''
                      }`}
                    >
                      {activeDoc.headerText && (
                        <div className="mb-4 border-b border-slate-200 pb-2 text-xs text-slate-500">
                          {activeDoc.headerText}
                        </div>
                      )}

                      <div
                        ref={(el) => {
                          editorRefs.current[idx] = el;
                          if (el && el.innerHTML !== page.html && document.activeElement !== el) {
                            el.innerHTML = page.html;
                          }
                        }}
                        contentEditable
                        suppressContentEditableWarning
                        style={{
                          fontFamily: activeDoc.defaultFont || 'DM Sans',
                          fontSize: `${activeDoc.defaultFontSizePt || 11}pt`,
                          lineHeight: activeDoc.lineHeight || 1.5,
                        }}
                        onInput={(e) => {
                          const html = (e.target as HTMLDivElement).innerHTML;
                          updateDoc((d) => ({
                            ...d,
                            pages: d.pages.map((p, i) => (i === idx ? { ...p, html } : p)),
                          }));
                        }}
                        onDrop={(e) => {
                          const text = e.dataTransfer.getData('text/plain');
                          if (text) {
                            e.preventDefault();
                            execCmd('insertText', text);
                          }
                        }}
                        className="ts-prose flex-1 outline-none"
                      />

                      {/* Floating Elements (Textboxes / Shapes / Images) */}
                      {activeDoc.floatingItems
                        .filter((f) => f.pageIndex === idx)
                        .map((item) => {
                          const isSel = selectedFloatingId === item.id;
                          return (
                            <div
                              key={item.id}
                              onMouseDown={(e) => startFloatingDrag(item, 'move', e)}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedFloatingId(item.id);
                              }}
                              style={{
                                left: `${item.x}px`,
                                top: `${item.y}px`,
                                width: `${item.width}px`,
                                height: `${item.height}px`,
                                backgroundColor: item.shapeKind === 'line' ? 'transparent' : item.bgColor,
                                border:
                                  item.shapeKind === 'line'
                                    ? 'none'
                                    : `${item.borderWidth ?? 1.5}px solid ${item.borderColor || '#3b82f6'}`,
                                borderRadius:
                                  item.shapeKind === 'circle' ? '9999px' : `${item.borderRadius ?? 8}px`,
                                color: item.textColor || '#0f172a',
                                fontSize: `${item.fontSize || 12}px`,
                              }}
                              className={`print-clean absolute cursor-move p-2.5 ${
                                isSel ? 'ring-2 ring-[var(--accent)]' : ''
                              }`}
                            >
                              {item.shapeKind === 'line' ? (
                                <div
                                  style={{ backgroundColor: item.borderColor || '#1e293b' }}
                                  className="mt-2 h-0.5 w-full"
                                />
                              ) : (
                                <textarea
                                  value={item.content}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedFloatingId(item.id);
                                  }}
                                  onChange={(e) =>
                                    updateDoc((d) => ({
                                      ...d,
                                      floatingItems: d.floatingItems.map((fi) =>
                                        fi.id === item.id ? { ...fi, content: e.target.value } : fi
                                      ),
                                    }))
                                  }
                                  className="h-full w-full resize-none bg-transparent outline-none"
                                />
                              )}
                              {isSel && (
                                <>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateDoc((d) => ({
                                        ...d,
                                        floatingItems: d.floatingItems.filter((fi) => fi.id !== item.id),
                                      }));
                                      setSelectedFloatingId(null);
                                    }}
                                    className="no-print absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white shadow"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                  <div
                                    onMouseDown={(e) => startFloatingDrag(item, 'resize', e)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="no-print absolute bottom-0 right-0 h-3 w-3 cursor-nwse-resize rounded-tl bg-[var(--accent)]"
                                  />
                                </>
                              )}
                            </div>
                          );
                        })}

                      {(activeDoc.footerText || activeDoc.showPageNumbers) && (
                        <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-2 text-xs text-slate-500">
                          <span>{activeDoc.footerText}</span>
                          {activeDoc.showPageNumbers && (
                            <span className="font-mono-tabular">
                              Seite {idx + 1} von {activeDoc.pages.length}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Page Setup & Floating Element Inspector */}
            <div className="no-print w-72 shrink-0 space-y-4 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              {selectedFloating && (
                <div className="space-y-2.5 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xs font-semibold text-[var(--accent)]">
                      Schwebendes Element
                    </h3>
                    <button
                      onClick={() => {
                        updateDoc((d) => ({
                          ...d,
                          floatingItems: d.floatingItems.filter((fi) => fi.id !== selectedFloating.id),
                        }));
                        setSelectedFloatingId(null);
                      }}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {selectedFloating.type === 'shape' && (
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-500">Form</label>
                      <select
                        value={selectedFloating.shapeKind || 'rect'}
                        onChange={(e) =>
                          updateSelectedFloating({ shapeKind: e.target.value as FloatingDocItem['shapeKind'] })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      >
                        <option value="rect">Rechteck</option>
                        <option value="circle">Kreis / Ellipse</option>
                        <option value="line">Linie</option>
                      </select>
                    </div>
                  )}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-500">Füllung</label>
                      <input
                        type="color"
                        value={selectedFloating.bgColor || '#f8fafc'}
                        onChange={(e) => updateSelectedFloating({ bgColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-500">Rahmen</label>
                      <input
                        type="color"
                        value={selectedFloating.borderColor || '#3b82f6'}
                        onChange={(e) => updateSelectedFloating({ borderColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] text-slate-500">Text</label>
                      <input
                        type="color"
                        value={selectedFloating.textColor || '#0f172a'}
                        onChange={(e) => updateSelectedFloating({ textColor: e.target.value })}
                        className="h-7 w-full rounded border border-slate-200"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div>
                      <label className="block text-[10px] text-slate-500">Schrift px</label>
                      <input
                        type="number"
                        min={8}
                        max={48}
                        value={selectedFloating.fontSize || 12}
                        onChange={(e) => updateSelectedFloating({ fontSize: Number(e.target.value) || 12 })}
                        className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500">Breite</label>
                      <input
                        type="number"
                        value={selectedFloating.width}
                        onChange={(e) => updateSelectedFloating({ width: Math.max(40, Number(e.target.value) || 80) })}
                        className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500">Höhe</label>
                      <input
                        type="number"
                        value={selectedFloating.height}
                        onChange={(e) => updateSelectedFloating({ height: Math.max(20, Number(e.target.value) || 40) })}
                        className="w-full rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              )}

              <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                Seiteneinrichtung &amp; Design
              </h3>

              <div>
                <label className="mb-1 block text-xs text-slate-500">Ordner zuweisen</label>
                <select
                  value={activeDoc.folderId || ''}
                  onChange={(e) => updateDoc((d) => ({ ...d, folderId: e.target.value || undefined }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Kein Ordner</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Grundschrift</label>
                  <select
                    value={activeDoc.defaultFont || 'DM Sans'}
                    onChange={(e) => updateDoc((d) => ({ ...d, defaultFont: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="DM Sans">DM Sans</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Arial">Arial</option>
                    <option value="JetBrains Mono">Mono</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-500">Zeilenabstand</label>
                  <select
                    value={activeDoc.lineHeight || 1.5}
                    onChange={(e) => updateDoc((d) => ({ ...d, lineHeight: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value={1.2}>1,2 (Eng)</option>
                    <option value={1.5}>1,5 (Standard)</option>
                    <option value={1.8}>1,8 (Weit)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-500">Papierformat</label>
                <select
                  value={activeDoc.paperFormat}
                  onChange={(e) => updateDoc((d) => ({ ...d, paperFormat: e.target.value as PaperFormat }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="A4">DIN A4 (210 × 297 mm)</option>
                  <option value="A3">DIN A3 (297 × 420 mm)</option>
                  <option value="A5">DIN A5 (148 × 210 mm)</option>
                  <option value="custom">Eigene Größe</option>
                </select>
              </div>

              {activeDoc.paperFormat === 'custom' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Breite (mm)</label>
                    <input
                      type="number"
                      value={activeDoc.customWidthMm}
                      onChange={(e) => updateDoc((d) => ({ ...d, customWidthMm: Number(e.target.value) || 210 }))}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-500">Höhe (mm)</label>
                    <input
                      type="number"
                      value={activeDoc.customHeightMm}
                      onChange={(e) => updateDoc((d) => ({ ...d, customHeightMm: Number(e.target.value) || 297 }))}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs text-slate-500">Seitenränder (mm)</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['top', 'bottom', 'left', 'right'] as const).map((side) => (
                    <div key={side}>
                      <span className="text-[11px] text-slate-400">
                        {side === 'top' ? 'Oben' : side === 'bottom' ? 'Unten' : side === 'left' ? 'Links' : 'Rechts'}
                      </span>
                      <input
                        type="number"
                        min={5}
                        max={60}
                        value={activeDoc.marginsMm[side]}
                        onChange={(e) =>
                          updateDoc((d) => ({
                            ...d,
                            marginsMm: { ...d.marginsMm, [side]: Number(e.target.value) || 15 },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-500">Kopfzeile</label>
                <input
                  value={activeDoc.headerText}
                  onChange={(e) => updateDoc((d) => ({ ...d, headerText: e.target.value }))}
                  placeholder="Schule, Fach, Datum…"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-500">Fußzeile</label>
                <input
                  value={activeDoc.footerText}
                  onChange={(e) => updateDoc((d) => ({ ...d, footerText: e.target.value }))}
                  placeholder="Hinweis / Copyright…"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={activeDoc.showPageNumbers}
                  onChange={(e) => updateDoc((d) => ({ ...d, showPageNumbers: e.target.checked }))}
                  className="rounded accent-[var(--accent)]"
                />
                Seitenzahlen anzeigen
              </label>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Hintergrund</label>
                  <input
                    type="color"
                    value={activeDoc.pageBgColor}
                    onChange={(e) => updateDoc((d) => ({ ...d, pageBgColor: e.target.value }))}
                    className="h-8 w-full cursor-pointer rounded border border-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Seitenrahmen</label>
                  <select
                    value={activeDoc.borderStyle}
                    onChange={(e) => updateDoc((d) => ({ ...d, borderStyle: e.target.value as DocumentProject['borderStyle'] }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="none">Kein Rahmen</option>
                    <option value="thin">Schlicht</option>
                    <option value="double">Doppelt</option>
                    <option value="rounded">Abgerundet</option>
                  </select>
                </div>
              </div>

              {activeDoc.pages.length > 1 && (
                <button
                  onClick={() => {
                    updateDoc((d) => ({
                      ...d,
                      pages: d.pages.filter((_, i) => i !== activePageIdx),
                    }));
                    setActivePageIdx(Math.max(0, activePageIdx - 1));
                  }}
                  className="w-full rounded-lg border border-red-200 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/30"
                >
                  Aktuelle Seite ({activePageIdx + 1}) entfernen
                </button>
              )}
            </div>
          </div>
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#141720]">
            <FileText className="mx-auto mb-3 h-9 w-9 text-[var(--accent)]" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Noch kein Dokument vorhanden
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Erstellen Sie Briefe, Handouts, Protokolle oder mehrseitige Unterrichtstexte mit freier Formatierung, Tabellen, schwebenden Textfeldern und PDF/DOCX-Export.
            </p>
            <button
              onClick={createNewDocument}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" /> Neues Dokument erstellen
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto bg-[var(--surface-canvas)] p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Dokument auswählen
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Wählen Sie ein gespeichertes Dokument zum Bearbeiten aus oder erstellen Sie ein neues. ({documents.length} gespeichert)
                </p>
              </div>
              <div className="flex items-center gap-2">
                {folders.length > 0 && (
                  <select
                    value={folderFilter}
                    onChange={(e) => setFolderFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#141720]"
                  >
                    <option value="all">Alle Ordner</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  onClick={createNewDocument}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Plus className="h-4 w-4" /> Neues Dokument
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => {
                    onSelectId(doc.id);
                    setActivePageIdx(0);
                    setSelectedFloatingId(null);
                  }}
                  className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md dark:border-slate-800 dark:bg-[#141720]"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium dark:bg-slate-800">
                        {doc.paperFormat} · {doc.pages.length} {doc.pages.length === 1 ? 'Seite' : 'Seiten'}
                      </span>
                      <span>{new Date(doc.updatedAt).toLocaleDateString('de-DE')}</span>
                    </div>
                    <h3 className="font-display line-clamp-1 text-sm font-semibold text-slate-900 group-hover:text-[var(--accent)] dark:text-white">
                      {doc.title}
                    </h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold text-[var(--accent)]">Öffnen &amp; bearbeiten →</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteDocument(doc.id);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                      title="Löschen"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
