import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { Avatar, Button, Card, Empty, SectionTitle, styles } from '../../src/components/ui';
import { AmountSheet } from '../../src/components/AmountSheet';
import { ResultsList, TransfersList } from '../../src/components/Results';
import { formatMoney } from '../../src/lib/money';
import { computeResults, potOf, totalIn } from '../../src/lib/results';
import { settle } from '../../src/lib/settle';
import { confirmAlert } from '../../src/lib/confirm';
import { colors } from '../../src/theme';
import type { Money } from '../../src/types';

export default function SettleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const game = store.state.activeGames.find((g) => g.id === id);
  const room = game && store.state.rooms.find((r) => r.id === game.roomId);
  const [editing, setEditing] = useState<string | null>(null);
  const [seed, setSeed] = useState(0);

  const cashOuts = useMemo(() => {
    const m: Record<string, Money> = {};
    game?.entries.forEach((e) => {
      if (e.cashOut != null) m[e.playerId] = e.cashOut;
    });
    return m;
  }, [game]);

  const pot = game ? potOf(game) : 0;
  const entered = game ? game.entries.filter((e) => e.cashOut != null).length : 0;
  const allEntered = !!game && entered === game.entries.length;
  const sumOut = Object.values(cashOuts).reduce((s, v) => s + v, 0);
  const diff = sumOut - pot;
  const balanced = allEntered && diff === 0;

  const results = useMemo(
    () => (game && room && balanced ? computeResults(game, room.players, cashOuts) : []),
    [game, room, balanced, cashOuts],
  );
  const transfers = useMemo(
    () => (balanced ? settle(results.map((r) => ({ id: r.playerId, amount: r.net }))) : []),
    // seed wymusza ponowne losowanie
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results, balanced, seed],
  );

  if (!game || !room) return <Empty title="Ta gra nie jest już aktywna" />;

  const playerOf = (pid: string) => room.players.find((p) => p.id === pid);
  const editEntry = game.entries.find((e) => e.playerId === editing);

  const finish = () =>
    confirmAlert(
      'Zakończyć grę?',
      'Gra zostanie zapisana w historii. Po zakończeniu nie będzie można jej edytować.',
      () => {
        const finishedId = store.finishGame(game.id, transfers);
        router.dismissTo(`/room/${room.id}`);
        router.push(`/history/${finishedId}`);
      },
      'Zakończ i zapisz',
    );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <SectionTitle>Ile komu zostało?</SectionTitle>
        <Card style={{ paddingVertical: 4 }}>
          {game.entries.map((e, i) => {
            const p = playerOf(e.playerId);
            const name = p?.name ?? 'Gracz';
            return (
              <Pressable
                key={e.playerId}
                onPress={() => setEditing(e.playerId)}
                style={[
                  styles.row,
                  { paddingVertical: 10, gap: 12 },
                  i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}
              >
                <Avatar name={name} photo={p?.photo} size={42} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.text, { fontWeight: '700' }]}>{name}</Text>
                  <Text style={[styles.muted, { fontSize: 12 }]}>wpłacił {formatMoney(totalIn(e))}</Text>
                </View>
                {e.cashOut != null ? (
                  <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
                    {formatMoney(e.cashOut)}
                  </Text>
                ) : (
                  <Text style={{ color: colors.gold, fontWeight: '700' }}>Wpisz →</Text>
                )}
              </Pressable>
            );
          })}
        </Card>

        <Card style={{ borderColor: balanced ? colors.feltLight : allEntered ? colors.red : colors.border }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Text style={styles.muted}>Pula (wpłaty)</Text>
            <Text style={[styles.text, { fontWeight: '700' }]}>{formatMoney(pot)}</Text>
          </View>
          <View style={[styles.row, { justifyContent: 'space-between', marginTop: 6 }]}>
            <Text style={styles.muted}>Suma pozostałych ({entered}/{game.entries.length})</Text>
            <Text style={[styles.text, { fontWeight: '700' }]}>{formatMoney(sumOut)}</Text>
          </View>
          {allEntered ? (
            <Text
              style={{
                marginTop: 10,
                fontWeight: '700',
                color: balanced ? colors.green : colors.red,
              }}
            >
              {balanced
                ? '✓ Wszystko się zgadza'
                : diff > 0
                  ? `Na stole jest o ${formatMoney(diff)} za dużo – sprawdź kwoty`
                  : `Brakuje ${formatMoney(-diff)} – sprawdź kwoty`}
            </Text>
          ) : (
            <Text style={[styles.muted, { marginTop: 10 }]}>
              Do rozdzielenia zostało: {formatMoney(Math.max(pot - sumOut, 0))}
            </Text>
          )}
        </Card>

        {balanced ? (
          <>
            <SectionTitle>Miejsca</SectionTitle>
            <ResultsList results={results} />

            <SectionTitle
              right={
                transfers.length > 1 ? (
                  <Pressable onPress={() => setSeed((s) => s + 1)} style={[styles.row, { gap: 4 }]}>
                    <Ionicons name="shuffle" size={16} color={colors.gold} />
                    <Text style={{ color: colors.gold, fontWeight: '700' }}>Losuj ponownie</Text>
                  </Pressable>
                ) : undefined
              }
            >
              Kto komu oddaje ({transfers.length})
            </SectionTitle>
            <TransfersList
              transfers={transfers}
              nameOf={(pid) => playerOf(pid)?.name ?? 'Gracz'}
              photoOf={(pid) => playerOf(pid)?.photo}
            />

            <Button variant="gold" title="🏁  Zakończ grę i zapisz" onPress={finish} style={{ marginTop: 8 }} />
          </>
        ) : null}
      </ScrollView>

      <AmountSheet
        visible={!!editing}
        title={`Zostało – ${editing ? playerOf(editing)?.name ?? '' : ''}`}
        subtitle={editEntry ? `Wpłacił łącznie ${formatMoney(totalIn(editEntry))}` : undefined}
        initial={editEntry?.cashOut}
        quick={editEntry ? [0, totalIn(editEntry), Math.max(pot - sumOut + (editEntry.cashOut ?? 0), 0)] : []}
        allowZero
        onClose={() => setEditing(null)}
        onSave={(amount) => editing && store.setCashOut(game.id, editing, amount)}
      />
    </View>
  );
}
