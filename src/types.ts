/** Kwoty trzymamy w groszach (liczby całkowite), żeby uniknąć błędów zaokrągleń. */
export type Money = number;

export interface Player {
  id: string;
  name: string;
  /** Nazwa pliku w katalogu zdjęć aplikacji albo pełny URI (web / data:). */
  photo?: string;
  createdAt: number;
}

export interface Room {
  id: string;
  name: string;
  players: Player[];
  /** Domyślna kwota wpłaty – podpowiadana przy dodawaniu. */
  defaultBuyIn: Money;
  createdAt: number;
}

export type TxType = 'buyin' | 'rebuy';

export interface Tx {
  id: string;
  type: TxType;
  amount: Money;
  at: number;
}

export interface GameEntry {
  playerId: string;
  txs: Tx[];
  /** Ile graczowi zostało na koniec gry. */
  cashOut?: Money;
}

export interface ActiveGame {
  id: string;
  roomId: string;
  startedAt: number;
  entries: GameEntry[];
}

export interface Transfer {
  from: string;
  to: string;
  amount: Money;
}

export interface PlayerResult {
  playerId: string;
  name: string;
  photo?: string;
  totalIn: Money;
  txCount: number;
  rebuyCount: number;
  cashOut: Money;
  net: Money;
  place: number;
}

/** Zakończona gra – zapisana na stałe, bez możliwości edycji. */
export interface FinishedGame {
  id: string;
  roomId: string;
  roomName: string;
  startedAt: number;
  endedAt: number;
  pot: Money;
  results: PlayerResult[];
  transfers: Transfer[];
}

export interface AppState {
  rooms: Room[];
  activeGames: ActiveGame[];
  history: FinishedGame[];
}
