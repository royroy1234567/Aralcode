import { useState } from 'react';
import type {
  CardCountOption,
  Flashcard,
  ImporterTabId,
  ManualCardDraft,
  StudyDeck,
  UploadedFilePreview,
} from '../../types/study';
import {
  INITIAL_MANUAL_CARDS,
  INITIAL_UPLOADED_FILE,
  SAMPLE_PASTE_NOTES,
} from '../../data/mockData';
import { BottomSheet } from '../common/BottomSheet';
import { Tabs, type TabItem } from '../common/Tabs';
import { FileUploader } from './FileUploader';
import { ManualCardEntry } from './ManualCardEntry';
import { TextImporter } from './TextImporter';

export interface NoteImporterProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateDeck: (deck: StudyDeck) => void;
}

const IMPORTER_TABS: TabItem<ImporterTabId>[] = [
  { id: 'paste', label: 'Paste Text' },
  { id: 'upload', label: 'Upload PDF/Image' },
  { id: 'manual', label: 'Manual Entry' },
];

function buildSampleCardsFromCount(prefix: string, count: CardCountOption): Flashcard[] {
  const basePairs: Array<{ q: string; a: string; w: string[] }> = [
    { q: 'Prophase', a: 'Chromosomes condense', w: ['DNA copies', 'Cell splits'] },
    { q: 'Metaphase', a: 'Chromosomes line up', w: ['Nucleus reforms', 'Cell grows'] },
    { q: 'Anaphase', a: 'Chromatids separate', w: ['Chromosomes pair', 'Membrane forms'] },
    { q: 'Telophase', a: 'Two nuclei form', w: ['DNA replicates', 'Spindle builds'] },
    { q: 'Cytokinesis', a: 'Cytoplasm divides', w: ['Chromatin condenses', 'Nucleus merges'] },
  ];

  const previewCount = Math.min(count, basePairs.length);
  return basePairs.slice(0, previewCount).map((item, idx) => ({
    id: `${prefix}-card-${idx + 1}`,
    question: item.q,
    answer: item.a,
    wrongAnswers: item.w,
    status: idx < 2 ? 'due' : idx === 2 ? 'learning' : 'mastered',
  }));
}

export function NoteImporter({ isOpen, onClose, onCreateDeck }: NoteImporterProps) {
  const [activeTab, setActiveTab] = useState<ImporterTabId>('paste');
  const [notes, setNotes] = useState(SAMPLE_PASTE_NOTES);
  const [cardCount, setCardCount] = useState<CardCountOption>(20);
  const [optimizeShortAnswers, setOptimizeShortAnswers] = useState(true);
  const [selectedFile, setSelectedFile] = useState<UploadedFilePreview | null>(
    INITIAL_UPLOADED_FILE,
  );
  const [manualTitle, setManualTitle] = useState('');
  const [manualCards, setManualCards] = useState<ManualCardDraft[]>(INITIAL_MANUAL_CARDS);

  const handleGenerateFromText = () => {
    const firstSentence = notes.trim().split(/[.!?\n]/)[0]?.trim() ?? '';
    const title =
      firstSentence.length > 3 && firstSentence.length <= 28
        ? firstSentence
        : 'Mitosis & Cell Notes';

    const id = `deck-${Date.now()}`;
    const generatedCards = buildSampleCardsFromCount(id, cardCount);

    onCreateDeck({
      id,
      title,
      category: 'STUDY NOTES',
      cards: generatedCards,
      totalCardsOverride: cardCount,
      dueCardsOverride: cardCount,
      masteryPercentOverride: 0,
    });
    onClose();
  };

  const handleGenerateFromFile = () => {
    if (!selectedFile) return;
    const baseName = selectedFile.name.replace(/\.[^/.]+$/, '');
    const id = `deck-${Date.now()}`;
    const generatedCards = buildSampleCardsFromCount(id, cardCount);

    onCreateDeck({
      id,
      title: baseName || 'Uploaded Notes',
      category: selectedFile.typeLabel,
      cards: generatedCards,
      totalCardsOverride: cardCount,
      dueCardsOverride: cardCount,
      masteryPercentOverride: 0,
    });
    onClose();
  };

  const handleUpdateManualCard = (id: string, field: 'question' | 'answer', value: string) => {
    setManualCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, [field]: value } : card)),
    );
  };

  const handleAddManualCard = () => {
    setManualCards((prev) => [
      ...prev,
      { id: `draft-${Date.now()}-${prev.length + 1}`, question: '', answer: '' },
    ]);
  };

  const handleRemoveManualCard = (id: string) => {
    setManualCards((prev) => (prev.length > 1 ? prev.filter((card) => card.id !== id) : prev));
  };

  const handleCreateManualDeck = () => {
    const validCards = manualCards.filter(
      (c) => c.question.trim().length > 0 && c.answer.trim().length > 0,
    );
    if (validCards.length === 0) return;

    const id = `deck-${Date.now()}`;
    const flashcards: Flashcard[] = validCards.map((c, index) => ({
      id: `${id}-card-${index + 1}`,
      question: c.question.trim(),
      answer: c.answer.trim(),
      wrongAnswers: [],
      status: 'due',
      source: 'manual',
    }));

    onCreateDeck({
      id,
      title: manualTitle.trim() || 'Custom Study Deck',
      category: 'CUSTOM',
      cards: flashcards,
    });

    setManualTitle('');
    setManualCards(INITIAL_MANUAL_CARDS);
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="New study deck">
      <Tabs
        items={IMPORTER_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-5"
      />

      {activeTab === 'paste' && (
        <TextImporter
          notes={notes}
          onNotesChange={setNotes}
          cardCount={cardCount}
          onCardCountChange={setCardCount}
          optimizeShortAnswers={optimizeShortAnswers}
          onOptimizeChange={setOptimizeShortAnswers}
          onGenerate={handleGenerateFromText}
        />
      )}

      {activeTab === 'upload' && (
        <FileUploader
          selectedFile={selectedFile}
          onSelectFile={setSelectedFile}
          cardCount={cardCount}
          onCardCountChange={setCardCount}
          optimizeShortAnswers={optimizeShortAnswers}
          onOptimizeChange={setOptimizeShortAnswers}
          onGenerate={handleGenerateFromFile}
        />
      )}

      {activeTab === 'manual' && (
        <ManualCardEntry
          deckTitle={manualTitle}
          onDeckTitleChange={setManualTitle}
          cards={manualCards}
          onUpdateCard={handleUpdateManualCard}
          onAddCard={handleAddManualCard}
          onRemoveCard={handleRemoveManualCard}
          onCreateDeck={handleCreateManualDeck}
        />
      )}
    </BottomSheet>
  );
}
