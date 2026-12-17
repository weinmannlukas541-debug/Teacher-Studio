import React, { useRef, useState } from 'react';
import { X, Upload, Image as ImageIcon, Sparkles, Link as LinkIcon } from 'lucide-react';
import { MediaItem } from '../types/studio';
import { SCHOOL_CLIPARTS } from '../data/worksheetDesigns';

interface WorksheetImagePickerModalProps {
  open: boolean;
  onClose: () => void;
  media: MediaItem[];
  onInsertImage: (payload: { imageUrl: string; title?: string; caption?: string; imageFit?: 'contain' | 'cover' }) => void;
}

export const WorksheetImagePickerModal: React.FC<WorksheetImagePickerModalProps> = ({
  open,
  onClose,
  media,
  onInsertImage,
}) => {
  const [tab, setTab] = useState<'upload' | 'cliparts' | 'media' | 'url'>('upload');
  const [caption, setCaption] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [imageFit, setImageFit] = useState<'contain' | 'cover'>('contain');
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      onInsertImage({
        imageUrl: reader.result as string,
        title: caption ? 'Abbildung' : undefined,
        caption: caption || file.name,
        imageFit,
      });
      onClose();
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141720]">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="font-display text-sm font-semibold">Bild oder Schul-Illustration einfügen</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
          {[
            { id: 'upload', label: 'Vom Gerät hochladen', icon: Upload },
            { id: 'cliparts', label: 'Schul-Cliparts (10)', icon: Sparkles },
            { id: 'media', label: `Mediathek (${media.length})`, icon: ImageIcon },
            { id: 'url', label: 'Bild-Link / URL', icon: LinkIcon },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium ${
                  tab === t.id
                    ? 'bg-white text-[var(--accent)] shadow-xs dark:bg-slate-800'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Optionale Bildunterschrift / Auftrag</label>
              <input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="z.B. Abb. 1: Beschreibe den Aufbau…"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-500">Darstellung im Rahmen</label>
              <select
                value={imageFit}
                onChange={(e) => setImageFit(e.target.value as 'contain' | 'cover')}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="contain">Vollständig einpassen (Proportional)</option>
                <option value="cover">Rahmen ausfüllend zuschneiden</option>
              </select>
            </div>
          </div>

          {tab === 'upload' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith('image/')) handleFile(file);
              }}
              onClick={() => fileRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center hover:border-[var(--accent)] dark:border-slate-700 dark:bg-slate-900/50"
            >
              <Upload className="mb-2 h-8 w-8 text-[var(--accent)]" />
              <p className="text-xs font-semibold">Bilddatei hier ablegen oder klicken</p>
              <p className="mt-1 text-[11px] text-slate-500">PNG, JPG, SVG, WEBP werden unterstützt</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>
          )}

          {tab === 'cliparts' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SCHOOL_CLIPARTS.map((clip) => (
                <button
                  key={clip.id}
                  onClick={() => {
                    onInsertImage({
                      imageUrl: clip.dataUrl,
                      title: clip.label,
                      caption: caption || '',
                      imageFit: 'contain',
                    });
                    onClose();
                  }}
                  className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center transition-colors hover:border-[var(--accent)] hover:bg-white dark:border-slate-700 dark:bg-slate-900"
                >
                  <img src={clip.dataUrl} alt={clip.label} className="mb-2 h-20 w-full object-contain" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{clip.label}</span>
                  <span className="text-[11px] text-slate-500">{clip.category}</span>
                </button>
              ))}
            </div>
          )}

          {tab === 'media' && (
            media.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                Noch keine Bilder in Ihrer Mediathek gespeichert.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {media.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onInsertImage({
                        imageUrl: m.dataUrl,
                        title: m.name,
                        caption: caption || '',
                        imageFit,
                      });
                      onClose();
                    }}
                    className="overflow-hidden rounded-xl border border-slate-200 p-1.5 text-left hover:border-[var(--accent)] dark:border-slate-700"
                  >
                    <img src={m.dataUrl} alt={m.name} className="h-24 w-full rounded object-cover" />
                    <div className="mt-1 truncate text-[11px] font-medium">{m.name}</div>
                  </button>
                ))}
              </div>
            )
          )}

          {tab === 'url' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-500">Direkte Bild-URL (https://… oder data:image/…)</label>
                <input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <button
                disabled={!urlInput.trim()}
                onClick={() => {
                  onInsertImage({
                    imageUrl: urlInput.trim(),
                    caption: caption || '',
                    imageFit,
                  });
                  onClose();
                }}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-40"
              >
                Bild einfügen
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
