import { supabase } from '../lib/supabase';
import type { CardStatus, Flashcard, StudyDeck } from '../types/study';

interface CardRow {
  id: string;
  deck_id: string;
  user_id: string;
  question: string;
  answer: string;
  wrong_answers: string[] | null;
  status: CardStatus;
  source: 'manual' | 'paste' | 'upload' | null;
  position: number;
  created_at: string;
}

interface DeckWithCardsRow {
  id: string;
  user_id: string;
  title: string;
  category: string;
  last_studied_at: string | null;
  created_at: string;
  cards: CardRow[] | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

function formatRelativeStudied(isoDate: string | null): string | undefined {
  if (!isoDate) return undefined;
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

function mapCardRow(row: CardRow): Flashcard {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    wrongAnswers: row.wrong_answers ?? [],
    status: row.status,
    source: row.source === 'manual' ? 'manual' : undefined,
  };
}

function mapDeckRow(row: DeckWithCardsRow): StudyDeck {
  const sortedCards = [...(row.cards ?? [])].sort((a, b) => a.position - b.position);
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    cards: sortedCards.map(mapCardRow),
    lastStudied: formatRelativeStudied(row.last_studied_at),
  };
}

export async function fetchUserDecksWithCards(
  userId: string,
): Promise<{ decks: StudyDeck[]; error: string | null }> {
  if (!supabase) return { decks: [], error: null };

  const { data, error } = await supabase
    .from('decks')
    .select(
      'id, user_id, title, category, last_studied_at, created_at, cards(id, deck_id, user_id, question, answer, wrong_answers, status, source, position, created_at)',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return { decks: [], error: error.message };
  }

  const rows = (data ?? []) as unknown as DeckWithCardsRow[];
  return { decks: rows.map(mapDeckRow), error: null };
}

export async function createDeckWithCardsInSupabase(
  userId: string,
  deck: StudyDeck,
): Promise<{ deck: StudyDeck | null; error: string | null }> {
  if (!supabase) return { deck: null, error: null };

  const { data: createdDeck, error: deckError } = await supabase
    .from('decks')
    .insert({
      user_id: userId,
      title: deck.title.trim() || 'Untitled Deck',
      category: deck.category.trim() || 'General',
    })
    .select('id, user_id, title, category, last_studied_at, created_at')
    .single();

  if (deckError || !createdDeck) {
    return { deck: null, error: deckError?.message ?? 'Failed to create deck.' };
  }

  let persistedCards: Flashcard[] = [];
  if (deck.cards.length > 0) {
    const cardRows = deck.cards.map((card, index) => ({
      deck_id: createdDeck.id as string,
      user_id: userId,
      question: card.question,
      answer: card.answer,
      wrong_answers: card.wrongAnswers ?? [],
      status: card.status,
      source: card.source ?? null,
      position: index,
    }));

    const { data: insertedCards, error: cardsError } = await supabase
      .from('cards')
      .insert(cardRows)
      .select('id, deck_id, user_id, question, answer, wrong_answers, status, source, position, created_at');

    if (cardsError) {
      return { deck: null, error: cardsError.message };
    }

    persistedCards = ((insertedCards ?? []) as CardRow[]).map(mapCardRow);
  }

  return {
    deck: {
      id: createdDeck.id as string,
      title: createdDeck.title as string,
      category: createdDeck.category as string,
      cards: persistedCards,
      lastStudied: 'Just now',
    },
    error: null,
  };
}

export async function addCardsToDeckInSupabase(
  userId: string,
  deckId: string,
  newCards: Flashcard[],
): Promise<{ cards: Flashcard[]; error: string | null }> {
  if (!supabase || !isUuid(deckId) || newCards.length === 0) {
    return { cards: [], error: null };
  }

  const rows = newCards.map((card, index) => ({
    deck_id: deckId,
    user_id: userId,
    question: card.question,
    answer: card.answer,
    wrong_answers: card.wrongAnswers ?? [],
    status: card.status,
    source: card.source ?? null,
    position: index,
  }));

  const { data, error } = await supabase
    .from('cards')
    .insert(rows)
    .select('id, deck_id, user_id, question, answer, wrong_answers, status, source, position, created_at');

  if (error) {
    return { cards: [], error: error.message };
  }

  return {
    cards: ((data ?? []) as CardRow[]).map(mapCardRow),
    error: null,
  };
}

export async function updateCardInSupabase(
  userId: string,
  card: Flashcard,
): Promise<{ error: string | null }> {
  if (!supabase || !isUuid(card.id)) return { error: null };

  const { error } = await supabase
    .from('cards')
    .update({
      question: card.question,
      answer: card.answer,
      wrong_answers: card.wrongAnswers ?? [],
      status: card.status,
      source: card.source ?? null,
    })
    .eq('id', card.id)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}

export async function touchDeckLastStudiedInSupabase(
  userId: string,
  deckId: string,
): Promise<{ error: string | null }> {
  if (!supabase || !isUuid(deckId)) return { error: null };

  const { error } = await supabase
    .from('decks')
    .update({ last_studied_at: new Date().toISOString() })
    .eq('id', deckId)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}

export async function deleteDeckInSupabase(
  userId: string,
  deckId: string,
): Promise<{ error: string | null }> {
  if (!supabase || !isUuid(deckId)) return { error: null };

  const { error } = await supabase
    .from('decks')
    .delete()
    .eq('id', deckId)
    .eq('user_id', userId);

  return { error: error ? error.message : null };
}
