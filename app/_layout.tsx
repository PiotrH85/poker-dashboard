import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from '../src/store';
import { Loading } from '../src/components/ui';
import { colors } from '../src/theme';

function Root() {
  const { ready } = useStore();
  if (!ready) return <Loading />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
        headerBackTitle: 'Wróć',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="room/[id]" options={{ title: 'Pokój' }} />
      <Stack.Screen name="game/[id]" options={{ title: 'Gra' }} />
      <Stack.Screen name="settle/[id]" options={{ title: 'Rozliczenie' }} />
      <Stack.Screen name="history/[id]" options={{ title: 'Gra z historii' }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Root />
    </StoreProvider>
  );
}
