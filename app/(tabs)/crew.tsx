import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getMissionStatusColor } from '../../src/utils/telemetry';

const CREW_STATUS_COLORS: Record<string, string> = {
  active: Colors.success,
  resting: Colors.primary,
  eva: Colors.accent,
  medical: Colors.danger,
};

const CREW_STATUS_LABELS: Record<string, string> = {
  active: 'ATIVO',
  resting: 'DESCANSO',
  eva: 'EVA',
  medical: 'MÉDICO',
};

export default function CrewScreen() {
  const { state } = useMission();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allCrew = state.missions.flatMap((m) =>
    m.crew.map((c) => ({ ...c, missionName: m.name, missionStatus: m.status }))
  );

  const selectedMission = selectedId
    ? state.missions.find((m) => m.id === selectedId)
    : null;

  const displayCrew = selectedMission
    ? selectedMission.crew.map((c) => ({
        ...c,
        missionName: selectedMission.name,
        missionStatus: selectedMission.status,
      }))
    : allCrew;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>👨‍🚀 TRIPULAÇÃO</Text>

      {/* Mission Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.chip, selectedId === null && styles.chipActive]}
          onPress={() => setSelectedId(null)}
        >
          <Text style={[styles.chipText, selectedId === null && styles.chipTextActive]}>
            TODAS
          </Text>
        </TouchableOpacity>
        {state.missions.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={[styles.chip, selectedId === m.id && styles.chipActive]}
            onPress={() => setSelectedId(m.id)}
          >
            <Text style={[styles.chipText, selectedId === m.id && styles.chipTextActive]}>
              {m.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{displayCrew.length}</Text>
          <Text style={styles.summaryLabel}>TOTAL</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, { color: Colors.success }]}>
            {displayCrew.filter((c) => c.status === 'active').length}
          </Text>
          <Text style={styles.summaryLabel}>ATIVOS</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, { color: Colors.primary }]}>
            {displayCrew.filter((c) => c.status === 'resting').length}
          </Text>
          <Text style={styles.summaryLabel}>DESCANSO</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, { color: Colors.danger }]}>
            {displayCrew.filter((c) => c.status === 'medical').length}
          </Text>
          <Text style={styles.summaryLabel}>MÉDICO</Text>
        </View>
      </View>

      {/* Crew List */}
      {displayCrew.map((member) => (
        <View key={`${member.id}-${member.missionName}`} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {member.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberRole}>{member.role}</Text>
              <Text style={styles.memberNationality}>🌍 {member.nationality}</Text>
            </View>
            <View style={styles.cardRight}>
              <View style={[styles.statusBadge, { borderColor: CREW_STATUS_COLORS[member.status] }]}>
                <Text style={[styles.statusText, { color: CREW_STATUS_COLORS[member.status] }]}>
                  {CREW_STATUS_LABELS[member.status]}
                </Text>
              </View>
              <Text style={[styles.missionTag, { color: getMissionStatusColor(member.missionStatus) }]}>
                {member.missionName}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  title: { fontSize: FontSizes.xl, color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 2, marginBottom: Spacing.md },
  filterRow: { marginBottom: Spacing.md },
  chip: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginRight: Spacing.sm },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs, letterSpacing: 1 },
  chipTextActive: { color: Colors.background, fontWeight: 'bold' },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  summaryCard: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.sm, alignItems: 'center' },
  summaryValue: { fontSize: FontSizes.xl, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  summaryLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1 },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary + '33', borderWidth: 1, borderColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', fontSize: FontSizes.lg },
  cardInfo: { flex: 1 },
  memberName: { fontSize: FontSizes.md, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  memberRole: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace' },
  memberNationality: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace' },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  statusBadge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  statusText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  missionTag: { fontSize: FontSizes.xs, fontFamily: 'monospace' },
});