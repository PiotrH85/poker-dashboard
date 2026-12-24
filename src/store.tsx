import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  ActiveGame,
  AppState,
  FinishedGame,
  Money,
  Player,
  Room,
  Transfer,
  TxType,
} from './types';
import { uid } from './lib/id';
import { computeResults, potOf } from './lib/results';
import { deletePhoto } from './lib/photos';

const STORAGE_KEY = 'poker-dashboard/state/v1';
const EMPTY: AppState = { rooms: [], activeGames: [], history: [] };

interface Store {
  ready: boolean;
  state: AppState;
  // Pokoje
  addRoom(name: string, defaultBuyIn: Money): string;
  updateRoom(id: string, patch: Partial<Pick<Room, 'name' | 'defaultBuyIn'>>): void;
  deleteRoom(id: string): void;
  // Gracze
  addPlayer(roomId: string, name: string, photo?: string): void;
  updatePlayer(roomId: string, playerId: string, patch: Partial<Pick<Player, 'name' | 'photo'>>): void;
  deletePlayer(roomId: string, playerId: string): void;
  // Gra
  startGame(roomId: string, playerIds: string[]): string;
  addPlayerToGame(gameId: string, playerId: string): void;
  removePlayerFromGame(gameId: string, playerId: string): void;
  addTx(gameId: string, playerId: string, type: TxType, amount: Money): void;
  removeTx(gameId: string, playerId: string, txId: string): void;
  setCashOut(gameId: string, playerId: string, amount: Money | undefined): void;
  cancelGame(gameId: string): void;
  finishGame(gameId: string, transfers: Transfer[]): string;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...EMPTY, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const mutate = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const mapRoom = (s: AppState, id: string, fn: (r: Room) => Room): AppState => ({
    ...s,
    rooms: s.rooms.map((r) => (r.id === id ? fn(r) : r)),
  });
  const mapGame = (s: AppState, id: string, fn: (g: ActiveGame) => ActiveGame): AppState => ({
    ...s,
    activeGames: s.activeGames.map((g) => (g.id === id ? fn(g) : g)),
  });

  const store = useMemo<Store>(
    () => ({
      ready,
      state,

      addRoom(name, defaultBuyIn) {
        const id = uid();
        mutate((s) => ({
          ...s,
          rooms: [...s.rooms, { id, name, defaultBuyIn, players: [], createdAt: Date.now() }],
        }));
        return id;
      },
      updateRoom(id, patch) {
        mutate((s) => mapRoom(s, id, (r) => ({ ...r, ...patch })));
      },
      deleteRoom(id) {
        // Historia gier zostaje (ma własną kopię danych graczy).
        const room = stateRef.current.rooms.find((r) => r.id === id);
        mutate((s) => ({
          ...s,
          rooms: s.rooms.filter((r) => r.id !== id),
          activeGames: s.activeGames.filter((g) => g.roomId !== id),
        }));
        const inHistory = new Set(
          stateRef.current.history.flatMap((g) => g.results.map((r) => r.photo)),
        );
        room?.players.forEach((p) => !inHistory.has(p.photo) && deletePhoto(p.photo));
      },

      addPlayer(roomId, name, photo) {
        mutate((s) =>
          mapRoom(s, roomId, (r) => ({
            ...r,
            players: [...r.players, { id: uid(), name, photo, createdAt: Date.now() }],
          })),
        );
      },
      updatePlayer(roomId, playerId, patch) {
        mutate((s) =>
          mapRoom(s, roomId, (r) => ({
            ...r,
            players: r.players.map((p) => (p.id === playerId ? { ...p, ...patch } : p)),
          })),
        );
      },
      deletePlayer(roomId, playerId) {
        mutate((s) =>
          mapRoom(s, roomId, (r) => ({ ...r, players: r.players.filter((p) => p.id !== playerId) })),
        );
      },

      startGame(roomId, playerIds) {
        const id = uid();
        mutate((s) => ({
          ...s,
          activeGames: [
            ...s.activeGames.filter((g) => g.roomId !== roomId),
            {
              id,
              roomId,
              startedAt: Date.now(),
              entries: playerIds.map((playerId) => ({ playerId, txs: [] })),
            },
          ],
        }));
        return id;
      },
      addPlayerToGame(gameId, playerId) {
        mutate((s) =>
          mapGame(s, gameId, (g) =>
            g.entries.some((e) => e.playerId === playerId)
              ? g
              : { ...g, entries: [...g.entries, { playerId, txs: [] }] },
          ),
        );
      },
      removePlayerFromGame(gameId, playerId) {
        mutate((s) =>
          mapGame(s, gameId, (g) => ({ ...g, entries: g.entries.filter((e) => e.playerId !== playerId) })),
        );
      },
      addTx(gameId, playerId, type, amount) {
        mutate((s) =>
          mapGame(s, gameId, (g) => ({
            ...g,
            entries: g.entries.map((e) =>
              e.playerId === playerId
                ? { ...e, txs: [...e.txs, { id: uid(), type, amount, at: Date.now() }] }
                : e,
            ),
          })),
        );
      },
      removeTx(gameId, playerId, txId) {
        mutate((s) =>
          mapGame(s, gameId, (g) => ({
            ...g,
            entries: g.entries.map((e) =>
              e.playerId === playerId ? { ...e, txs: e.txs.filter((t) => t.id !== txId) } : e,
            ),
          })),
        );
      },
      setCashOut(gameId, playerId, amount) {
        mutate((s) =>
          mapGame(s, gameId, (g) => ({
            ...g,
            entries: g.entries.map((e) => (e.playerId === playerId ? { ...e, cashOut: amount } : e)),
          })),
        );
      },
      cancelGame(gameId) {
        mutate((s) => ({ ...s, activeGames: s.activeGames.filter((g) => g.id !== gameId) }));
      },
      finishGame(gameId, transfers) {
        const s = stateRef.current;
        const game = s.activeGames.find((g) => g.id === gameId);
        const room = game && s.rooms.find((r) => r.id === game.roomId);
        if (!game || !room) throw new Error('Nie znaleziono gry');
        const cashOuts: Record<string, Money> = {};
        game.entries.forEach((e) => (cashOuts[e.playerId] = e.cashOut ?? 0));
        const finished: FinishedGame = Object.freeze({
          id: game.id,
          roomId: room.id,
          roomName: room.name,
          startedAt: game.startedAt,
          endedAt: Date.now(),
          pot: potOf(game),
          results: computeResults(game, room.players, cashOuts),
          transfers,
        });
        mutate((st) => ({
          ...st,
          activeGames: st.activeGames.filter((g) => g.id !== gameId),
          history: [finished, ...st.history],
        }));
        return finished.id;
      },
    }),
    [ready, state, mutate],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore poza StoreProvider');
  return s;
}
