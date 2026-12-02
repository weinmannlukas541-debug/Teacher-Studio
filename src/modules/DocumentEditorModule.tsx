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
  const activeDoc = documents.find((d) => d.id === selectedId) || documents[0];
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
  const dragState = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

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
      pages: [{ id: uid('pg'), html: '<h1>Überschrift</h1><p>Beginnen Sie hier mit Ihrem Text…</p>' }],
      floatingItems: [],
      updatedAt: new Date().toISOString(),
    };
    onChangeDocuments([newDoc, ...documents]);
    onSelectId(newDoc.id);
    setActivePageIdx(0);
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
    if (remaining[0]) onSelectId(remaining[0].id);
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
      width: type === 'shape' && shapeKind === 'line' ? 220 : 180,
      height: type === 'shape' && shapeKind === 'line' ? 24 : 90,
      content: type === 'textbox' ? 'Freies Textfeld (Doppelklick oder hier tippen)' : '',
      shapeKind,
      bgColor: type === 'textbox' ? '#f8fafc' : '#eff6ff',
      borderColor: '#3b82f6',
      textColor: '#0f172a',
      imageUrl,
    };
    updateDoc((doc) => ({ ...doc, floatingItems: [...doc.floatingItems, item] }));
    setSelectedFloatingId(item.id);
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

  const dimsMm = activeDoc
    ? activeDoc.paperFormat === 'custom'
      ? { w: activeDoc.customWidthMm, h: activeDoc.customHeightMm }
      : PAPER_SIZES_MM[activeDoc.paperFormat]
    : PAPER_SIZES_MM.A4;

  const pageWidthPx = Math.round(dimsMm.w * MM_TO_PX);
  const pageMinHeightPx = Math.round(dimsMm.h * MM_TO_PX);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Document List */}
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
          {filteredDocs.map((doc) => {
            const active = doc.id === activeDoc?.id;
            return (
              <div
                key={doc.id}
                onClick={() => {
                  onSelectId(doc.id);
                  setActivePageIdx(0);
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
                {documents.length > 1 && (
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
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Editor + Right Page Setup */}
      {activeDoc ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Document Ribbon Toolbar */}
          <div className="no-print flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#141720]">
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
                  const firstPage = pageRefs.current[0];
                  if (firstPage) exportElementToPng(firstPage, activeDoc.title);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                PNG
              </button>
              <button
                onClick={() => window.print()}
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
          <div className="flex flex-1 overflow-hidden">
            <div className="flex-1 overflow-auto bg-[#e9ecf2] p-8 dark:bg-[#0b0d12]">
              <div className="mx-auto flex flex-col items-center gap-8">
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
                      onClick={() => setActivePageIdx(idx)}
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
                      className={`print-only-page relative flex flex-col text-slate-900 shadow-lg transition-shadow ${
                        activePageIdx === idx ? 'ring-2 ring-[var(--accent)]/40' : ''
                      }`}
                    >
                      {/* Header */}
                      {activeDoc.headerText && (
                        <div className="mb-4 border-b border-slate-200 pb-2 text-xs text-slate-500">
                          {activeDoc.headerText}
                        </div>
                      )}

                      {/* Editable Content Area */}
                      <div
                        ref={(el) => {
                          editorRefs.current[idx] = el;
                          if (el && el.innerHTML !== page.html && document.activeElement !== el) {
                            el.innerHTML = page.html;
                          }
                        }}
                        contentEditable
                        suppressContentEditableWarning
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
                        .map((item) => (
                          <div
                            key={item.id}
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setSelectedFloatingId(item.id);
                              dragState.current = {
                                id: item.id,
                                startX: e.clientX,
                                startY: e.clientY,
                                origX: item.x,
                                origY: item.y,
                              };
                              const onMove = (ev: MouseEvent) => {
                                if (!dragState.current) return;
                                const dx = ev.clientX - dragState.current.startX;
                                const dy = ev.clientY - dragState.current.startY;
                                updateDoc((d) => ({
                                  ...d,
                                  floatingItems: d.floatingItems.map((fi) =>
                                    fi.id === item.id
                                      ? { ...fi, x: Math.max(0, dragState.current!.origX + dx), y: Math.max(0, dragState.current!.origY + dy) }
                                      : fi
                                  ),
                                }));
                              };
                              const onUp = () => {
                                dragState.current = null;
                                window.removeEventListener('mousemove', onMove);
                                window.removeEventListener('mouseup', onUp);
                              };
                              window.addEventListener('mousemove', onMove);
                              window.addEventListener('mouseup', onUp);
                            }}
                            style={{
                              left: `${item.x}px`,
                              top: `${item.y}px`,
                              width: `${item.width}px`,
                              height: `${item.height}px`,
                              backgroundColor: item.shapeKind === 'line' ? 'transparent' : item.bgColor,
                              border: item.shapeKind === 'line' ? 'none' : `1.5px solid ${item.borderColor || '#3b82f6'}`,
                              borderRadius: item.shapeKind === 'circle' ? '9999px' : '8px',
                              color: item.textColor || '#0f172a',
                            }}
                            className={`absolute cursor-move p-2.5 text-xs ${
                              selectedFloatingId === item.id ? 'ring-2 ring-[var(--accent)]' : ''
                            }`}
                          >
                            {item.shapeKind === 'line' ? (
                              <div className="mt-2 h-0.5 w-full bg-slate-800" />
                            ) : (
                              <textarea
                                value={item.content}
                                onMouseDown={(e) => e.stopPropagation()}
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
                            {selectedFloatingId === item.id && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateDoc((d) => ({
                                    ...d,
                                    floatingItems: d.floatingItems.filter((fi) => fi.id !== item.id),
                                  }));
                                }}
                                className="no-print absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white shadow"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        ))}

                      {/* Footer & Page Number */}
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

            {/* Right Page Setup Inspector */}
            <div className="no-print w-68 shrink-0 space-y-4 overflow-y-auto border-l border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#141720]">
              <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                Seiteneinrichtung & Design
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
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          Kein Dokument ausgewählt.
        </div>
      )}
    </div>
  );
};
