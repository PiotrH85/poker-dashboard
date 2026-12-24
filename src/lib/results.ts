import type { ActiveGame, Money, Player, PlayerResult } from '../types';

export function totalIn(entry: { txs: { amount: Money }[] }): Money {
  return entry.txs.reduce((s, t) => s + t.amount, 0);
}

export function potOf(game: ActiveGame): Money {
  return game.entries.reduce((s, e) => s + totalIn(e), 0);
}

/** Miejsca wg wyniku netto; remis = to samo miejsce (1, 1, 3...). */
export function computeResults(
  game: ActiveGame,
  players: Player[],
  cashOuts: Record<string, Money>,
): PlayerResult[] {
  const rows = game.entries.map((e) => {
    const p = players.find((x) => x.id === e.playerId);
    const tin = totalIn(e);
    const out = cashOuts[e.playerId] ?? 0;
    return {
      playerId: e.playerId,
      name: p?.name ?? 'Gracz',
      photo: p?.photo,
      totalIn: tin,
      txCount: e.txs.length,
      rebuyCount: e.txs.filter((t) => t.type === 'rebuy').length,
      cashOut: out,
      net: out - tin,
      place: 0,
    };
  });
  rows.sort((a, b) => b.net - a.net || b.cashOut - a.cashOut);
  rows.forEach((r, i) => {
    r.place = i > 0 && rows[i - 1].net === r.net ? rows[i - 1].place : i + 1;
  });
  return rows;
}
