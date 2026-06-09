import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMission } from '../../src/context/MissionContext';
import { Colors, FontSizes, Spacing, BorderRadius } from '../../src/constants/theme';
import { getMissionStatusColor, getMissionStatusLabel, getParameterStatus, getStatusColor, formatTelemetryValue } from '../../src/utils/telemetry';
import { THRESHOLDS } from '../../src/constants/thresholds';
import { Mission, MissionStatus, Telemetry } from '../../src/types';

const editSchema = z.object({
  name: z.string().min(3, 'Nome deve ter ao menos 3 caracteres'),
  description: z.string().min(10, 'Descrição deve ter ao menos 10 caracteres'),
  destination: z.string().min(2, 'Destino obrigatório'),
  status: z.enum(['active', 'standby', 'critical', 'completed', 'aborted']),
});

type EditForm = z.infer<typeof editSchema>;

const STATUSES: MissionStatus[] = ['active', 'standby', 'critical', 'completed', 'aborted'];
const TELEMETRY_KEYS: (keyof Telemetry)[] = [
  'fuel', 'energy', 'oxygen', 'communication',
  'orbitalStability', 'temperature', 'pressure', 'speed', 'altitude',
];

export default function MissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, updateMission } = useMission();
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const mission = state.missions.find((m) => m.id === id);

  const { control, handleSubmit, formState: { errors } } = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: mission?.name ?? '',
      description: mission?.description ?? '',
      destination: mission?.destination ?? '',
      status: mission?.status ?? 'standby',
    },
  });

  if (!mission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Missão não encontrada.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const onSave = async (data: EditForm) => {
    const updated: Mission = {
      ...mission,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await updateMission(updated);
    setEditing(false);
    Alert.alert('✅ Sucesso', 'Missão atualizada com sucesso!');
  };

  const statusColor = getMissionStatusColor(mission.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={[styles.headerCard, { borderColor: statusColor }]}>
        <View style={styles.headerTop}>
          <Text style={styles.missionName}>{mission.name}</Text>
          <View style={[styles.badge, { borderColor: statusColor }]}>
            <Text style={[styles.badgeText, { color: statusColor }]}>
              {getMissionStatusLabel(mission.status)}
            </Text>
          </View>
        </View>
        <Text style={styles.destination}>📍 {mission.destination}</Text>
        <Text style={styles.description}>{mission.description}</Text>
        <Text style={styles.meta}>🗓️ Lançamento: {new Date(mission.launchDate).toLocaleDateString('pt-BR')}</Text>
        <Text style={styles.meta}>🔄 Atualizado: {new Date(mission.updatedAt).toLocaleTimeString('pt-BR')}</Text>
      </View>

      {/* Edit Toggle */}
      <TouchableOpacity
        style={[styles.editButton, editing && styles.editButtonActive]}
        onPress={() => setEditing(!editing)}
      >
        <Text style={[styles.editButtonText, editing && styles.editButtonTextActive]}>
          {editing ? '✕ CANCELAR EDIÇÃO' : '✏️ EDITAR MISSÃO'}
        </Text>
      </TouchableOpacity>

      {/* Edit Form */}
      {editing && (
        <View style={styles.form}>
          <Text style={styles.formTitle}>EDITAR MISSÃO</Text>

          <Text style={styles.label}>NOME DA MISSÃO *</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholderTextColor={Colors.textMuted}
              />
            )}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name.message}</Text>}

          <Text style={styles.label}>DESTINO *</Text>
          <Controller
            control={control}
            name="destination"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.destination && styles.inputError]}
                value={value}
                onChangeText={onChange}
                placeholderTextColor={Colors.textMuted}
              />
            )}
          />
          {errors.destination && <Text style={styles.errorText}>{errors.destination.message}</Text>}

          <Text style={styles.label}>DESCRIÇÃO *</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, styles.inputMultiline, errors.description && styles.inputError]}
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={3}
                placeholderTextColor={Colors.textMuted}
              />
            )}
          />
          {errors.description && <Text style={styles.errorText}>{errors.description.message}</Text>}

          <Text style={styles.label}>STATUS *</Text>
          <Controller
            control={control}
            name="status"
            render={({ field: { onChange, value } }) => (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusRow}>
                {STATUSES.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.statusChip, value === s && { borderColor: getMissionStatusColor(s), backgroundColor: getMissionStatusColor(s) + '22' }]}
                    onPress={() => onChange(s)}
                  >
                    <Text style={[styles.statusChipText, value === s && { color: getMissionStatusColor(s) }]}>
                      {getMissionStatusLabel(s)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleSubmit(onSave)}>
            <Text style={styles.saveButtonText}>💾 SALVAR ALTERAÇÕES</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Telemetry */}
      <Text style={styles.sectionTitle}>TELEMETRIA EM TEMPO REAL</Text>
      <View style={styles.telemetryGrid}>
        {TELEMETRY_KEYS.map((key) => {
          const value = mission.telemetry[key] as number;
          const status = getParameterStatus(key, value);
          const color = getStatusColor(status);
          return (
            <View key={key} style={[styles.telemetryCard, { borderColor: color + '44' }]}>
              <Text style={styles.telemetryLabel}>{THRESHOLDS[key].label.toUpperCase()}</Text>
              <Text style={[styles.telemetryValue, { color }]}>
                {formatTelemetryValue(key, Number(value.toFixed(1)))}
              </Text>
              <View style={styles.telemetryBar}>
                <View style={[styles.telemetryBarFill, {
                  width: `${Math.min(Math.max(THRESHOLDS[key].unit === '%' ? value : ((value - (THRESHOLDS[key].min ?? 0)) / ((THRESHOLDS[key].max ?? 100) - (THRESHOLDS[key].min ?? 0))) * 100, 0), 100)}%` as any,
                  backgroundColor: color,
                }]} />
              </View>
            </View>
          );
        })}
      </View>

      {/* Crew */}
      <Text style={styles.sectionTitle}>TRIPULAÇÃO</Text>
      {mission.crew.map((member) => (
        <View key={member.id} style={styles.crewCard}>
          <View style={styles.crewAvatar}>
            <Text style={styles.crewAvatarText}>{member.name.charAt(0)}</Text>
          </View>
          <View style={styles.crewInfo}>
            <Text style={styles.crewName}>{member.name}</Text>
            <Text style={styles.crewRole}>{member.role}</Text>
            <Text style={styles.crewNationality}>🌍 {member.nationality}</Text>
          </View>
          <View style={[styles.crewStatusBadge, {
            borderColor: member.status === 'active' ? Colors.success :
              member.status === 'medical' ? Colors.danger :
              member.status === 'eva' ? Colors.accent : Colors.primary
          }]}>
            <Text style={[styles.crewStatusText, {
              color: member.status === 'active' ? Colors.success :
                member.status === 'medical' ? Colors.danger :
                member.status === 'eva' ? Colors.accent : Colors.primary
            }]}>
              {member.status.toUpperCase()}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xl },
  centered: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  notFound: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.lg, marginBottom: Spacing.md },
  back: { color: Colors.primary, fontFamily: 'monospace' },
  headerCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  missionName: { fontSize: FontSizes.xl, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold', flex: 1 },
  badge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  badgeText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  destination: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', marginBottom: Spacing.xs },
  description: { fontSize: FontSizes.sm, color: Colors.textMuted, fontFamily: 'monospace', marginBottom: Spacing.sm, lineHeight: 20 },
  meta: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', marginBottom: 2 },
  editButton: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginBottom: Spacing.md },
  editButtonActive: { borderColor: Colors.warning, backgroundColor: Colors.warning + '11' },
  editButtonText: { color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 1 },
  editButtonTextActive: { color: Colors.warning },
  form: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md },
  formTitle: { fontSize: FontSizes.sm, color: Colors.primary, fontFamily: 'monospace', letterSpacing: 3, marginBottom: Spacing.md },
  label: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 2, marginBottom: Spacing.xs },
  input: { backgroundColor: Colors.surfaceLight, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.textPrimary, fontFamily: 'monospace', marginBottom: Spacing.sm },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  inputError: { borderColor: Colors.danger },
  errorText: { color: Colors.danger, fontFamily: 'monospace', fontSize: FontSizes.xs, marginBottom: Spacing.sm, marginTop: -Spacing.xs },
  statusRow: { marginBottom: Spacing.md },
  statusChip: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginRight: Spacing.sm },
  statusChipText: { color: Colors.textMuted, fontFamily: 'monospace', fontSize: FontSizes.xs, letterSpacing: 1 },
  saveButton: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  saveButtonText: { color: Colors.background, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
  sectionTitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace', letterSpacing: 3, marginBottom: Spacing.sm, marginTop: Spacing.md },
  telemetryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  telemetryCard: { width: '47%', backgroundColor: Colors.surface, borderRadius: BorderRadius.md, borderWidth: 1, padding: Spacing.sm },
  telemetryLabel: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 1, marginBottom: 4 },
  telemetryValue: { fontSize: FontSizes.lg, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 4 },
  telemetryBar: { height: 4, backgroundColor: Colors.surfaceLight, borderRadius: 2, overflow: 'hidden' },
  telemetryBarFill: { height: '100%', borderRadius: 2 },
  crewCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.sm, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  crewAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary + '33', borderWidth: 1, borderColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  crewAvatarText: { color: Colors.primary, fontFamily: 'monospace', fontWeight: 'bold', fontSize: FontSizes.lg },
  crewInfo: { flex: 1 },
  crewName: { fontSize: FontSizes.md, color: Colors.textPrimary, fontFamily: 'monospace', fontWeight: 'bold' },
  crewRole: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'monospace' },
  crewNationality: { fontSize: FontSizes.xs, color: Colors.textMuted, fontFamily: 'monospace' },
  crewStatusBadge: { borderWidth: 1, borderRadius: BorderRadius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 2 },
  crewStatusText: { fontSize: FontSizes.xs, fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: 1 },
});