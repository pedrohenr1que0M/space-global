import { useEffect } from 'react';
import { useMission } from '../context/MissionContext';

export const useTelemetrySimulator = () => {
  const { state, dispatch } = useMission();

  useEffect(() => {
    if (state.loading) return;
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_TELEMETRY' });
    }, state.settings.refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [state.loading, state.settings.refreshInterval]);
};