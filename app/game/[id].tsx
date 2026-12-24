import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { Avatar, Button, Card, Empty, SectionTitle, styles } from '../../src/components/ui';
import { AmountSheet } from '../../src/components/AmountSheet';
import { Sheet } from '../../src/components/Sheet';
import { formatMoney } from '../../src/lib/money';
import { potOf, totalIn } from '../../src/lib/results';
import { confirmAlert } from '../../src/lib/confirm';
import { colors, radius } from '../../src/theme';

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const game = store.state.activeGames.find((g) => g.id === id);
  const room = game && store.state.rooms.find((r) => r.id === game.roomId);
  const [amountFor, setAmountFor] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  if (!game || !room) return <Empty title="Ta gra nie jest już aktywna" text="Sprawdź zakładkę Historia." />;

  const playerOf = (pid: string) => room.players.find((p) => p.id === pid);
  const pot = potOf(game);
  const notInGame = room.players.filter((p) => !game.entries.some((e) => e.playerId === p.id));
  const amountEntry = game.entries.find((e) => e.playerId === amountFor);
  const amountPlayer = amountFor ? playerOf(amountFor) : undefined;
  const isRebuy = (amountEntry?.txs.length ?? 0) > 0;
  const everyonePaid = game.entries.every((e) => e.txs.length > 0);

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: room.name,
          headerRight: () => (
            <Pressable
              hitSlop={14}
              style={{ padding: 8, marginRight: 4 }}
              onPress={() =>
                confirmAlert(
                  'Anulować grę?',
                  'Gra zostanie usunięta bez zapisu do historii.',
                  () => {
                    store.cancelGame(game.id);
                    router.back();
                  },
                  'Anuluj grę',
                  true,
                )
              }
            >
              <Text style={{ color: colors.red, fontSize: 15 }}>Anuluj</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
          <Text style={styles.section}>Pula na stole</Text>
          <Text style={{ color: colors.gold, fontSize: 40, fontWeight: '900', marginTop: 4 }}>
            {formatMoney(pot)}
          </Text>
          <Text style={styles.muted}>
            {game.entries.length} graczy · od {new Date(game.startedAt).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </Card>

        <SectionTitle
          right={
            notInGame.length > 0 ? (
              <Button small variant="secondary" title="+ Dosiada się" onPress={() => setAddOpen(true)} />
            ) : undefined
          }
        >
          Wpłaty graczy
        </SectionTitle>

        {game.entries.map((e) => {
          const p = playerOf(e.playerId);
          const name = p?.name ?? 'Gracz';
          return (
            <Card key={e.playerId}>
              <View style={[styles.row, { gap: 12 }]}>
                <Avatar name={name} photo={p?.photo} size={48} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.text, { fontWeight: '700', fontSize: 17 }]}>{name}</Text>
                  <Text style={styles.muted}>
                    {e.txs.length === 0
                      ? 'brak wpłaty'
                      : `${e.txs.length - 1 > 0 ? `${e.txs.length - 1}× dokupienie` : 'tylko wpłata'}`}
                  </Text>
                </View>
                <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>
                  {formatMoney(totalIn(e))}
                </Text>
              </View>
              <View style={[styles.row, { flexWrap: 'wrap', gap: 6, marginTop: 10 }]}>
                {e.txs.map((t) => (
                  <Pressable
                    key={t.id}
                    onLongPress={() =>
                      confirmAlert('Usunąć wpłatę?', `${formatMoney(t.amount)} – ${name}`, () =>
                        store.removeTx(game.id, e.playerId, t.id), 'Usuń', true)
                    }
                    style={{
                      backgroundColor: t.type === 'buyin' ? colors.felt : colors.surface2,
                      borderRadius: radius.sm,
                      paddingVertical: 5,
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>
                      {t.type === 'buyin' ? 'Wpłata ' : '+ '}
                      {formatMoney(t.amount)}
                    </Text>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => setAmountFor(e.playerId)}
                  style={{
                    borderRadius: radius.sm,
                    paddingVertical: 5,
                    paddingHorizontal: 10,
                    borderWidth: 1,
                    borderColor: colors.gold,
                    borderStyle: 'dashed',
                  }}
                >
                  <Text style={{ color: colors.gold, fontSize: 13, fontWeight: '700' }}>
                    {e.txs.length === 0 ? '+ Wpłata' : '+ Dokup'}
                  </Text>
                </Pressable>
                {e.txs.length === 0 ? (
                  <Pressable
                    onPress={() => store.removePlayerFromGame(game.id, e.playerId)}
                    style={{ paddingVertical: 5, paddingHorizontal: 6 }}
                  >
                    <Text style={{ color: colors.muted, fontSize: 13 }}>usuń z gry</Text>
                  </Pressable>
                ) : null}
              </View>
            </Card>
          );
        })}
        <Text style={[styles.muted, { fontSize: 12, textAlign: 'center', marginBottom: 16 }]}>
          Przytrzymaj wpłatę, aby ją usunąć.
        </Text>

        <Button
          variant="gold"
          title="Koniec gry – wpisz, ile zostało"
          onPress={() => router.push(`/settle/${game.id}`)}
          disabled={pot === 0 || !everyonePaid}
        />
        {!everyonePaid ? (
          <Text style={[styles.muted, { textAlign: 'center', marginTop: 8 }]}>
            Każdy gracz musi mieć co najmniej jedną wpłatę.
          </Text>
        ) : null}
      </ScrollView>

      <AmountSheet
        visible={!!amountFor}
        title={`${isRebuy ? 'Dokupienie' : 'Wpłata'} – ${amountPlayer?.name ?? ''}`}
        subtitle={isRebuy ? 'Uzupełnienie żetonów w trakcie gry.' : 'Pierwsza wpłata gracza.'}
        initial={room.defaultBuyIn}
        quick={[Math.round(room.defaultBuyIn / 2), room.defaultBuyIn, room.defaultBuyIn * 2]}
        confirmLabel="Dodaj"
        onClose={() => setAmountFor(null)}
        onSave={(amount) => amountFor && store.addTx(game.id, amountFor, isRebuy ? 'rebuy' : 'buyin', amount)}
      />

      <Sheet visible={addOpen} title="Kto się dosiada?" onClose={() => setAddOpen(false)}>
        {notInGame.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => {
              store.addPlayerToGame(game.id, p.id);
              setAddOpen(false);
            }}
            style={[styles.row, { gap: 12, paddingVertical: 8 }]}
          >
            <Avatar name={p.name} photo={p.photo} size={40} />
            <Text style={[styles.text, { flex: 1 }]}>{p.name}</Text>
            <Ionicons name="add-circle" size={26} color={colors.feltLight} />
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}
