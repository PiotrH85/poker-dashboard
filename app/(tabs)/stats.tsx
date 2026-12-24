import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStore } from '../../src/store';
import { Avatar, Card, Empty, SectionTitle, styles } from '../../src/components/ui';
import { RoomFilter } from '../../src/components/RoomFilter';
import { formatMoney, plural } from '../../src/lib/money';
import { overview, playerStats, PlayerStats } from '../../src/lib/stats';
import { colors, netColor, placeColor, radius } from '../../src/theme';

type SortKey = 'net' | 'wins' | 'place' | 'games';
const SORTS: [SortKey, string][] = [
  ['net', 'Bilans'],
  ['wins', 'Wygrane'],
  ['place', 'Śr. miejsce'],
  ['games', 'Gry'],
];

export default function StatsScreen() {
  const { state } = useStore();
  const [roomId, setRoomId] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('net');
  const [expanded, setExpanded] = useState<string | null>(null);

  const history = useMemo(
    () => state.history.filter((g) => !roomId || g.roomId === roomId),
    [state.history, roomId],
  );
  const ov = useMemo(() => overview(history), [history]);
  const players = useMemo(() => {
    const list = playerStats(history);
    const cmp: Record<SortKey, (a: PlayerStats, b: PlayerStats) => number> = {
      net: (a, b) => b.totalNet - a.totalNet,
      wins: (a, b) => b.wins - a.wins || b.podiums - a.podiums,
      place: (a, b) => a.avgPlace - b.avgPlace,
      games: (a, b) => b.games - a.games,
    };
    return list.sort(cmp[sort]);
  }, [history, sort]);

  if (state.history.length === 0)
    return (
      <View style={styles.screen}>
        <Empty title="Brak statystyk" text="Statystyki pojawią się po zakończeniu pierwszej gry." />
      </View>
    );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <RoomFilter history={state.history} value={roomId} onChange={setRoomId} />

      <View style={[styles.row, { gap: 10, flexWrap: 'wrap' }]}>
        <Tile label="Rozegrane gry" value={String(ov.games)} />
        <Tile label="Łączne pule" value={formatMoney(ov.totalPot)} />
        <Tile label="Średnia pula" value={formatMoney(ov.avgPot)} />
        <Tile label="Największa pula" value={formatMoney(ov.biggestPot)} />
      </View>
      {ov.biggestWin ? (
        <Card style={{ marginTop: 2 }}>
          <Text style={styles.muted}>Rekordowa wygrana jednej gry</Text>
          <Text style={[styles.text, { fontWeight: '800', marginTop: 2 }]}>
            {ov.biggestWin.name} · <Text style={{ color: colors.green }}>{formatMoney(ov.biggestWin.net, { sign: true })}</Text>
          </Text>
        </Card>
      ) : null}

      <SectionTitle>Ranking graczy</SectionTitle>
      <View style={[styles.row, { gap: 6, marginBottom: 12 }]}>
        {SORTS.map(([k, label]) => (
          <Pressable
            key={k}
            onPress={() => setSort(k)}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 999,
              backgroundColor: sort === k ? colors.felt : colors.surface2,
            }}
          >
            <Text style={{ color: colors.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {players.map((p, i) => {
        const open = expanded === p.playerId;
        return (
          <Pressable key={p.playerId} onPress={() => setExpanded(open ? null : p.playerId)}>
            <Card>
              <View style={[styles.row, { gap: 10 }]}>
                <Text style={{ width: 22, color: colors.muted, fontWeight: '800' }}>{i + 1}.</Text>
                <Avatar name={p.name} photo={p.photo} size={42} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.text, { fontWeight: '700' }]}>{p.name}</Text>
                  <Text style={[styles.muted, { fontSize: 12 }]}>
                    {plural(p.games, 'gra', 'gry', 'gier')} · 🥇 {p.wins} · śr. miejsce {p.avgPlace.toFixed(1)}
                  </Text>
                </View>
                <Text style={{ color: netColor(p.totalNet), fontWeight: '800', fontSize: 17 }}>
                  {formatMoney(p.totalNet, { sign: true })}
                </Text>
              </View>
              <PlaceBar counts={p.placeCounts} games={p.games} />
              {open ? (
                <View style={{ marginTop: 12, gap: 6 }}>
                  <Row label="Łącznie wpłacone" value={formatMoney(p.totalIn)} />
                  <Row label="Średnio na grę" value={formatMoney(p.avgNet, { sign: true })} color={netColor(p.avgNet)} />
                  <Row label="Najlepsza gra" value={formatMoney(p.best, { sign: true })} color={netColor(p.best)} />
                  <Row label="Najgorsza gra" value={formatMoney(p.worst, { sign: true })} color={netColor(p.worst)} />
                  <Row label="Podium (miejsca 1–3)" value={`${p.podiums} / ${p.games}`} />
                  <Row label="Ostatnie miejsca" value={String(p.lastPlaces)} />
                  <Row label="Dokupienia" value={String(p.rebuys)} />
                  <Row
                    label="Miejsca"
                    value={p.placeCounts.map((c, idx) => (c ? `${idx + 1}.×${c}` : null)).filter(Boolean).join('  ')}
                  />
                </View>
              ) : null}
            </Card>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flexBasis: '47%',
        flexGrow: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 14,
        marginBottom: 10,
      }}
    >
      <Text style={[styles.muted, { fontSize: 12 }]}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 4 }}>{value}</Text>
    </View>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={{ color: color ?? colors.text, fontWeight: '700' }}>{value}</Text>
    </View>
  );
}

/** Pasek rozkładu miejsc: złoto/srebro/brąz/reszta. */
function PlaceBar({ counts, games }: { counts: number[]; games: number }) {
  return (
    <View style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 10, backgroundColor: colors.surface2 }}>
      {counts.map((c, i) =>
        c ? (
          <View
            key={i}
            style={{ flex: c / games, backgroundColor: placeColor(i + 1), opacity: i >= 3 ? 0.35 : 1 }}
          />
        ) : null,
      )}
    </View>
  );
}
