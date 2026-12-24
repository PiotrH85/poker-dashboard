import type { Money, Transfer } from '../types';
import { shuffle } from './id';

export interface Balance {
  id: string;
  /** > 0 – gracz ma dostać pieniądze, < 0 – gracz ma oddać. */
  amount: Money;
}

/** Ile graczy możemy liczyć dokładnie (2^n stanów). Powyżej – szybka metoda przybliżona. */
const EXACT_LIMIT = 18;

/**
 * Wylicza, kto komu ma oddać, przy możliwie najmniejszej liczbie przelewów.
 *
 * Minimalna liczba przelewów = (liczba graczy z niezerowym saldem) − (maksymalna liczba
 * grup, które bilansują się do zera). Grupy szukamy programowaniem dynamicznym po
 * podzbiorach, a w każdej grupie łączymy dłużników z wierzycielami. Kolejność graczy jest
 * losowana, więc przy kilku równie dobrych rozwiązaniach za każdym razem wypada inne.
 */
export function settle(balances: Balance[], rng: () => number = Math.random): Transfer[] {
  const nonZero = shuffle(
    balances.filter((b) => b.amount !== 0),
    rng,
  );
  if (nonZero.length === 0) return [];

  const groups =
    nonZero.length <= EXACT_LIMIT ? zeroSumGroups(nonZero, rng) : [nonZero];

  const transfers: Transfer[] = [];
  for (const group of groups) transfers.push(...settleGroup(group, rng));
  return shuffle(transfers, rng);
}

/** Dzieli graczy na maksymalną liczbę rozłącznych grup o sumie 0. */
function zeroSumGroups(items: Balance[], rng: () => number): Balance[][] {
  const n = items.length;
  const size = 1 << n;
  const sum = new Float64Array(size);
  const dp = new Int16Array(size);

  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    const bit = 31 - Math.clz32(low);
    sum[mask] = sum[mask ^ low] + items[bit].amount;
    let best = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        const v = dp[mask ^ (1 << i)];
        if (v > best) best = v;
      }
    }
    dp[mask] = best + (sum[mask] === 0 ? 1 : 0);
  }

  // Odtwarzamy łańcuch masek od pełnej do pustej; każde kolejne "zero" zamyka grupę.
  const groups: Balance[][] = [];
  let mask = size - 1;
  let groupStart = mask;
  while (mask !== 0) {
    const need = dp[mask] - (sum[mask] === 0 ? 1 : 0);
    const candidates: number[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i) && dp[mask ^ (1 << i)] === need) candidates.push(i);
    }
    const pick = candidates[Math.floor(rng() * candidates.length)];
    mask ^= 1 << pick;
    if (mask === 0 || sum[mask] === 0) {
      const groupMask = groupStart ^ mask;
      const group: Balance[] = [];
      for (let i = 0; i < n; i++) if (groupMask & (1 << i)) group.push(items[i]);
      groups.push(group);
      groupStart = mask;
    }
  }
  return groups;
}

/** Rozlicza jedną grupę o sumie 0 – najwyżej (rozmiar − 1) przelewów. */
function settleGroup(group: Balance[], rng: () => number): Transfer[] {
  const debtors = shuffle(
    group.filter((b) => b.amount < 0).map((b) => ({ id: b.id, left: -b.amount })),
    rng,
  );
  const creditors = shuffle(
    group.filter((b) => b.amount > 0).map((b) => ({ id: b.id, left: b.amount })),
    rng,
  );
  const out: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const x = Math.min(debtors[i].left, creditors[j].left);
    if (x > 0) out.push({ from: debtors[i].id, to: creditors[j].id, amount: x });
    debtors[i].left -= x;
    creditors[j].left -= x;
    if (debtors[i].left === 0) i++;
    if (creditors[j].left === 0) j++;
  }
  return out;
}
