import React from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getMissionStatusColor, getMissionStatusLabel, getParameterStatus, getStatusColor } from '../../src/utils/telemetry';
import { THRESHOLDS } from '../../src/constants/thresholds';
import { Telemetry } from '../../src/types';

export default function DashboardScreen() {
  const { state, dispatch } = useMission();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);

  const activeMissions = state.missions.filter(
    (m) => m.status === 'active' || m.status === 'critical'
  );
  const unreadAlerts = state.alerts.filter((a) => !a.acknowledged);
  const criticalAlerts = unreadAlerts.filter((a) => a.level === 'critical');

  const onRefresh = () => {
    setRefreshing(true);
    dispatch({ type: 'UPDATE_TELEMETRY' });
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (state.loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>INICIALIZANDO SISTEMA...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛰️ SPACE GLOBAL</Text>
        <Text style={styles.headerSubtitle}>CENTRAL DE MONITORAMENTO</Text>
        <Text style={styles.headerTime}>{new Date().toUTCString()}</Text>
      </View>

      {/* Status Bar */}
      <View style={styles.statusRow}>
        <View style={styles.statusCard}>
          <Text style={styles.statusValue}>{state.missions.length}</Text>
          <Text style={styles.statusLabel}>MISSÕES</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusValue, { color: Colors.success }]}>{activeMissions.length}</Text>
          <Text style={styles.statusLabel}>ATIVAS</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusValue, { color: unreadAlerts.length > 0 ? Colors.warning : Colors.success }]}>
            {unreadAlerts.length}
          </Text>
          <Text style={styles.statusLabel}>ALERTAS</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusValue, { color: criticalAlerts.length > 0 ? Colors.danger : Colors.success }]}>
            {criticalAlerts.length}
          </Text>
          <Text style={styles.statusLabel}>CRÍTICOS</Text>
        </View>
      </View>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <TouchableOpacity style={styles.criticalBanner} onPress={() => router.push('/(tabs)/alerts')}>
          <Text style={styles.criticalBannerText}>
            ⚠️ {criticalAlerts.length} ALERTA{criticalAlerts.length > 1 ? 'S' : ''} CRÍTICO{criticalAlerts.length > 1 ? 'S' : ''} — TOQUE PARA VER
          </Text>
        </TouchableOpacity>
      )}

      {/* Active Missions */}
      <Text style={styles.sectionTitle}>MISSÕES EM ANDAMENTO</Text>
      {activeMissions.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma missão ativa no momento.</Text>
      ) : (
        activeMissions.map((mission) => (
          <TouchableOpacity
            key={mission.id}
            style={styles.missionCard}
            onPress={() => router.push(`/mission/${mission.id}`)}
          >
            <View style={styles.missionHeader}>
              <Text style={styles.missionName}>{mission.name}</Text>
              <View style={[styles.statusBadge, { borderColor: getMissionStatusColor(mission.status) }]}>
                <Text style={[styles.statusBadgeText, { color: getMissionStatusColor(mission.status) }]}>
                  {getMissionStatusLabel(mission.status)}
                </Text>
              </View>
            </View>
            <Text style={styles.missionDestination}>📍 {mission.destination}</Text>
            <Text style={styles.missionCrew}>👥 {mission.crew.length} tripulantes</Text>

            {/* Mini Telemetry */}
            <View style={styles.miniTelemetry}>
              {(['fuel', 'energy', 'oxygen', 'communication'] as (keyof Telemetry)[]).map((key) => {
                const value = mission.telemetry[key] as number;
                const status = getParameterStatus(key, value);
                const color = getStatusColor(status);
                return (
                  <View key={key} style={styles.miniSensor}>
                    <Text style={[styles.miniSensorValue, { color }]}>{value.toFixed(0)}{THRESHOLDS[key].unit}</Text>
                    <Text style={styles.miniSensorLabel}>{THRESHOLDS[key].label.toUpperCase().slice(0, 5)}</Text>
                    <View style={styles.miniBar}>
                      <View style={[styles.miniBarFill, { width: `${Math.min(value, 100)}%` as any, backgroundColor: color }]} />
                    </View>
                  </View>
                );
              })}
            </View>
          </TouchableOpacity>
        ))
      )}

      {/* All Missions Quick Access */}
      <TouchableOpacity style={styles.allMissionsButton} onPress={() => router.push('/(tabs)/missions')}>
        <Text style={styles.allMissionsText}>VER TODAS AS MISSÕES →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  centered: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: Colors.primary, fontFamily: 'monospace', marginTop: Spacing.md, letterSpacing: 2 },
  header: { alignItems: 'center', paddingVertical: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border, marginBottom: Spacing.md },
  headerTitle: { fontSize: FontSizes.xxl, color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 3 },
  headerSubtitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 4, marginTop: 4 },
  headerTime: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', marginTop: 4 },
  statusRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  statusCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.sm, alignItems: 'center' },
  statusValue: { fontSize: FontSizes.xl, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  statusLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1, marginTop: 2 },
  criticalBanner: { backgroundColor: '#330000', borderWidth: 1, borderColor: Colors.danger, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md, alignItems: 'center' },
  criticalBannerText: { color: Colors.danger, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  sectionTitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 3, marginBottom: Spacing.sm },
  emptyText: { color: Colors.textMuted, fontFamily: 'monospace', textAlign: 'center', padding: Spacing.lg },
  missionCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md },
  missionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  missionName: { fontSize: FontSizes.lg, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  statusBadge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  statusBadgeText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  missionDestination: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', marginBottom: 2 },
  missionCrew: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', marginBottom: Spacing.sm },
  miniTelemetry: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  miniSensor: { flex: 1 },
  miniSensorValue: { fontSize: FontSizes.sm, fontFamily: 'monospace', fontWeight: 'bold' },
  miniSensorLabel: { fontSize: 9, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1 },
  miniBar: { height: 3, backgroundColor: Colors.surfaceLight, borderRadius: 2, marginTop: 3, overflow: 'hidden' },
  miniBarFill: { height: '100%', borderRadius: 2 },
  allMissionsButton: { borderWidth: 1, borderColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  allMissionsText: { color: Colors.primary, fontFamily: 'monospace', letterSpacing: 2, fontSize: FontSizes.sm },
});