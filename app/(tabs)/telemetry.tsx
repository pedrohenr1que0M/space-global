import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getParameterStatus, getStatusColor, formatTelemetryValue } from '../../src/utils/telemetry';
import { THRESHOLDS } from '../../src/constants/thresholds';
import { Telemetry } from '../../src/types';

const TELEMETRY_KEYS: (keyof Telemetry)[] = [
  'fuel', 'energy', 'oxygen', 'communication',
  'orbitalStability', 'temperature', 'pressure', 'speed', 'altitude',
];

export default function TelemetryScreen() {
  const { state } = useMission();
  const activeMissions = state.missions.filter(
    (m) => m.status === 'active' || m.status === 'critical'
  );
  const [selectedId, setSelectedId] = useState(activeMissions[0]?.id ?? null);
  const mission = state.missions.find((m) => m.id === selectedId);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>📡 TELEMETRIA</Text>

      {/* Mission Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectorRow}>
        {state.missions.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={[styles.selectorChip, selectedId === m.id && styles.selectorChipActive]}
            onPress={() => setSelectedId(m.id)}
          >
            <Text style={[styles.selectorText, selectedId === m.id && styles.selectorTextActive]}>
              {m.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {!mission ? (
        <Text style={styles.empty}>Nenhuma missão disponível.</Text>
      ) : (
        <>
          <Text style={styles.missionTitle}>{mission.name}</Text>
          <Text style={styles.updated}>
            Atualizado: {new Date(mission.updatedAt).toLocaleTimeString('pt-BR')}
          </Text>

          {TELEMETRY_KEYS.map((key) => {
            const value = mission.telemetry[key] as number;
            const status = getParameterStatus(key, value);
            const color = getStatusColor(status);
            const threshold = THRESHOLDS[key];
            const isPercent = threshold.unit === '%';
            const percent = isPercent ? value : ((value - (threshold.min ?? 0)) / ((threshold.max ?? 100) - (threshold.min ?? 0))) * 100;

            return (
              <View key={key} style={styles.sensorCard}>
                <View style={styles.sensorHeader}>
                  <Text style={styles.sensorLabel}>{threshold.label.toUpperCase()}</Text>
                  <View style={[styles.statusDot, { backgroundColor: color }]} />
                </View>
                <Text style={[styles.sensorValue, { color }]}>
                  {formatTelemetryValue(key, Number(value.toFixed(1)))}
                </Text>
                <View style={styles.bar}>
                  <View style={[styles.barFill, { width: `${Math.min(Math.max(percent, 0), 100)}%` as any, backgroundColor: color }]} />
                  {/* Warning line */}
                  <View style={[styles.thresholdLine, {
                    left: `${isPercent ? threshold.warning : ((threshold.warning - (threshold.min ?? 0)) / ((threshold.max ?? 100) - (threshold.min ?? 0))) * 100}%` as any,
                    backgroundColor: Colors.warning,
                  }]} />
                  {/* Critical line */}
                  <View style={[styles.thresholdLine, {
                    left: `${isPercent ? threshold.critical : ((threshold.critical - (threshold.min ?? 0)) / ((threshold.max ?? 100) - (threshold.min ?? 0))) * 100}%` as any,
                    backgroundColor: Colors.danger,
                  }]} />
                </View>
                <View style={styles.thresholdLabels}>
                  <Text style={styles.thresholdText}>⚠️ {threshold.warning}{threshold.unit}</Text>
                  <Text style={[styles.thresholdText, { color: Colors.danger }]}>🔴 {threshold.critical}{threshold.unit}</Text>
                </View>
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  title: { fontSize: FontSizes.xl, color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 2, marginBottom: Spacing.md },
  selectorRow: { marginBottom: Spacing.md },
  selectorChip: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginRight: Spacing.sm },
  selectorChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  selectorText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs, letterSpacing: 1 },
  selectorTextActive: { color: Colors.background, fontWeight: 'bold' },
  missionTitle: { fontSize: FontSizes.lg, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 4 },
  updated: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', marginBottom: Spacing.md },
  empty: { color: Colors.textMuted, fontFamily: 'monospace', textAlign: 'center', padding: Spacing.lg },
  sensorCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.sm },
  sensorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  sensorLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 2 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  sensorValue: { fontSize: FontSizes.xxl, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: Spacing.sm },
  bar: { height: 8, backgroundColor: Colors.surfaceLight, borderRadius: 4, overflow: 'hidden', position: 'relative', marginBottom: 4 },
  barFill: { height: '100%', borderRadius: 4 },
  thresholdLine: { position: 'absolute', width: 2, height: '100%', top: 0 },
  thresholdLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  thresholdText: { fontSize: FontSizes.xs, color: Colors.warning, fontFamily: 'monospace' },
});