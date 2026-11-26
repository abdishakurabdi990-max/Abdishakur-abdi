import React, { useRef, useState } from 'react';
import { DisputeEvidenceItem, Language } from '../types';
import {
  Camera,
  Film,
  FileText,
  UploadCloud,
  X,
  Play,
  Maximize2,
  Trash2,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';

interface UploaderProps {
  language: Language;
  items: DisputeEvidenceItem[];
  onChange: (items: DisputeEvidenceItem[]) => void;
}

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDuration = (seconds?: number) => {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return null;
  const totalSec = Math.round(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const readVideoDuration = (file: File): Promise<number | undefined> =>
  new Promise((resolve) => {
    try {
      const tempUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        const dur = Number.isFinite(video.duration) ? Math.round(video.duration) : undefined;
        URL.revokeObjectURL(tempUrl);
        resolve(dur);
      };
      video.onerror = () => {
        URL.revokeObjectURL(tempUrl);
        resolve(undefined);
      };
      video.src = tempUrl;
    } catch {
      resolve(undefined);
    }
  });

const readSingleEvidenceFile = async (file: File): Promise<DisputeEvidenceItem> => {
  const isVideo = file.type.startsWith('video/');
  const isPhoto = file.type.startsWith('image/');
  const evidenceType: DisputeEvidenceItem['type'] = isVideo ? 'video' : isPhoto ? 'photo' : 'document';
  const durationSeconds = isVideo ? await readVideoDuration(file) : undefined;

  let url = '';
  if (isVideo && file.size > 8 * 1024 * 1024) {
    url = URL.createObjectURL(file);
  } else if (isPhoto || isVideo) {
    url = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve(URL.createObjectURL(file));
      reader.readAsDataURL(file);
    });
  }

  return {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: evidenceType,
    name: file.name,
    mimeType: file.type || (isVideo ? 'video/mp4' : isPhoto ? 'image/jpeg' : 'application/pdf'),
    sizeBytes: file.size,
    durationSeconds,
    url,
    caption: '',
    uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
  };
};

export const DisputeEvidenceUploader: React.FC<UploaderProps> = ({ language, items, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<DisputeEvidenceItem | null>(null);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const files = Array.from(fileList);
    const oversized = files.filter((f) => f.size > 50 * 1024 * 1024);
    const validFiles = files.filter((f) => f.size <= 50 * 1024 * 1024);

    if (oversized.length > 0) {
      setUploadError(
        language === 'so'
          ? `Faylka "${oversized[0].name}" wuu ka weyn yahay xadka 50MB.`
          : `File "${oversized[0].name}" exceeds the 50MB upload limit.`
      );
    }

    if (validFiles.length === 0) return;
    const prepared = await Promise.all(validFiles.map(readSingleEvidenceFile));
    onChange([...items, ...prepared]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemove = (id: string) => {
    onChange(items.filter((it) => it.id !== id));
  };

  const handleCaptionChange = (id: string, caption: string) => {
    onChange(items.map((it) => (it.id === id ? { ...it, caption } : it)));
  };

  const photoCount = items.filter((i) => i.type === 'photo').length;
  const videoCount = items.filter((i) => i.type === 'video').length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-900">
          {language === 'so'
            ? 'Soo Geli Cadeymo (Sawirro & Muuqaallo Video ah) *'
            : 'Upload Photo & Video Evidence *'}
        </label>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
          <span>{photoCount} {language === 'so' ? 'Sawir' : 'Photos'}</span>
          <span aria-hidden="true">·</span>
          <span>{videoCount} {language === 'so' ? 'Muuqaal' : 'Videos'}</span>
          <span aria-hidden="true">·</span>
          <span>{items.length} {language === 'so' ? 'Wadar' : 'Total'}</span>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-amber-500 bg-amber-50/70'
            : 'border-slate-300 bg-slate-50 hover:border-slate-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,.pdf"
          multiple
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-600 shadow-2xs">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-slate-800">
              {language === 'so'
                ? 'Halkan ku tuur sawirrada & muuqaallada kunteenarka ama dooro faylal'
                : 'Drag and drop cargo damage photos or inspection videos here'}
            </p>
            <p className="text-[11px] text-slate-500">
              {language === 'so'
                ? 'Waxaa la oggol yahay JPG, PNG, MP4, MOV, WebM iyo PDF (ilaa 50MB faylkiiba)'
                : 'Supports JPG, PNG, WEBP, MP4, MOV, WebM & PDF (up to 50MB per file)'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'so' ? 'Dooro Sawirro / Video' : 'Select Photos / Videos'}</span>
            </button>
          </div>
        </div>
      </div>

      {uploadError && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {uploadError}
        </div>
      )}

      {/* Uploaded Media Preview Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative h-36 bg-slate-100 flex items-center justify-center overflow-hidden group">
                {item.type === 'photo' && item.url ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : item.type === 'video' && item.url ? (
                  <video
                    src={item.url}
                    controls
                    className="w-full h-full object-cover bg-slate-950"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-slate-500 p-3 text-center">
                    <FileText className="w-8 h-8 text-amber-600" />
                    <span className="text-[11px] font-semibold text-slate-700 truncate max-w-[180px]">
                      {item.name}
                    </span>
                  </div>
                )}

                {item.type === 'photo' && item.url && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="absolute top-2 left-2 px-2 py-1 rounded-md bg-slate-950/75 text-white text-[10px] font-semibold flex items-center gap-1 opacity-90 hover:opacity-100 cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>{language === 'so' ? 'Weeynee' : 'Inspect'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="absolute top-2 right-2 p-1.5 rounded-md bg-red-600/90 hover:bg-red-700 text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-2.5 space-y-1.5 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-slate-800 truncate flex items-center gap-1.5">
                    {item.type === 'photo' ? (
                      <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    ) : item.type === 'video' ? (
                      <Film className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    )}
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="text-slate-400 font-mono text-[10px] tabular-nums shrink-0">
                    {formatDuration(item.durationSeconds)
                      ? `${formatDuration(item.durationSeconds)} · ${formatFileSize(item.sizeBytes)}`
                      : formatFileSize(item.sizeBytes)}
                  </span>
                </div>

                <input
                  type="text"
                  value={item.caption || ''}
                  onChange={(e) => handleCaptionChange(item.id, e.target.value)}
                  placeholder={
                    language === 'so'
                      ? 'Ku dar faahfaahin gaaban (ikhtiyaari)...'
                      : 'Add evidence caption (optional)...'
                  }
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <EvidenceLightboxModal
          item={previewItem}
          language={language}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </div>
  );
};

interface GalleryProps {
  language: Language;
  evidenceMedia?: DisputeEvidenceItem[];
  evidenceDocuments?: string[];
  compact?: boolean;
}

export const DisputeEvidenceGallery: React.FC<GalleryProps> = ({
  language,
  evidenceMedia = [],
  evidenceDocuments = [],
  compact = false,
}) => {
  const [activeMedia, setActiveMedia] = useState<DisputeEvidenceItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Merge any evidenceDocuments that aren't already in evidenceMedia
  const extraDocs: DisputeEvidenceItem[] = evidenceDocuments
    .filter((docName) => !evidenceMedia.some((m) => m.name === docName))
    .map((docName, idx) => ({
      id: `doc-legacy-${idx}`,
      type: docName.match(/\.(mp4|mov|webm)$/i)
        ? 'video'
        : docName.match(/\.(jpg|jpeg|png|webp)$/i)
        ? 'photo'
        : 'document',
      name: docName,
      mimeType: 'application/octet-stream',
      url: '',
      uploadedAt: 'Verified',
    }));

  const allItems = [...evidenceMedia, ...extraDocs];

  if (allItems.length === 0) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
        {language === 'so' ? 'Weli lama soo gelin sawirro ama muuqaallo.' : 'No photo or video evidence attached.'}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-[11px] text-slate-600">
        <span className="font-bold uppercase tracking-wider text-slate-700">
          {language === 'so'
            ? 'Cadeymaha Sawirrada, Muuqaallada & Dukumiintiyada'
            : 'Submitted Photo, Video & Survey Evidence'}
        </span>
        <span className="font-mono tabular-nums text-slate-500">
          {allItems.filter((i) => i.type === 'photo').length} {language === 'so' ? 'Sawir' : 'Photos'} ·{' '}
          {allItems.filter((i) => i.type === 'video').length} {language === 'so' ? 'Video' : 'Videos'} ·{' '}
          {allItems.filter((i) => i.type === 'document').length} {language === 'so' ? 'Dukumiinti' : 'Docs'}
        </span>
      </div>

      <div className={`grid gap-2.5 ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {allItems.map((item) => {
          const hasImage = item.type === 'photo' && item.url && !failedImages[item.id];
          const hasVideo = item.type === 'video' && item.url;

          return (
            <div
              key={item.id}
              onClick={() => setActiveMedia(item)}
              className="group border border-slate-200 bg-white rounded-xl overflow-hidden cursor-pointer hover:border-amber-500 transition-colors flex flex-col"
            >
              <div className="relative h-28 bg-slate-100 flex items-center justify-center overflow-hidden">
                {hasImage ? (
                  <img
                    src={item.url}
                    alt={item.caption || item.name}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                ) : hasVideo ? (
                  <div className="relative w-full h-full bg-slate-900 flex items-center justify-center">
                    <video
                      src={item.url}
                      muted
                      playsInline
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col items-center justify-center gap-1 p-2 text-center">
                    {item.type === 'photo' ? (
                      <Camera className="w-6 h-6 text-slate-400" />
                    ) : item.type === 'video' ? (
                      <Film className="w-6 h-6 text-amber-500" />
                    ) : (
                      <FileText className="w-6 h-6 text-blue-600" />
                    )}
                    <span className="text-[10px] font-medium text-slate-600 truncate max-w-full px-2">
                      {item.name}
                    </span>
                  </div>
                )}

                <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/75 text-white text-[10px] font-medium flex items-center gap-1">
                  {item.type === 'video' ? <Play className="w-2.5 h-2.5" /> : <Maximize2 className="w-2.5 h-2.5" />}
                  <span>{item.type === 'video' ? 'Play' : 'View'}</span>
                </span>
              </div>

              <div className="p-2.5 space-y-0.5 flex-1">
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="font-bold text-slate-900 truncate">{item.name}</span>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                </div>
                {item.caption && (
                  <p className="text-[10px] text-slate-500 line-clamp-1">{item.caption}</p>
                )}
                <div className="text-[10px] text-slate-400 font-mono tabular-nums flex items-center gap-1.5">
                  <span>{item.type.toUpperCase()}</span>
                  {formatDuration(item.durationSeconds) ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatDuration(item.durationSeconds)}</span>
                    </>
                  ) : null}
                  {item.sizeBytes ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatFileSize(item.sizeBytes)}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeMedia && (
        <EvidenceLightboxModal
          item={activeMedia}
          language={language}
          onClose={() => setActiveMedia(null)}
        />
      )}
    </div>
  );
};

interface LightboxProps {
  item: DisputeEvidenceItem;
  language: Language;
  onClose: () => void;
}

export const EvidenceLightboxModal: React.FC<LightboxProps> = ({ item, language, onClose }) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-200 shadow-2xl"
      >
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h4 className="font-bold text-sm truncate">{item.name}</h4>
            <div className="text-[11px] text-slate-300 flex items-center gap-2 font-mono tabular-nums">
              <span>{item.type.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{item.uploadedAt}</span>
              {formatDuration(item.durationSeconds) ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatDuration(item.durationSeconds)}</span>
                </>
              ) : null}
              {item.sizeBytes ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatFileSize(item.sizeBytes)}</span>
                </>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
          {item.type === 'photo' && item.url ? (
            <img
              src={item.url}
              alt={item.caption || item.name}
              referrerPolicy="no-referrer"
              className="max-h-[70vh] w-auto object-contain"
            />
          ) : item.type === 'video' && item.url ? (
            <video
              src={item.url}
              controls
              autoPlay
              className="max-h-[70vh] w-full object-contain"
            />
          ) : (
            <div className="p-12 text-center text-slate-200 space-y-2">
              <FileText className="w-12 h-12 text-amber-400 mx-auto" />
              <p className="text-sm font-bold">{item.name}</p>
              <p className="text-xs text-slate-400">
                {language === 'so'
                  ? 'Dukumiintiga kormeerka ee rasmiga ah waa la xaqiijiyay.'
                  : 'Verified inspection report / attachment registered in escrow audit log.'}
              </p>
            </div>
          )}
        </div>

        {item.caption && (
          <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-700">
            <strong className="text-slate-900">{language === 'so' ? 'Faahfaahin:' : 'Caption:'}</strong>{' '}
            {item.caption}
          </div>
        )}
      </div>
    </div>
  );
};
