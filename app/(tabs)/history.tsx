import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { Avatar, Card, Empty, styles } from '../../src/components/ui';
import { RoomFilter } from '../../src/components/RoomFilter';
import { formatMoney } from '../../src/lib/money';
import { colors, netColor } from '../../src/theme';

export default function HistoryScreen() {
  const { state } = useStore();
  const [roomId, setRoomId] = useState<string | null>(null);
  const games = state.history.filter((g) => !roomId || g.roomId === roomId);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <RoomFilter history={state.history} value={roomId} onChange={setRoomId} />
      {games.length === 0 ? (
        <Empty title="Brak zakończonych gier" text="Po zakończeniu gry zapisze się ona tutaj na stałe." />
      ) : null}
      {games.map((g) => {
        const winner = g.results[0];
        const loser = g.results[g.results.length - 1];
        return (
          <Pressable key={g.id} onPress={() => router.push(`/history/${g.id}`)}>
            <Card>
              <View style={[styles.row, { justifyContent: 'space-between' }]}>
                <Text style={[styles.text, { fontWeight: '700' }]}>{g.roomName}</Text>
                <Text style={styles.muted}>
                  {new Date(g.endedAt).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
              </View>
              <View style={[styles.row, { marginTop: 10, gap: 10 }]}>
                <Avatar name={winner.name} photo={winner.photo} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.text}>
                    🏆 {winner.name}{' '}
                    <Text style={{ color: netColor(winner.net), fontWeight: '700' }}>
                      {formatMoney(winner.net, { sign: true })}
                    </Text>
                  </Text>
                  <Text style={styles.muted}>
                    pula {formatMoney(g.pot)} · {g.results.length} graczy · najwięcej stracił {loser.name}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </View>
            </Card>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
