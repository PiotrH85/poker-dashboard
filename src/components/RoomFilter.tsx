import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { colors } from '../theme';
import type { FinishedGame } from '../types';

/** Poziomy wybór pokoju (na podstawie historii – działa też dla usuniętych pokoi). */
export function RoomFilter({
  history,
  value,
  onChange,
}: {
  history: FinishedGame[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const rooms = new Map<string, string>();
  history.forEach((g) => !rooms.has(g.roomId) && rooms.set(g.roomId, g.roomName));
  if (rooms.size < 2) return null;
  const items: [string | null, string][] = [[null, 'Wszystkie'], ...rooms.entries()];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12, flexGrow: 0 }}>
      {items.map(([id, name]) => {
        const on = value === id;
        return (
          <Pressable
            key={id ?? 'all'}
            onPress={() => onChange(id)}
            style={{
              paddingVertical: 7,
              paddingHorizontal: 14,
              borderRadius: 999,
              marginRight: 8,
              backgroundColor: on ? colors.gold : colors.surface2,
            }}
          >
            <Text style={{ color: on ? '#1b1606' : colors.text, fontWeight: '700' }}>{name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
