import { Telemetry, AlertLevel } from '../types';
import { THRESHOLDS } from '../constants/thresholds';

export const getParameterStatus = (
  key: keyof Telemetry,
  value: number
): 'nominal' | 'warning' | 'critical' => {
  const threshold = THRESHOLDS[key];
  if (!threshold) return 'nominal';

  // Para altitude e speed, warning/critical são limites superiores
  if (key === 'temperature' || key === 'pressure' || key === 'speed') {
    if (value >= threshold.critical) return 'critical';
    if (value >= threshold.warning) return 'warning';
    return 'nominal';
  }

  // Para os demais, warning/critical são limites inferiores
  if (value <= threshold.critical) return 'critical';
  if (value <= threshold.warning) return 'warning';
  return 'nominal';
};

export const getStatusColor = (
  status: 'nominal' | 'warning' | 'critical' | string
): string => {
  switch (status) {
    case 'nominal': return '#00ff88';
    case 'warning': return '#f59e0b';
    case 'critical': return '#ff4444';
    default: return '#94a3b8';
  }
};

export const getAlertLevelColor = (level: AlertLevel): string => {
  switch (level) {
    case 'info': return '#00d4ff';
    case 'warning': return '#f59e0b';
    case 'critical': return '#ff4444';
  }
};

export const formatTelemetryValue = (
  key: keyof Telemetry,
  value: number
): string => {
  const threshold = THRESHOLDS[key];
  return `${value}${threshold?.unit ?? ''}`;
};

export const getMissionStatusColor = (status: string): string => {
  switch (status) {
    case 'active': return '#00ff88';
    case 'standby': return '#00d4ff';
    case 'critical': return '#ff4444';
    case 'completed': return '#7c3aed';
    case 'aborted': return '#94a3b8';
    default: return '#94a3b8';
  }
};

export const getMissionStatusLabel = (status: string): string => {
  switch (status) {
    case 'active': return 'ATIVA';
    case 'standby': return 'ESPERA';
    case 'critical': return 'CRÍTICA';
    case 'completed': return 'CONCLUÍDA';
    case 'aborted': return 'ABORTADA';
    default: return status.toUpperCase();
  }
};