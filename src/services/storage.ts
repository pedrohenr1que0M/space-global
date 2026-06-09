import AsyncStorage from '@react-native-async-storage/async-storage';
import { Mission, Alert, AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../constants/thresholds';

const KEYS = {
  MISSIONS: '@space_global:missions',
  ALERTS: '@space_global:alerts',
  SETTINGS: '@space_global:settings',
};

// Missions
export const saveMissions = async (missions: Mission[]): Promise<void> => {
  await AsyncStorage.setItem(KEYS.MISSIONS, JSON.stringify(missions));
};

export const loadMissions = async (): Promise<Mission[] | null> => {
  const data = await AsyncStorage.getItem(KEYS.MISSIONS);
  return data ? JSON.parse(data) : null;
};

// Alerts
export const saveAlerts = async (alerts: Alert[]): Promise<void> => {
  await AsyncStorage.setItem(KEYS.ALERTS, JSON.stringify(alerts));
};

export const loadAlerts = async (): Promise<Alert[] | null> => {
  const data = await AsyncStorage.getItem(KEYS.ALERTS);
  return data ? JSON.parse(data) : null;
};

// Settings
export const saveSettings = async (settings: AppSettings): Promise<void> => {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
};

export const loadSettings = async (): Promise<AppSettings> => {
  const data = await AsyncStorage.getItem(KEYS.SETTINGS);
  return data ? JSON.parse(data) : DEFAULT_SETTINGS;
};

export const clearAll = async (): Promise<void> => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};