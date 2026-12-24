import type { Money } from '../types';

/** Zamienia tekst wpisany przez użytkownika ("50", "50,5", "1 250.00") na grosze. */
export function parseMoney(input: string): Money | null {
  const cleaned = input.replace(/\s/g, '').replace(',', '.');
  if (cleaned === '') return null;
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  return Math.round(parseFloat(cleaned) * 100);
}

function groupThousands(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

/** 125000 -> "1 250 zł", 1250 -> "12,50 zł" */
export function formatMoney(value: Money, opts: { sign?: boolean } = {}): string {
  const negative = value < 0;
  const abs = Math.abs(value);
  const zl = Math.floor(abs / 100);
  const gr = abs % 100;
  let s = groupThousands(zl);
  if (gr !== 0) s += ',' + String(gr).padStart(2, '0');
  const prefix = negative ? '−' : opts.sign && value > 0 ? '+' : '';
  return `${prefix}${s}\u00a0zł`;
}

/** Polska odmiana: plural(1,'gra','gry','gier') -> "1 gra", 3 -> "3 gry", 5 -> "5 gier". */
export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const t = n % 100;
  const word = n === 1 ? one : d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many;
  return `${n} ${word}`;
}

/** Wartość do pola tekstowego (bez "zł"). */
export function moneyToInput(value: Money): string {
  if (value % 100 === 0) return String(value / 100);
  return (value / 100).toFixed(2).replace('.', ',');
}
