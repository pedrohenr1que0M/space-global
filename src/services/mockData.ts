import { Mission, Alert } from '../types';

export const MOCK_MISSIONS: Mission[] = [
  {
    id: '1',
    name: 'ARTEMIS VII',
    status: 'active',
    description: 'Missão de exploração lunar com pouso na região do Polo Sul.',
    launchDate: '2026-03-15',
    destination: 'Lua',
    createdAt: '2026-03-15T08:00:00Z',
    updatedAt: new Date().toISOString(),
    crew: [
      { id: 'c1', name: 'Cmdr. Sarah Chen', role: 'Comandante', nationality: 'EUA', status: 'active' },
      { id: 'c2', name: 'Dr. Marcus Lima', role: 'Cientista Chefe', nationality: 'Brasil', status: 'active' },
      { id: 'c3', name: 'Eng. Yuki Tanaka', role: 'Engenheira de Sistemas', nationality: 'Japão', status: 'resting' },
    ],
    telemetry: {
      fuel: 62,
      energy: 78,
      oxygen: 85,
      temperature: 22,
      pressure: 101,
      communication: 94,
      orbitalStability: 97,
      speed: 1.6,
      altitude: 384400,
    },
  },
  {
    id: '2',
    name: 'MARS PIONEER I',
    status: 'critical',
    description: 'Primeira missão tripulada a Marte. Em fase de aproximação orbital.',
    launchDate: '2025-11-20',
    destination: 'Marte',
    createdAt: '2025-11-20T06:30:00Z',
    updatedAt: new Date().toISOString(),
    crew: [
      { id: 'c4', name: 'Cmdr. Alex Petrov', role: 'Comandante', nationality: 'Rússia', status: 'active' },
      { id: 'c5', name: 'Dr. Amara Okafor', role: 'Médica', nationality: 'Nigéria', status: 'medical' },
      { id: 'c6', name: 'Eng. Li Wei', role: 'Piloto', nationality: 'China', status: 'active' },
      { id: 'c7', name: 'Dr. Elena Russo', role: 'Geóloga', nationality: 'Itália', status: 'active' },
    ],
    telemetry: {
      fuel: 18,
      energy: 12,
      oxygen: 71,
      temperature: 45,
      pressure: 98,
      communication: 22,
      orbitalStability: 88,
      speed: 24.1,
      altitude: 3200,
    },
  },
  {
    id: '3',
    name: 'DEEP SPACE II',
    status: 'standby',
    description: 'Missão de reconhecimento do cinturão de asteroides.',
    launchDate: '2026-06-01',
    destination: 'Cinturão de Asteroides',
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: new Date().toISOString(),
    crew: [
      { id: 'c8', name: 'Cmdr. James Obi', role: 'Comandante', nationality: 'Reino Unido', status: 'resting' },
      { id: 'c9', name: 'Eng. Priya Patel', role: 'Engenheira', nationality: 'Índia', status: 'resting' },
    ],
    telemetry: {
      fuel: 91,
      energy: 95,
      oxygen: 99,
      temperature: 18,
      pressure: 102,
      communication: 87,
      orbitalStability: 99,
      speed: 0,
      altitude: 408,
    },
  },
];

export const generateAlerts = (missions: Mission[]): Alert[] => {
  const alerts: Alert[] = [];

  missions.forEach((mission) => {
    const t = mission.telemetry;

    if (t.fuel <= 20) {
      alerts.push({
        id: `alert-fuel-${mission.id}`,
        missionId: mission.id,
        missionName: mission.name,
        level: t.fuel <= 15 ? 'critical' : 'warning',
        parameter: 'fuel',
        message: `Nível de combustível ${t.fuel <= 15 ? 'CRÍTICO' : 'baixo'} detectado`,
        value: t.fuel,
        threshold: t.fuel <= 15 ? 15 : 30,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    if (t.energy <= 25) {
      alerts.push({
        id: `alert-energy-${mission.id}`,
        missionId: mission.id,
        missionName: mission.name,
        level: t.energy <= 10 ? 'critical' : 'warning',
        parameter: 'energy',
        message: `Energia ${t.energy <= 10 ? 'CRÍTICA' : 'baixa'} — verifique painéis solares`,
        value: t.energy,
        threshold: t.energy <= 10 ? 10 : 25,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }

    if (t.communication <= 30) {
      alerts.push({
        id: `alert-comm-${mission.id}`,
        missionId: mission.id,
        missionName: mission.name,
        level: t.communication <= 15 ? 'critical' : 'warning',
        parameter: 'communication',
        message: `Sinal de comunicação ${t.communication <= 15 ? 'CRÍTICO' : 'fraco'}`,
        value: t.communication,
        threshold: t.communication <= 15 ? 15 : 30,
        timestamp: new Date().toISOString(),
        acknowledged: false,
      });
    }
  });

  return alerts;
};