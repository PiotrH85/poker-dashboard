import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { Avatar, Button, Card, Empty, Field, SectionTitle, styles } from '../../src/components/ui';
import { Sheet } from '../../src/components/Sheet';
import { formatMoney, parseMoney, plural } from '../../src/lib/money';
import { potOf } from '../../src/lib/results';
import { colors } from '../../src/theme';

export default function RoomsScreen() {
  const { state, addRoom } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [buyIn, setBuyIn] = useState('50');

  const create = () => {
    if (!name.trim()) return;
    const id = addRoom(name.trim(), parseMoney(buyIn) ?? 5000);
    setOpen(false);
    setName('');
    router.push(`/room/${id}`);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {state.rooms.length === 0 ? (
          <Empty
            title="Nie masz jeszcze pokoi"
            text="Pokój to stała ekipa graczy, np. „Czwartkowy poker”. Dodaj pokój, potem graczy ze zdjęciami."
          />
        ) : (
          <SectionTitle>Twoje pokoje</SectionTitle>
        )}
        {state.rooms.map((room) => {
          const active = state.activeGames.find((g) => g.roomId === room.id);
          const games = state.history.filter((g) => g.roomId === room.id).length;
          return (
            <Pressable key={room.id} onPress={() => router.push(`/room/${room.id}`)}>
              <Card>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <Text style={styles.h1}>{room.name}</Text>
                  {active ? (
                    <View style={{ backgroundColor: colors.felt, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>
                        GRA TRWA · {formatMoney(potOf(active))}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.muted, { marginTop: 4 }]}>
                  {plural(room.players.length, 'gracz', 'graczy', 'graczy')} ·{' '}
                  {plural(games, 'rozegrana gra', 'rozegrane gry', 'rozegranych gier')}
                </Text>
                {room.players.length > 0 ? (
                  <View style={[styles.row, { marginTop: 12 }]}>
                    {room.players.slice(0, 8).map((p, i) => (
                      <View key={p.id} style={{ marginLeft: i === 0 ? 0 : -10, borderRadius: 20, borderWidth: 2, borderColor: colors.surface }}>
                        <Avatar name={p.name} photo={p.photo} size={34} />
                      </View>
                    ))}
                    {room.players.length > 8 ? (
                      <Text style={[styles.muted, { marginLeft: 8 }]}>+{room.players.length - 8}</Text>
                    ) : null}
                  </View>
                ) : null}
              </Card>
            </Pressable>
          );
        })}
        <Button title="+ Dodaj pokój" onPress={() => setOpen(true)} style={{ marginTop: 8 }} />
      </ScrollView>

      <Sheet visible={open} title="Nowy pokój" onClose={() => setOpen(false)}>
        <Field label="Nazwa pokoju" value={name} onChangeText={setName} placeholder="np. Czwartkowy poker" autoFocus />
        <Field
          label="Domyślna wpłata (zł)"
          value={buyIn}
          onChangeText={setBuyIn}
          keyboardType="decimal-pad"
        />
        <Button title="Utwórz pokój" onPress={create} disabled={!name.trim()} />
      </Sheet>
    </View>
  );
}
