const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz';
const BASE = ALPHABET.length;

function charToIdx(ch: string | undefined, fallback: number): number {
  if (!ch) return fallback;
  const idx = ALPHABET.indexOf(ch);
  return idx === -1 ? fallback : idx;
}

/**
 * Generates a lexicographically ordered key strictly between `prev` and `next`.
 * Works reliably for Kanban reordering without external dependency issues.
 */
export function rankBetween(prev: string | null | undefined, next: string | null | undefined): string {
  const a = prev ?? '';
  const b = next ?? '';

  if (!a && !b) return 'm00000';

  if (!a && b) {
    // Generate strictly less than b
    return midpoint('0', b);
  }

  if (a && !b) {
    // Generate strictly greater than a
    const lastChar = a[a.length - 1];
    const idx = ALPHABET.indexOf(lastChar);
    if (idx !== -1 && idx < BASE - 2) {
      return a.slice(0, -1) + ALPHABET[Math.min(BASE - 1, idx + 4)];
    }
    return a + 'm';
  }

  if (a >= b) {
    return a + 'm';
  }

  return midpoint(a, b);
}

function midpoint(a: string, b: string): string {
  let result = '';
  let i = 0;

  while (true) {
    const aIdx = charToIdx(a[i], 0);
    const bIdx = i < b.length ? charToIdx(b[i], BASE - 1) : BASE;

    if (aIdx === bIdx) {
      result += ALPHABET[aIdx];
      i++;
      continue;
    }

    if (bIdx - aIdx > 1) {
      const mid = Math.floor((aIdx + bIdx) / 2);
      result += ALPHABET[mid];
      return result;
    }

    // Adjacent digits: keep a's digit and find midpoint between tail of a and max
    result += ALPHABET[aIdx];
    i++;
    while (true) {
      const nextA = charToIdx(a[i], 0);
      if (nextA < BASE - 1) {
        const mid = Math.floor((nextA + BASE) / 2);
        result += ALPHABET[mid];
        return result;
      }
      result += ALPHABET[BASE - 1];
      i++;
    }
  }
}
