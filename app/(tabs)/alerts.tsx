import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getAlertLevelColor } from '../../src/utils/telemetry';
import { AlertLevel } from '../../src/types';

const LEVEL_FILTERS: { label: string; value: AlertLevel | 'all' }[] = [
  { label: 'TODOS', value: 'all' },
  { label: 'CRÍTICOS', value: 'critical' },
  { label: 'AVISOS', value: 'warning' },
  { label: 'INFO', value: 'info' },
];

export default function AlertsScreen() {
  const { state, acknowledgeAlert } = useMission();
  const [filter, setFilter] = useState<AlertLevel | 'all'>('all');
  const [showAcknowledged, setShowAcknowledged] = useState(false);

  const filtered = state.alerts.filter((a) => {
    const matchLevel = filter === 'all' || a.level === filter;
    const matchAck = showAcknowledged ? true : !a.acknowledged;
    return matchLevel && matchAck;
  });

  const criticalCount = state.alerts.filter((a) => a.level === 'critical' && !a.acknowledged).length;
  const warningCount = state.alerts.filter((a) => a.level === 'warning' && !a.acknowledged).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>⚠️ ALERTAS</Text>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: Colors.danger }]}>
          <Text style={[styles.summaryValue, { color: Colors.danger }]}>{criticalCount}</Text>
          <Text style={styles.summaryLabel}>CRÍTICOS</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: Colors.warning }]}>
          <Text style={[styles.summaryValue, { color: Colors.warning }]}>{warningCount}</Text>
          <Text style={styles.summaryLabel}>AVISOS</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{state.alerts.filter((a) => a.acknowledged).length}</Text>
          <Text style={styles.summaryLabel}>RESOLVIDOS</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {LEVEL_FILTERS.map((f) => (
            <TouchableOpacity
              key={f.value}
              style={[styles.chip, filter === f.value && styles.chipActive]}
              onPress={() => setFilter(f.value)}
            >
              <Text style={[styles.chipText, filter === f.value && styles.chipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <TouchableOpacity
          style={[styles.chip, showAcknowledged && styles.chipActive]}
          onPress={() => setShowAcknowledged(!showAcknowledged)}
        >
          <Text style={[styles.chipText, showAcknowledged && styles.chipTextActive]}>
            RESOLVIDOS
          </Text>
        </TouchableOpacity>
      </View>

      {/* Alerts List */}
      {filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>✅</Text>
          <Text style={styles.emptyText}>Nenhum alerta no momento.</Text>
        </View>
      ) : (
        filtered.map((alert) => {
          const color = getAlertLevelColor(alert.level);
          return (
            <View
              key={alert.id}
              style={[styles.card, { borderColor: alert.acknowledged ? Colors.border : color }, alert.acknowledged && styles.cardAcknowledged]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.levelBadge, { backgroundColor: color + '22', borderColor: color }]}>
                  <Text style={[styles.levelText, { color }]}>
                    {alert.level.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.missionName}>{alert.missionName}</Text>
                {!alert.acknowledged && (
                  <TouchableOpacity
                    style={styles.ackButton}
                    onPress={() => acknowledgeAlert(alert.id)}
                  >
                    <Text style={styles.ackButtonText}>✓ ACK</Text>
                  </TouchableOpacity>
                )}
                {alert.acknowledged && (
                  <Text style={styles.resolvedText}>✓ RESOLVIDO</Text>
                )}
              </View>
              <Text style={styles.message}>{alert.message}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.meta}>
                  {alert.parameter.toUpperCase()}: {alert.value.toFixed(1)} → limite {alert.threshold}
                </Text>
                <Text style={styles.meta}>
                  {new Date(alert.timestamp).toLocaleTimeString('pt-BR')}
                </Text>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  title: { fontSize: FontSizes.xl, color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 2, marginBottom: Spacing.md },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  summaryCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.sm, alignItems: 'center' },
  summaryValue: { fontSize: FontSizes.xl, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  summaryLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1 },
  filterRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.sm },
  chip: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginRight: Spacing.sm },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs, letterSpacing: 1 },
  chipTextActive: { color: Colors.background, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', padding: Spacing.xl },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.md },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.sm },
  cardAcknowledged: { opacity: 0.5 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  levelBadge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  levelText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  missionName: { flex: 1, fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace' },
  ackButton: { backgroundColor: Colors.success + '22', borderWidth: 1, borderColor: Colors.success, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  ackButtonText: { color: Colors.success, fontFamily: 'monospace', fontSize: FontSizes.xs, fontWeight: 'bold' },
  resolvedText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs },
  message: { fontSize: FontSizes.sm, color: Colors.textPrimary, fontFamily: 'monospace', marginBottom: Spacing.sm, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace' },
});