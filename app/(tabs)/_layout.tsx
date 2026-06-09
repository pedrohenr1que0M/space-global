import { Tabs } from 'expo-router';
import { Colors } from '../../src/constants/theme';
import { Text } from 'react-native';
import { useMission } from '../../src/context/MissionContext';

function TabIcon({ symbol, focused }: { symbol: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{symbol}</Text>
  );
}

export default function TabsLayout() {
  const { state } = useMission();
  const unreadAlerts = state.alerts.filter((a) => !a.acknowledged).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: 'monospace',
          letterSpacing: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'CENTRAL',
          tabBarIcon: ({ focused }) => <TabIcon symbol="🛰️" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="missions"
        options={{
          title: 'MISSÕES',
          tabBarIcon: ({ focused }) => <TabIcon symbol="🚀" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="telemetry"
        options={{
          title: 'TELEMETRIA',
          tabBarIcon: ({ focused }) => <TabIcon symbol="📡" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="crew"
        options={{
          title: 'TRIPULAÇÃO',
          tabBarIcon: ({ focused }) => <TabIcon symbol="👨‍🚀" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'ALERTAS',
          tabBarIcon: ({ focused }) => <TabIcon symbol="⚠️" focused={focused} />,
          tabBarBadge: unreadAlerts > 0 ? unreadAlerts : undefined,
          tabBarBadgeStyle: { backgroundColor: Colors.danger, fontSize: 10 },
        }}
      />
    </Tabs>
  );
}