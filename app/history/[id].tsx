import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { Card, Empty, SectionTitle, styles } from '../../src/components/ui';
import { ResultsList, TransfersList } from '../../src/components/Results';
import { formatMoney } from '../../src/lib/money';
import { colors } from '../../src/theme';

/** Zakończona gra – tylko do odczytu. */
export default function HistoryGameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const game = state.history.find((g) => g.id === id);
  if (!game) return <Empty title="Nie znaleziono gry" />;

  const r = (pid: string) => game.results.find((x) => x.playerId === pid);
  const minutes = Math.round((game.endedAt - game.startedAt) / 60000);
  const rebuys = game.results.reduce((s, x) => s + x.rebuyCount, 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.h1}>{game.roomName}</Text>
        <Text style={[styles.muted, { marginTop: 4 }]}>
          {new Date(game.endedAt).toLocaleString('pl-PL', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <View style={[styles.row, { marginTop: 14, justifyContent: 'space-between' }]}>
          <Stat label="Pula" value={formatMoney(game.pot)} />
          <Stat label="Graczy" value={String(game.results.length)} />
          <Stat label="Dokupień" value={String(rebuys)} />
          <Stat label="Czas" value={minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`} />
        </View>
      </Card>

      <View style={[styles.row, { gap: 6, marginBottom: 4 }]}>
        <Ionicons name="lock-closed" size={13} color={colors.muted} />
        <Text style={[styles.muted, { fontSize: 12 }]}>Gra zakończona – zapis tylko do odczytu</Text>
      </View>

      <SectionTitle>Miejsca</SectionTitle>
      <ResultsList results={game.results} />

      <SectionTitle>Rozliczenie ({game.transfers.length} przelewów)</SectionTitle>
      <TransfersList
        transfers={game.transfers}
        nameOf={(pid) => r(pid)?.name ?? 'Gracz'}
        photoOf={(pid) => r(pid)?.photo}
      />
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{value}</Text>
      <Text style={[styles.muted, { fontSize: 12 }]}>{label}</Text>
    </View>
  );
}
