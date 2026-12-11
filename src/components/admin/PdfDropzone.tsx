// Drag a PDF here or pick one; shows the upload's progress, or the file already attached.
import { useId, useRef, useState, type DragEvent } from 'react';
import { CheckCircle2, FileText, UploadCloud, X } from 'lucide-react';
import { MAX_PDF_MB } from '../../config';
import { formatBytes } from '../../lib/resourceForm';
import { Button } from '../ui';
import { FOCUS_RING, INK, MUTED } from './adminStyles';

export interface UploadState {
  name: string;
  size: number;
  /** 0 to 1. */
  progress: number;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

interface Props {
  upload: UploadState | null;
  /** A file saved earlier (when editing), shown until it is replaced. */
  existing: { name: string; url: string } | null;
  error?: string;
  onFile: (file: File) => void;
  onCancel: () => void;
  onRemove: () => void;
}

export default function PdfDropzone({
  upload,
  existing,
  error,
  onFile,
  onCancel,
  onRemove,
}: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }

  const picker = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept="application/pdf,.pdf"
      className="sr-only"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) onFile(file);
        e.target.value = '';
      }}
    />
  );

  if (upload) {
    const percent = Math.round(upload.progress * 100);
    return (
      <div className="space-y-2 rounded-2xl bg-[#F5EFEA] p-4 dark:bg-[#262320]">
        <div className="flex items-center gap-3">
          {upload.status === 'done' ? (
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[#145B43] dark:text-[#6EE7B7]"
              aria-hidden="true"
            />
          ) : (
            <FileText className={`h-5 w-5 shrink-0 ${MUTED}`} aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1">
            <p className={`truncate text-sm font-medium ${INK}`}>{upload.name}</p>
            <p className={`text-xs ${MUTED}`} aria-live="polite">
              {upload.status === 'uploading' &&
                `Uploading… ${percent}% of ${formatBytes(upload.size)}`}
              {upload.status === 'done' && `Uploaded · ${formatBytes(upload.size)}`}
              {upload.status === 'error' && (
                <span className="text-rose-700 dark:text-rose-400">{upload.error}</span>
              )}
            </p>
          </div>
          {upload.status === 'uploading' ? (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              leftIcon={<X className="h-4 w-4" />}
            >
              {upload.status === 'error' ? 'Try another' : 'Remove'}
            </Button>
          )}
        </div>
        {upload.status !== 'error' && (
          <div
            role="progressbar"
            aria-label="Upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2 overflow-hidden rounded-full bg-white dark:bg-[#141312]"
          >
            <div
              className="h-full rounded-full bg-[#111111] transition-[width] duration-200 dark:bg-[#F5EFEA]"
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </div>
    );
  }

  if (existing) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#F5EFEA] p-4 dark:bg-[#262320]">
        <FileText className={`h-5 w-5 shrink-0 ${MUTED}`} aria-hidden="true" />
        <a
          href={existing.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`min-w-0 flex-1 truncate text-sm font-medium underline-offset-4 hover:underline ${INK}`}
        >
          {existing.name}
        </a>
        {picker}
        <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
          Replace file
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {picker}
      <label
        htmlFor={inputId}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={[
          'flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-colors',
          FOCUS_RING,
          dragging
            ? 'border-[#111111] bg-[#ECE3DB] dark:border-[#F5EFEA] dark:bg-[#322E2A]'
            : error
              ? 'border-rose-600 bg-[#F5EFEA] dark:border-rose-400 dark:bg-[#262320]'
              : 'border-[#DED3CA] bg-[#F5EFEA] hover:bg-[#ECE3DB] dark:border-[#3D3733] dark:bg-[#262320] dark:hover:bg-[#322E2A]',
        ].join(' ')}
      >
        <UploadCloud className={`h-7 w-7 ${MUTED}`} aria-hidden="true" />
        <span className={`text-sm font-medium ${INK}`}>
          Drop a PDF here, or click to choose one
        </span>
        <span className={`text-xs ${MUTED}`}>PDF only, up to {MAX_PDF_MB} MB</span>
      </label>
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
