import type { Flashcard } from '../types/study';
import { shuffleArray } from './learnGames';

export interface ScrambleTile {
  id: string;
  char: string;
}

/**
 * Extracts alphanumeric characters (uppercase) and shuffles them so they never
 * accidentally appear in the original order when 2+ distinct characters exist.
 */
export function buildScrambledTiles(term: string): {
  targetCompact: string;
  tiles: ScrambleTile[];
} {
  const chars = term
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .split('');
  const targetCompact = chars.join('');

  if (chars.length <= 1) {
    return {
      targetCompact,
      tiles: chars.map((char, idx) => ({ id: `t-${idx}-${char}`, char })),
    };
  }

  const uniqueCount = new Set(chars).size;
  let scrambled = shuffleArray(chars);

  if (uniqueCount > 1) {
    for (let attempt = 0; attempt < 12; attempt++) {
      if (scrambled.join('') !== targetCompact) break;
      scrambled = shuffleArray(chars);
    }
    if (scrambled.join('') === targetCompact) {
      const swapIdx = scrambled.findIndex((c) => c !== scrambled[0]);
      if (swapIdx > 0) {
        [scrambled[0], scrambled[swapIdx]] = [scrambled[swapIdx], scrambled[0]];
      }
    }
  }

  return {
    targetCompact,
    tiles: scrambled.map((char, idx) => ({ id: `t-${idx}-${char}`, char })),
  };
}

export interface CrosswordWord {
  id: string;
  number: number;
  direction: 'across' | 'down';
  row: number;
  col: number;
  answer: string; // uppercase letters only
  displayTerm: string;
  clue: string;
}

export interface CrosswordCell {
  row: number;
  col: number;
  letter: string | null;
  number: number | null;
  wordIds: string[];
}

export interface CrosswordPuzzle {
  rows: number;
  cols: number;
  grid: CrosswordCell[][];
  words: CrosswordWord[];
}

interface RawPlacement {
  card: Flashcard;
  answer: string;
  direction: 'across' | 'down';
  row: number;
  col: number;
}

/**
 * Generates a randomized intersecting crossword puzzle from deck cards.
 * Returns null if fewer than 2 words can validly intersect.
 */
export function generateCrosswordPuzzle(cards: Flashcard[]): CrosswordPuzzle | null {
  const seen = new Set<string>();
  const candidates = shuffleArray(cards)
    .map((card) => ({
      card,
      answer: card.question.toUpperCase().replace(/[^A-Z]/g, ''),
    }))
    .filter(({ answer }) => {
      if (answer.length < 2 || answer.length > 12) return false;
      if (seen.has(answer)) return false;
      seen.add(answer);
      return true;
    })
    .slice(0, 8);

  if (candidates.length < 2) return null;

  // Sort slightly favoring medium-long words first for better intersections while preserving randomness
  const first = candidates[0];
  const board = new Map<string, string>();
  const placements: RawPlacement[] = [];

  const keyOf = (r: number, c: number) => `${r},${c}`;

  const place = (p: RawPlacement) => {
    placements.push(p);
    for (let i = 0; i < p.answer.length; i++) {
      const r = p.direction === 'across' ? p.row : p.row + i;
      const c = p.direction === 'across' ? p.col + i : p.col;
      board.set(keyOf(r, c), p.answer[i]);
    }
  };

  const canPlace = (
    answer: string,
    direction: 'across' | 'down',
    startRow: number,
    startCol: number,
  ): boolean => {
    // Cell immediately before start and after end must be empty
    const beforeR = direction === 'across' ? startRow : startRow - 1;
    const beforeC = direction === 'across' ? startCol - 1 : startCol;
    const afterR = direction === 'across' ? startRow : startRow + answer.length;
    const afterC = direction === 'across' ? startCol + answer.length : startCol;

    if (board.has(keyOf(beforeR, beforeC)) || board.has(keyOf(afterR, afterC))) {
      return false;
    }

    let intersections = 0;
    for (let i = 0; i < answer.length; i++) {
      const r = direction === 'across' ? startRow : startRow + i;
      const c = direction === 'across' ? startCol + i : startCol;
      const existing = board.get(keyOf(r, c));

      if (existing) {
        if (existing !== answer[i]) return false;
        intersections++;
      } else {
        // Ensure no unintended side-by-side touching with parallel words
        const side1 = direction === 'across' ? keyOf(r - 1, c) : keyOf(r, c - 1);
        const side2 = direction === 'across' ? keyOf(r + 1, c) : keyOf(r, c + 1);
        if (board.has(side1) || board.has(side2)) return false;
      }
    }

    return intersections >= 1;
  };

  place({
    card: first.card,
    answer: first.answer,
    direction: 'across',
    row: 0,
    col: 0,
  });

  for (let idx = 1; idx < candidates.length; idx++) {
    const { card, answer } = candidates[idx];
    let placed = false;

    for (const existing of shuffleArray(placements)) {
      if (placed) break;
      const nextDir: 'across' | 'down' = existing.direction === 'across' ? 'down' : 'across';

      for (let i = 0; i < existing.answer.length && !placed; i++) {
        for (let j = 0; j < answer.length && !placed; j++) {
          if (existing.answer[i] !== answer[j]) continue;

          const intersectR =
            existing.direction === 'across' ? existing.row : existing.row + i;
          const intersectC =
            existing.direction === 'across' ? existing.col + i : existing.col;

          const startR = nextDir === 'across' ? intersectR : intersectR - j;
          const startC = nextDir === 'across' ? intersectC - j : intersectC;

          if (canPlace(answer, nextDir, startR, startC)) {
            place({ card, answer, direction: nextDir, row: startR, col: startC });
            placed = true;
          }
        }
      }
    }
  }

  if (placements.length < 2) return null;

  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;

  for (const p of placements) {
    const endR = p.direction === 'across' ? p.row : p.row + p.answer.length - 1;
    const endC = p.direction === 'across' ? p.col + p.answer.length - 1 : p.col;
    minR = Math.min(minR, p.row);
    maxR = Math.max(maxR, endR);
    minC = Math.min(minC, p.col);
    maxC = Math.max(maxC, endC);
  }

  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;

  // Normalize placement coordinates & assign clue numbers in reading order
  const normalized = placements
    .map((p) => ({
      ...p,
      row: p.row - minR,
      col: p.col - minC,
    }))
    .sort((a, b) => (a.row !== b.row ? a.row - b.row : a.col - b.col));

  const startNumbers = new Map<string, number>();
  let nextNum = 1;

  const words: CrosswordWord[] = normalized.map((p, index) => {
    const startKey = keyOf(p.row, p.col);
    let num = startNumbers.get(startKey);
    if (!num) {
      num = nextNum++;
      startNumbers.set(startKey, num);
    }
    return {
      id: `cw-${index}-${p.card.id}`,
      number: num,
      direction: p.direction,
      row: p.row,
      col: p.col,
      answer: p.answer,
      displayTerm: p.card.question,
      clue: p.card.answer,
    };
  });

  const grid: CrosswordCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      letter: null,
      number: startNumbers.get(keyOf(r, c)) ?? null,
      wordIds: [],
    })),
  );

  for (const word of words) {
    for (let i = 0; i < word.answer.length; i++) {
      const r = word.direction === 'across' ? word.row : word.row + i;
      const c = word.direction === 'across' ? word.col + i : word.col;
      grid[r][c].letter = word.answer[i];
      grid[r][c].wordIds.push(word.id);
    }
  }

  return { rows, cols, grid, words };
}

/**
 * Generates 3 progressive clues strictly from the card's actual definition,
 * ensuring the hidden term itself is masked if it appears inside the definition.
 */
export function buildProgressiveClues(definition: string, term: string): string[] {
  const escapedTerm = term.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const safeDefinition = escapedTerm
    ? definition.replace(new RegExp(escapedTerm, 'gi'), '_____')
    : definition;

  const cleanTerm = term.trim();
  const letterCount = cleanTerm.replace(/[^a-zA-Z0-9]/g, '').length;
  const words = safeDefinition.trim().split(/\s+/).filter(Boolean);

  if (words.length <= 3) {
    const firstWord = words[0] ?? safeDefinition;
    const partial = words.slice(0, Math.max(1, Math.ceil(words.length / 2))).join(' ');
    return [
      `Starts with "${cleanTerm[0]?.toUpperCase() ?? '?'}" · ${letterCount} letters · Key word: "${firstWord}…"`,
      `Definition preview: "${partial}…"`,
      `Full definition: ${safeDefinition}`,
    ];
  }

  const cut1 = Math.max(2, Math.ceil(words.length * 0.4));
  const cut2 = Math.max(cut1 + 1, Math.ceil(words.length * 0.72));

  return [
    `Definition starts: "${words.slice(0, cut1).join(' ')}…" (${letterCount} letters)`,
    `More context: "${words.slice(0, cut2).join(' ')}…" (Starts with "${cleanTerm[0]?.toUpperCase() ?? '?'}")`,
    `Full definition: ${safeDefinition}`,
  ];
}

export interface MazeCoord {
  row: number;
  col: number;
}

/**
 * Builds a randomized valid non-overlapping path on a 4x4 grid with length = steps + 1
 * (Start -> decision nodes -> Exit). Always guarantees a solvable path.
 */
export function generateMazePath(decisionCount: number): {
  rows: number;
  cols: number;
  path: MazeCoord[];
} {
  const rows = 4;
  const cols = 4;
  const targetLen = Math.min(12, Math.max(3, decisionCount + 1));

  for (let attempt = 0; attempt < 30; attempt++) {
    const path: MazeCoord[] = [{ row: 0, col: Math.floor(Math.random() * cols) }];
    const visited = new Set<string>([`${path[0].row},${path[0].col}`]);

    while (path.length < targetLen) {
      const cur = path[path.length - 1];
      const neighbors: MazeCoord[] = [
        { row: cur.row + 1, col: cur.col },
        { row: cur.row, col: cur.col + 1 },
        { row: cur.row, col: cur.col - 1 },
        { row: cur.row - 1, col: cur.col },
      ].filter(
        (n) =>
          n.row >= 0 &&
          n.row < rows &&
          n.col >= 0 &&
          n.col < cols &&
          !visited.has(`${n.row},${n.col}`),
      );

      if (neighbors.length === 0) break;
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      visited.add(`${pick.row},${pick.col}`);
      path.push(pick);
    }

    if (path.length === targetLen) {
      return { rows, cols, path };
    }
  }

  // Deterministic snake fallback guaranteed to succeed up to 16 cells
  const fallback: MazeCoord[] = [];
  for (let r = 0; r < rows && fallback.length < targetLen; r++) {
    const colOrder = r % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
    for (const c of colOrder) {
      if (fallback.length < targetLen) fallback.push({ row: r, col: c });
    }
  }
  return { rows, cols, path: fallback };
}
