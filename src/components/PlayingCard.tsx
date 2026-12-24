import React from 'react';
import { Text, View } from 'react-native';

/** Mała karta do zilustrowania układów, np. <Cards hand="A♠ K♠ Q♠" />. */
export function PlayingCard({ card, size = 34, dim }: { card: string; size?: number; dim?: boolean }) {
  const back = card === '??';
  const suit = card.slice(-1);
  const rank = card.slice(0, -1);
  const red = suit === '♥' || suit === '♦';
  return (
    <View
      style={{
        width: size,
        height: size * 1.4,
        borderRadius: size * 0.14,
        backgroundColor: back ? '#7a2632' : '#f7f5ef',
        borderWidth: back ? 2 : 0,
        borderColor: '#f7f5ef',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: dim ? 0.35 : 1,
        marginRight: 4,
      }}
    >
      {back ? (
        <Text style={{ color: '#f7f5ef', fontSize: size * 0.45 }}>♠</Text>
      ) : (
        <>
          <Text style={{ color: red ? '#c62f3b' : '#16181a', fontWeight: '800', fontSize: size * 0.4, lineHeight: size * 0.48 }}>
            {rank}
          </Text>
          <Text style={{ color: red ? '#c62f3b' : '#16181a', fontSize: size * 0.4, lineHeight: size * 0.46 }}>{suit}</Text>
        </>
      )}
    </View>
  );
}

/** Rząd kart. Karty poprzedzone "~" są przygaszone (nie należą do układu). */
export function Cards({ hand, size }: { hand: string; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {hand.split(' ').map((c, i) =>
        c === '|' ? (
          <View key={i} style={{ width: 10 }} />
        ) : (
          <PlayingCard key={i} card={c.replace('~', '')} dim={c.startsWith('~')} size={size} />
        ),
      )}
    </View>
  );
}
