import type { FinishedGame, Money } from '../types';

export interface PlayerStats {
  playerId: string;
  name: string;
  photo?: string;
  games: number;
  totalIn: Money;
  totalNet: Money;
  avgNet: Money;
  wins: number;
  podiums: number;
  lastPlaces: number;
  avgPlace: number;
  best: Money;
  worst: Money;
  rebuys: number;
  /** placeCounts[0] = ile razy 1. miejsce itd. */
  placeCounts: number[];
}

export function playerStats(history: FinishedGame[]): PlayerStats[] {
  const map = new Map<string, PlayerStats & { placeSum: number; lastAt: number }>();
  for (const g of history) {
    const maxPlace = Math.max(...g.results.map((r) => r.place));
    for (const r of g.results) {
      let s = map.get(r.playerId);
      if (!s) {
        s = {
          playerId: r.playerId,
          name: r.name,
          photo: r.photo,
          games: 0,
          totalIn: 0,
          totalNet: 0,
          avgNet: 0,
          wins: 0,
          podiums: 0,
          lastPlaces: 0,
          avgPlace: 0,
          best: -Infinity,
          worst: Infinity,
          rebuys: 0,
          placeCounts: [],
          placeSum: 0,
          lastAt: 0,
        };
        map.set(r.playerId, s);
      }
      // Najświeższa nazwa / zdjęcie
      if (g.endedAt >= s.lastAt) {
        s.name = r.name;
        s.photo = r.photo;
        s.lastAt = g.endedAt;
      }
      s.games++;
      s.totalIn += r.totalIn;
      s.totalNet += r.net;
      s.rebuys += r.rebuyCount;
      s.placeSum += r.place;
      if (r.place === 1) s.wins++;
      if (r.place <= 3) s.podiums++;
      if (r.place === maxPlace && g.results.length > 1) s.lastPlaces++;
      s.best = Math.max(s.best, r.net);
      s.worst = Math.min(s.worst, r.net);
      while (s.placeCounts.length < r.place) s.placeCounts.push(0);
      s.placeCounts[r.place - 1]++;
    }
  }
  return [...map.values()]
    .map(({ placeSum, lastAt, ...s }) => ({
      ...s,
      avgNet: Math.round(s.totalNet / s.games),
      avgPlace: placeSum / s.games,
    }))
    .sort((a, b) => b.totalNet - a.totalNet);
}

export function overview(history: FinishedGame[]) {
  const games = history.length;
  const totalPot = history.reduce((s, g) => s + g.pot, 0);
  const biggestPot = history.reduce((m, g) => Math.max(m, g.pot), 0);
  let biggestWin: { name: string; net: Money } | null = null;
  for (const g of history)
    for (const r of g.results)
      if (!biggestWin || r.net > biggestWin.net) biggestWin = { name: r.name, net: r.net };
  return { games, totalPot, biggestPot, biggestWin, avgPot: games ? Math.round(totalPot / games) : 0 };
}
