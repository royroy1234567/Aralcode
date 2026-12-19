import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Check, FileText, RefreshCw, Sparkles, Upload, X } from 'lucide-react';
import type { Flashcard, ImporterTabId } from '../../types/study';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { IconButton } from '../common/IconButton';
import { Input } from '../common/Input';
import { Tabs, type TabItem } from '../common/Tabs';
import { TextArea } from '../common/TextArea';

export interface AddCardSheetProps {
  isOpen: boolean;
  deckTitle: string;
  onClose: () => void;
  onAddCards: (newCards: Flashcard[]) => void;
}

const ADD_CARD_TABS: TabItem<ImporterTabId>[] = [
  { id: 'manual', label: 'Manual Entry' },
  { id: 'paste', label: 'Paste Text' },
  { id: 'upload', label: 'Upload PDF/Image' },
];

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AddCardSheet({
  isOpen,
  deckTitle,
  onClose,
  onAddCards,
}: AddCardSheetProps) {
  const [activeTab, setActiveTab] = useState<ImporterTabId>('manual');

  // Manual Entry state
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  // Paste Text state
  const [pastedNotes, setPastedNotes] = useState('');

  // Upload PDF/Image state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    sizeBytes: number;
    typeLabel: 'PDF' | 'IMAGE';
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetAndClose = () => {
    setManualError(null);
    setUploadError(null);
    onClose();
  };

  const handleSaveManualCard = (e: FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !definition.trim()) {
      setManualError('Please fill in both Term and Definition.');
      return;
    }

    onAddCards([
      {
        id: `card-${Date.now()}`,
        question: term.trim(),
        answer: definition.trim(),
        wrongAnswers: [],
        status: 'due',
        source: 'manual',
      },
    ]);

    setTerm('');
    setDefinition('');
    setManualError(null);
    onClose();
  };

  const handleGenerateFromNotes = () => {
    const trimmed = pastedNotes.trim();
    if (!trimmed) return;

    const lines = trimmed
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    const generated: Flashcard[] =
      lines.length >= 2
        ? lines.slice(0, 5).map((line, i) => {
            const parts = line.split(/[:\-–—]/);
            const q = parts[0]?.trim() || `Key Concept ${i + 1}`;
            const a = parts.slice(1).join(' ').trim() || line.slice(0, 48);
            return {
              id: `note-card-${Date.now()}-${i}`,
              question: q,
              answer: a,
              wrongAnswers: ['Related term A', 'Related term B'],
              status: 'due',
            };
          })
        : [
            {
              id: `note-card-${Date.now()}-1`,
              question: trimmed.slice(0, 42) + (trimmed.length > 42 ? '…' : ''),
              answer: 'Generated summary key term',
              wrongAnswers: ['Alternative concept A', 'Alternative concept B'],
              status: 'due',
            },
          ];

    onAddCards(generated);
    setPastedNotes('');
    onClose();
  };

  const handleIncomingFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    const lower = file.name.toLowerCase();
    const isPdf = lower.endsWith('.pdf');
    const isImage =
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp');

    if (!isPdf && !isImage) {
      setUploadError('Please select a PDF, JPG, PNG, or WebP file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File exceeds the 20 MB maximum size.');
      return;
    }

    setSelectedFile({
      name: file.name,
      sizeBytes: file.size,
      typeLabel: isPdf ? 'PDF' : 'IMAGE',
    });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleIncomingFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleIncomingFile(e.dataTransfer.files?.[0]);
  };

  const handleGenerateFromFile = () => {
    if (!selectedFile) return;
    const baseName = selectedFile.name.replace(/\.[^/.]+$/, '');
    onAddCards([
      {
        id: `file-card-${Date.now()}-1`,
        question: `${baseName} — Key Term 1`,
        answer: 'Extracted definition',
        wrongAnswers: ['Distractor A', 'Distractor B'],
        status: 'due',
      },
      {
        id: `file-card-${Date.now()}-2`,
        question: `${baseName} — Key Term 2`,
        answer: 'Core concept summary',
        wrongAnswers: ['Distractor A', 'Distractor B'],
        status: 'due',
      },
    ]);
    setSelectedFile(null);
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={resetAndClose} title="Add New Card">
      <div className="space-y-5">
        <p className="text-sm font-semibold text-ink-secondary">
          Add cards directly to <span className="font-extrabold text-ink-primary">{deckTitle}</span>.
        </p>

        <Tabs items={ADD_CARD_TABS} activeTab={activeTab} onChange={setActiveTab} />

        {/* Method 1: Manual Entry */}
        {activeTab === 'manual' && (
          <form onSubmit={handleSaveManualCard} className="space-y-4">
            <Input
              label="Term"
              placeholder="Enter word, concept, or topic"
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                if (manualError) setManualError(null);
              }}
            />

            <Input
              label="Definition"
              placeholder="Enter meaning or explanation"
              value={definition}
              onChange={(e) => {
                setDefinition(e.target.value);
                if (manualError) setManualError(null);
              }}
              error={manualError ?? undefined}
            />

            <div className="flex items-center gap-2.5 pt-1">
              <Button variant="outline" size="lg" fullWidth onClick={resetAndClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<Check className="w-4 h-4 stroke-[2.75]" />}
              >
                Save Card
              </Button>
            </div>
          </form>
        )}

        {/* Method 2: Paste Text */}
        {activeTab === 'paste' && (
          <div className="space-y-4">
            <TextArea
              label="Paste notes or study material"
              rows={6}
              maxLength={10_000}
              value={pastedNotes}
              onChange={(e) => setPastedNotes(e.target.value)}
              placeholder="Paste notes here (tip: use 'Term: Definition' per line for quick cards)..."
              helperText="Preview UI — cards will be added to this deck"
              rightHint={`${pastedNotes.length.toLocaleString()} / 10,000`}
            />

            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!pastedNotes.trim()}
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={handleGenerateFromNotes}
            >
              Generate Flashcards
            </Button>
          </div>
        )}

        {/* Method 3: Upload PDF / Image */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />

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
              <p className="text-base font-extrabold text-ink-primary">
                Tap to choose a PDF or image
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-secondary">
                PDF, JPG, PNG or WebP, up to 20 MB
              </p>
            </div>

            {uploadError && (
              <p className="rounded-xl bg-status-error-soft px-3.5 py-2.5 text-xs font-bold text-status-error border border-status-error/25">
                {uploadError}
              </p>
            )}

            {selectedFile && (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-soft border border-border-subtle">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink-primary border border-border-subtle">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-ink-primary truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs font-semibold text-ink-secondary">
                      {selectedFile.typeLabel} · {formatFileSize(selectedFile.sizeBytes)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <IconButton
                    icon={<RefreshCw className="w-4 h-4" />}
                    label="Replace file"
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  />
                  <IconButton
                    icon={<X className="w-4 h-4" />}
                    label="Remove file"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  />
                </div>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!selectedFile}
              leftIcon={<Sparkles className="w-4 h-4" />}
              onClick={handleGenerateFromFile}
            >
              Generate Flashcards
            </Button>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
