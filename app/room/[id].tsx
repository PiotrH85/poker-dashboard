import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { Avatar, Button, Card, Empty, Field, SectionTitle, styles } from '../../src/components/ui';
import { PlayerSheet } from '../../src/components/PlayerSheet';
import { Sheet } from '../../src/components/Sheet';
import { formatMoney, moneyToInput, parseMoney } from '../../src/lib/money';
import { potOf } from '../../src/lib/results';
import { confirmAlert } from '../../src/lib/confirm';
import { colors, netColor } from '../../src/theme';
import type { Player } from '../../src/types';

export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const { state } = store;
  const room = state.rooms.find((r) => r.id === id);

  const [playerSheet, setPlayerSheet] = useState<{ open: boolean; player?: Player }>({ open: false });
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomBuyIn, setRoomBuyIn] = useState('');

  if (!room) return <Empty title="Nie znaleziono pokoju" />;

  const active = state.activeGames.find((g) => g.roomId === room.id);
  const games = state.history.filter((g) => g.roomId === room.id);

  const openStart = () => {
    setSelected(new Set(room.players.map((p) => p.id)));
    setStartOpen(true);
  };

  const start = () => {
    const gameId = store.startGame(room.id, room.players.filter((p) => selected.has(p.id)).map((p) => p.id));
    setStartOpen(false);
    router.push(`/game/${gameId}`);
  };

  const toggle = (pid: string) => {
    const next = new Set(selected);
    next.has(pid) ? next.delete(pid) : next.add(pid);
    setSelected(next);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: room.name,
          headerRight: () => (
            <Pressable
              hitSlop={14}
              style={{ padding: 8, marginRight: 4 }}
              onPress={() => {
                setRoomName(room.name);
                setRoomBuyIn(moneyToInput(room.defaultBuyIn));
                setSettingsOpen(true);
              }}
            >
              <Ionicons name="settings-outline" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {active ? (
          <Pressable onPress={() => router.push(`/game/${active.id}`)}>
            <Card style={{ backgroundColor: colors.felt, borderColor: colors.feltLight }}>
              <Text style={{ color: '#d6f5e3', fontWeight: '700', fontSize: 13 }}>GRA W TOKU</Text>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 4 }}>
                Pula {formatMoney(potOf(active))}
              </Text>
              <Text style={{ color: '#d6f5e3', marginTop: 4 }}>
                {active.entries.length} graczy · stuknij, aby kontynuować →
              </Text>
            </Card>
          </Pressable>
        ) : (
          <Button
            variant="gold"
            title="▶︎  Rozpocznij nową grę"
            onPress={openStart}
            disabled={room.players.length < 2}
          />
        )}
        {!active && room.players.length < 2 ? (
          <Text style={[styles.muted, { marginTop: 8, textAlign: 'center' }]}>
            Dodaj co najmniej 2 graczy, aby zacząć grę.
          </Text>
        ) : null}

        <SectionTitle
          right={<Button small variant="secondary" title="+ Gracz" onPress={() => setPlayerSheet({ open: true })} />}
        >
          Gracze ({room.players.length})
        </SectionTitle>
        {room.players.length === 0 ? (
          <Card>
            <Text style={styles.muted}>Brak graczy. Dodaj ich i zrób im zdjęcie aparatem 📷</Text>
          </Card>
        ) : (
          <Card style={{ paddingVertical: 4 }}>
            {room.players.map((p, i) => (
              <Pressable
                key={p.id}
                onPress={() => setPlayerSheet({ open: true, player: p })}
                style={[
                  styles.row,
                  { paddingVertical: 10, gap: 12 },
                  i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}
              >
                <Avatar name={p.name} photo={p.photo} />
                <Text style={[styles.text, { flex: 1, fontWeight: '600' }]}>{p.name}</Text>
                <Ionicons name="create-outline" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </Card>
        )}

        <SectionTitle>Gry w tym pokoju ({games.length})</SectionTitle>
        {games.length === 0 ? (
          <Card>
            <Text style={styles.muted}>Zakończone gry pojawią się tutaj.</Text>
          </Card>
        ) : (
          games.slice(0, 10).map((g) => {
            const winner = g.results[0];
            return (
              <Pressable key={g.id} onPress={() => router.push(`/history/${g.id}`)}>
                <Card style={[styles.row, { gap: 12 }] as any}>
                  <Avatar name={winner?.name ?? '?'} photo={winner?.photo} size={38} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.text, { fontWeight: '600' }]}>
                      {new Date(g.endedAt).toLocaleDateString('pl-PL')} · pula {formatMoney(g.pot)}
                    </Text>
                    <Text style={styles.muted}>
                      🏆 {winner?.name}{' '}
                      <Text style={{ color: netColor(winner?.net ?? 0) }}>
                        {formatMoney(winner?.net ?? 0, { sign: true })}
                      </Text>
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </Card>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <PlayerSheet
        visible={playerSheet.open}
        initial={playerSheet.player}
        onClose={() => setPlayerSheet({ open: false })}
        onSave={(name, photo) => {
          if (playerSheet.player) store.updatePlayer(room.id, playerSheet.player.id, { name, photo });
          else store.addPlayer(room.id, name, photo);
        }}
        onDelete={
          playerSheet.player
            ? () => {
                const p = playerSheet.player!;
                if (active?.entries.some((e) => e.playerId === p.id)) {
                  confirmAlert('Gracz jest w trwającej grze', 'Najpierw usuń go z gry albo zakończ grę.');
                  return;
                }
                confirmAlert('Usunąć gracza?', `${p.name} zniknie z pokoju.`, () => {
                  store.deletePlayer(room.id, p.id);
                  setPlayerSheet({ open: false });
                }, 'Usuń', true);
              }
            : undefined
        }
      />

      <Sheet visible={startOpen} title="Kto gra?" onClose={() => setStartOpen(false)}>
        {room.players.map((p) => {
          const on = selected.has(p.id);
          return (
            <Pressable
              key={p.id}
              onPress={() => toggle(p.id)}
              style={[styles.row, { gap: 12, paddingVertical: 8 }]}
            >
              <Avatar name={p.name} photo={p.photo} size={40} />
              <Text style={[styles.text, { flex: 1 }]}>{p.name}</Text>
              <Ionicons
                name={on ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={on ? colors.feltLight : colors.muted}
              />
            </Pressable>
          );
        })}
        <View style={{ height: 12 }} />
        <Button title={`Start (${selected.size} graczy)`} onPress={start} disabled={selected.size < 2} />
      </Sheet>

      <Sheet visible={settingsOpen} title="Ustawienia pokoju" onClose={() => setSettingsOpen(false)}>
        <Field label="Nazwa" value={roomName} onChangeText={setRoomName} />
        <Field
          label="Domyślna wpłata (zł)"
          value={roomBuyIn}
          onChangeText={setRoomBuyIn}
          keyboardType="decimal-pad"
        />
        <Button
          title="Zapisz"
          disabled={!roomName.trim()}
          onPress={() => {
            store.updateRoom(room.id, {
              name: roomName.trim(),
              defaultBuyIn: parseMoney(roomBuyIn) ?? room.defaultBuyIn,
            });
            setSettingsOpen(false);
          }}
        />
        <View style={{ height: 10 }} />
        <Button
          variant="danger"
          title="Usuń pokój"
          onPress={() =>
            confirmAlert(
              'Usunąć pokój?',
              'Pokój i jego gracze zostaną usunięci. Zakończone gry zostaną w historii.',
              () => {
                setSettingsOpen(false);
                router.back();
                store.deleteRoom(room.id);
              },
              'Usuń',
              true,
            )
          }
        />
      </Sheet>
    </View>
  );
}
