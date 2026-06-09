import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Mission, Alert, AppSettings } from '../types';
import { MOCK_MISSIONS, generateAlerts } from '../services/mockData';
import { saveMissions, loadMissions, saveAlerts, loadAlerts, saveSettings, loadSettings } from '../services/storage';

// State
interface MissionState {
  missions: Mission[];
  alerts: Alert[];
  settings: AppSettings;
  loading: boolean;
  selectedMissionId: string | null;
}

// Actions
type MissionAction =
  | { type: 'SET_MISSIONS'; payload: Mission[] }
  | { type: 'SET_ALERTS'; payload: Alert[] }
  | { type: 'SET_SETTINGS'; payload: AppSettings }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SELECTED_MISSION'; payload: string | null }
  | { type: 'UPDATE_MISSION'; payload: Mission }
  | { type: 'ADD_MISSION'; payload: Mission }
  | { type: 'ACKNOWLEDGE_ALERT'; payload: string }
  | { type: 'UPDATE_TELEMETRY' };

const initialState: MissionState = {
  missions: [],
  alerts: [],
  settings: {
    refreshInterval: 5,
    alertsEnabled: true,
    soundEnabled: false,
    theme: 'dark',
  },
  loading: true,
  selectedMissionId: null,
};

function missionReducer(state: MissionState, action: MissionAction): MissionState {
  switch (action.type) {
    case 'SET_MISSIONS':
      return { ...state, missions: action.payload };
    case 'SET_ALERTS':
      return { ...state, alerts: action.payload };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_SELECTED_MISSION':
      return { ...state, selectedMissionId: action.payload };
    case 'UPDATE_MISSION':
      return {
        ...state,
        missions: state.missions.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };
    case 'ADD_MISSION':
      return { ...state, missions: [...state.missions, action.payload] };
    case 'ACKNOWLEDGE_ALERT':
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.payload ? { ...a, acknowledged: true } : a
        ),
      };
    case 'UPDATE_TELEMETRY':
      return {
        ...state,
        missions: state.missions.map((mission) => {
          if (mission.status !== 'active' && mission.status !== 'critical') return mission;
          const fluctuate = (val: number, range: number, min: number, max: number) =>
            Math.min(max, Math.max(min, val + (Math.random() - 0.5) * range));
          return {
            ...mission,
            telemetry: {
              ...mission.telemetry,
              fuel: fluctuate(mission.telemetry.fuel, 0.5, 0, 100),
              energy: fluctuate(mission.telemetry.energy, 1, 0, 100),
              communication: fluctuate(mission.telemetry.communication, 3, 0, 100),
              temperature: fluctuate(mission.telemetry.temperature, 1, -50, 150),
              orbitalStability: fluctuate(mission.telemetry.orbitalStability, 0.5, 0, 100),
            },
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    default:
      return state;
  }
}

// Context
interface MissionContextType {
  state: MissionState;
  dispatch: React.Dispatch<MissionAction>;
  updateMission: (mission: Mission) => Promise<void>;
  addMission: (mission: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
  refreshAlerts: () => void;
}

const MissionContext = createContext<MissionContextType | undefined>(undefined);

export const MissionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(missionReducer, initialState);

  // Load initial data
  useEffect(() => {
    const init = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const [savedMissions, savedAlerts, savedSettings] = await Promise.all([
        loadMissions(),
        loadAlerts(),
        loadSettings(),
      ]);

      const missions = savedMissions ?? MOCK_MISSIONS;
      const alerts = savedAlerts ?? generateAlerts(missions);

      dispatch({ type: 'SET_MISSIONS', payload: missions });
      dispatch({ type: 'SET_ALERTS', payload: alerts });
      dispatch({ type: 'SET_SETTINGS', payload: savedSettings });
      dispatch({ type: 'SET_LOADING', payload: false });

      await saveMissions(missions);
      await saveAlerts(alerts);
    };
    init();
  }, []);

  // Auto-update telemetry
  useEffect(() => {
    if (state.loading) return;
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_TELEMETRY' });
    }, state.settings.refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [state.loading, state.settings.refreshInterval]);

  // Sync alerts when missions change
  useEffect(() => {
    if (state.loading || state.missions.length === 0) return;
    const newAlerts = generateAlerts(state.missions);
    const acknowledged = state.alerts
      .filter((a) => a.acknowledged)
      .map((a) => a.id);
    const merged = newAlerts.map((a) => ({
      ...a,
      acknowledged: acknowledged.includes(a.id),
    }));
    dispatch({ type: 'SET_ALERTS', payload: merged });
  }, [state.missions]);

  const updateMission = useCallback(async (mission: Mission) => {
    dispatch({ type: 'UPDATE_MISSION', payload: mission });
    const updated = state.missions.map((m) => (m.id === mission.id ? mission : m));
    await saveMissions(updated);
  }, [state.missions]);

  const addMission = useCallback(async (data: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'>) => {
    const mission: Mission = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_MISSION', payload: mission });
    await saveMissions([...state.missions, mission]);
  }, [state.missions]);

  const acknowledgeAlert = useCallback(async (alertId: string) => {
    dispatch({ type: 'ACKNOWLEDGE_ALERT', payload: alertId });
    const updated = state.alerts.map((a) =>
      a.id === alertId ? { ...a, acknowledged: true } : a
    );
    await saveAlerts(updated);
  }, [state.alerts]);

  const updateSettings = useCallback(async (settings: AppSettings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
    await saveSettings(settings);
  }, []);

  const refreshAlerts = useCallback(() => {
    const newAlerts = generateAlerts(state.missions);
    dispatch({ type: 'SET_ALERTS', payload: newAlerts });
  }, [state.missions]);

  return (
    <MissionContext.Provider value={{
      state, dispatch, updateMission, addMission,
      acknowledgeAlert, updateSettings, refreshAlerts,
    }}>
      {children}
    </MissionContext.Provider>
  );
};

export const useMission = (): MissionContextType => {
  const context = useContext(MissionContext);
  if (!context) throw new Error('useMission must be used within MissionProvider');
  return context;
};