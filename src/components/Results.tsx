import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Card, styles } from './ui';
import { formatMoney } from '../lib/money';
import { colors, netColor, placeColor } from '../theme';
import type { PlayerResult, Transfer } from '../types';

const MEDAL = ['🥇', '🥈', '🥉'];

export function ResultsList({ results }: { results: PlayerResult[] }) {
  return (
    <Card style={{ paddingVertical: 4 }}>
      {results.map((r, i) => (
        <View
          key={r.playerId}
          style={[
            styles.row,
            { paddingVertical: 10, gap: 10 },
            i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
          ]}
        >
          <Text style={{ width: 30, textAlign: 'center', fontSize: r.place <= 3 ? 22 : 16, fontWeight: '800', color: placeColor(r.place) }}>
            {r.place <= 3 ? MEDAL[r.place - 1] : `${r.place}.`}
          </Text>
          <Avatar name={r.name} photo={r.photo} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.text, { fontWeight: '700' }]}>{r.name}</Text>
            <Text style={[styles.muted, { fontSize: 12 }]}>
              wpłacił {formatMoney(r.totalIn)} · zostało {formatMoney(r.cashOut)}
            </Text>
          </View>
          <Text style={{ color: netColor(r.net), fontSize: 17, fontWeight: '800' }}>
            {formatMoney(r.net, { sign: true })}
          </Text>
        </View>
      ))}
    </Card>
  );
}

export function TransfersList({
  transfers,
  nameOf,
  photoOf,
}: {
  transfers: Transfer[];
  nameOf: (id: string) => string;
  photoOf: (id: string) => string | undefined;
}) {
  if (transfers.length === 0)
    return (
      <Card>
        <Text style={styles.muted}>Nikt nikomu nic nie oddaje 🎉</Text>
      </Card>
    );
  return (
    <Card style={{ paddingVertical: 4 }}>
      {transfers.map((t, i) => (
        <View
          key={i}
          style={[
            styles.row,
            { paddingVertical: 12, gap: 8 },
            i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
          ]}
        >
          <Avatar name={nameOf(t.from)} photo={photoOf(t.from)} size={32} />
          <Text style={[styles.text, { fontWeight: '600', flexShrink: 1 }]} numberOfLines={1}>
            {nameOf(t.from)}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={colors.muted} />
          <Avatar name={nameOf(t.to)} photo={photoOf(t.to)} size={32} />
          <Text style={[styles.text, { fontWeight: '600', flex: 1 }]} numberOfLines={1}>
            {nameOf(t.to)}
          </Text>
          <Text style={{ color: colors.gold, fontWeight: '800', fontSize: 16 }}>{formatMoney(t.amount)}</Text>
        </View>
      ))}
    </Card>
  );
}
