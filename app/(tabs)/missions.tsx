import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getMissionStatusColor, getMissionStatusLabel } from '../../src/utils/telemetry';
import { MissionStatus } from '../../src/types';

const STATUS_FILTERS: { label: string; value: MissionStatus | 'all' }[] = [
  { label: 'TODAS', value: 'all' },
  { label: 'ATIVAS', value: 'active' },
  { label: 'ESPERA', value: 'standby' },
  { label: 'CRÍTICA', value: 'critical' },
  { label: 'CONCLUÍDA', value: 'completed' },
];

export default function MissionsScreen() {
  const { state } = useMission();
  const router = useRouter();
  const [filter, setFilter] = useState<MissionStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = state.missions.filter((m) => {
    const matchStatus = filter === 'all' || m.status === filter;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.destination.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>🚀 MISSÕES</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/mission/new')}
        >
          <Text style={styles.addButtonText}>+ NOVA</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <TextInput
        style={styles.search}
        placeholder="Buscar missão ou destino..."
        placeholderTextColor={Colors.textMuted}
        value={search}
        onChangeText={setSearch}
      />

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow}>
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterChip, filter === f.value && styles.filterChipActive]}
            onPress={() => setFilter(f.value)}
          >
            <Text style={[styles.filterChipText, filter === f.value && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Count */}
      <Text style={styles.count}>{filtered.length} MISSÃO(ÕES) ENCONTRADA(S)</Text>

      {/* List */}
      {filtered.length === 0 ? (
        <Text style={styles.empty}>Nenhuma missão encontrada.</Text>
      ) : (
        filtered.map((mission) => (
          <TouchableOpacity
            key={mission.id}
            style={styles.card}
            onPress={() => router.push(`/mission/${mission.id}`)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardName}>{mission.name}</Text>
              <View style={[styles.badge, { borderColor: getMissionStatusColor(mission.status) }]}>
                <Text style={[styles.badgeText, { color: getMissionStatusColor(mission.status) }]}>
                  {getMissionStatusLabel(mission.status)}
                </Text>
              </View>
            </View>
            <Text style={styles.cardDestination}>📍 {mission.destination}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>{mission.description}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.cardMeta}>👥 {mission.crew.length} tripulantes</Text>
              <Text style={styles.cardMeta}>🗓️ {new Date(mission.launchDate).toLocaleDateString('pt-BR')}</Text>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  title: { fontSize: FontSizes.xl, color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 2 },
  addButton: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  addButtonText: { color: Colors.background, fontFamily: 'monospace', fontWeight: 'bold', fontSize: FontSizes.sm },
  search: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.textPrimary, fontFamily: 'monospace', marginBottom: Spacing.sm },
  filtersRow: { marginBottom: Spacing.sm },
  filterChip: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginRight: Spacing.sm },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs, letterSpacing: 1 },
  filterChipTextActive: { color: Colors.background, fontWeight: 'bold' },
  count: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1, marginBottom: Spacing.md },
  empty: { color: Colors.textMuted, fontFamily: 'monospace', textAlign: 'center', padding: Spacing.lg },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  cardName: { fontSize: FontSizes.lg, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  badge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  badgeText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  cardDestination: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', marginBottom: Spacing.xs },
  cardDesc: { fontSize: FontSizes.sm, color: Colors.textMuted, fontFamily: 'monospace', marginBottom: Spacing.sm, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  cardMeta: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontFamily: 'monospace' },
});