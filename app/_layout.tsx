import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MissionProvider } from '../src/context/MissionContext';
import { Colors } from '../src/constants/theme';

export default function RootLayout() {
  return (
    <MissionProvider>
    <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="mission/[id]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: Colors.surface },
            headerTintColor: Colors.primary,
            headerTitleStyle: { color: Colors.textPrimary, fontFamily: 'monospace' },
            headerTitle: 'DETALHES DA MISSÃO',
            headerBackTitle: 'Voltar',
          }}
        />
      </Stack>
    </MissionProvider>
  );
}