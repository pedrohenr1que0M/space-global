import { Telemetry } from '../types';

export interface Threshold {
  warning: number;
  critical: number;
  min?: number;
  max?: number;
  unit: string;
  label: string;
}

export const THRESHOLDS: Record<keyof Telemetry, Threshold> = {
  fuel: {
    warning: 30,
    critical: 15,
    min: 0,
    max: 100,
    unit: '%',
    label: 'Combustível',
  },
  energy: {
    warning: 25,
    critical: 10,
    min: 0,
    max: 100,
    unit: '%',
    label: 'Energia',
  },
  oxygen: {
    warning: 20,
    critical: 10,
    min: 0,
    max: 100,
    unit: '%',
    label: 'Oxigênio',
  },
  temperature: {
    warning: 80,
    critical: 95,
    min: -50,
    max: 150,
    unit: '°C',
    label: 'Temperatura',
  },
  pressure: {
    warning: 90,
    critical: 100,
    min: 0,
    max: 120,
    unit: 'kPa',
    label: 'Pressão',
  },
  communication: {
    warning: 30,
    critical: 15,
    min: 0,
    max: 100,
    unit: '%',
    label: 'Comunicação',
  },
  orbitalStability: {
    warning: 25,
    critical: 10,
    min: 0,
    max: 100,
    unit: '%',
    label: 'Estabilidade Orbital',
  },
  speed: {
    warning: 35,
    critical: 40,
    min: 0,
    max: 50,
    unit: 'km/s',
    label: 'Velocidade',
  },
  altitude: {
    warning: 200,
    critical: 150,
    min: 0,
    max: 1000,
    unit: 'km',
    label: 'Altitude',
  },
};

export const DEFAULT_SETTINGS = {
  refreshInterval: 5,
  alertsEnabled: true,
  soundEnabled: false,
  theme: 'dark' as const,
};