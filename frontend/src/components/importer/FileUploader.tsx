import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Camera, Sparkles, Upload, X } from 'lucide-react';
import type { CardCountOption, UploadedFilePreview } from '../../types/study';
import { Button } from '../common/Button';
import { IconButton } from '../common/IconButton';
import { ImporterOptions } from './ImporterOptions';

export interface FileUploaderProps {
  selectedFile: UploadedFilePreview | null;
  onSelectFile: (file: UploadedFilePreview | null) => void;
  cardCount: CardCountOption;
  onCardCountChange: (count: CardCountOption) => void;
  optimizeShortAnswers: boolean;
  onOptimizeChange: (checked: boolean) => void;
  onGenerate: () => void;
}

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeLabel(fileName: string): 'PDF' | 'JPG' | 'PNG' | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'JPG';
  if (lower.endsWith('.png')) return 'PNG';
  return null;
}

export function FileUploader({
  selectedFile,
  onSelectFile,
  cardCount,
  onCardCountChange,
  optimizeShortAnswers,
  onOptimizeChange,
  onGenerate,
}: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleIncomingFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const typeLabel = getFileTypeLabel(file.name);
    if (!typeLabel) {
      setError('Unsupported file format. Please choose a PDF, JPG, or PNG file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File exceeds the 20 MB maximum size limit.');
      return;
    }

    const estimatedPages =
      typeLabel === 'PDF' ? Math.max(1, Math.min(48, Math.round(file.size / (200 * 1024)) || 1)) : 1;

    onSelectFile({
      name: file.name,
      typeLabel,
      sizeBytes: file.size,
      pages: estimatedPages,
      status: 'ready',
    });
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleIncomingFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleIncomingFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-4">
      {/* Hidden native inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleInputChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Dropzone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={[
          'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
          isDragging
            ? 'border-green-6 bg-green-2/60'
            : 'border-border-subtle bg-white hover:border-green-5 hover:bg-green-1',
        ].join(' ')}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-6 text-white shadow-sm">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-base font-extrabold text-ink-primary">Tap to choose a file</p>
        <p className="mt-1 text-xs font-semibold text-ink-secondary">
          PDF, JPG or PNG, up to 20 MB
        </p>
      </div>

      {/* Camera button */}
      <Button
        variant="outline"
        size="md"
        fullWidth
        leftIcon={<Camera className="w-4 h-4 text-ink-secondary" />}
        onClick={() => cameraInputRef.current?.click()}
      >
        Take a photo of your notes
      </Button>

      {error && (
        <p className="rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs font-bold text-ink-primary border border-border-subtle">
          {error}
        </p>
      )}

      {/* Selected file preview */}
      {selectedFile && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-soft border border-border-subtle">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-xs font-black text-ink-primary border border-border-subtle">
              {selectedFile.typeLabel}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-ink-primary truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs font-semibold text-ink-secondary">
                {selectedFile.pages ? `${selectedFile.pages} ${selectedFile.pages === 1 ? 'page' : 'pages'}, ` : ''}
                {formatFileSize(selectedFile.sizeBytes)}, {selectedFile.status}
              </p>
            </div>
          </div>

          <IconButton
            icon={<X className="w-4 h-4" />}
            label="Remove selected file"
            variant="ghost"
            size="sm"
            onClick={() => onSelectFile(null)}
          />
        </div>
      )}

      <ImporterOptions
        cardCount={cardCount}
        onCardCountChange={onCardCountChange}
        optimizeShortAnswers={optimizeShortAnswers}
        onOptimizeChange={onOptimizeChange}
      />

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={!selectedFile}
        onClick={onGenerate}
        leftIcon={<Sparkles className="w-4 h-4" />}
      >
        Generate Study Deck
      </Button>
    </div>
  );
}
