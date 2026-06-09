// Status types
export type MissionStatus = 'active' | 'standby' | 'critical' | 'completed' | 'aborted';
export type AlertLevel = 'info' | 'warning' | 'critical';
export type SystemStatus = 'nominal' | 'warning' | 'critical' | 'offline';

// Mission
export interface Mission {
  id: string;
  name: string;
  status: MissionStatus;
  description: string;
  launchDate: string;
  destination: string;
  crew: CrewMember[];
  telemetry: Telemetry;
  createdAt: string;
  updatedAt: string;
}

// Crew
export interface CrewMember {
  id: string;
  name: string;
  role: string;
  nationality: string;
  status: 'active' | 'resting' | 'eva' | 'medical';
}

// Telemetry
export interface Telemetry {
  fuel: number;          // 0-100%
  energy: number;        // 0-100%
  oxygen: number;        // 0-100%
  temperature: number;   // celsius
  pressure: number;      // kPa
  communication: number; // 0-100% signal
  orbitalStability: number; // 0-100%
  speed: number;         // km/s
  altitude: number;      // km
}

// Alert
export interface Alert {
  id: string;
  missionId: string;
  missionName: string;
  level: AlertLevel;
  parameter: string;
  message: string;
  value: number;
  threshold: number;
  timestamp: string;
  acknowledged: boolean;
}

// App Settings
export interface AppSettings {
  refreshInterval: number; // seconds
  alertsEnabled: boolean;
  soundEnabled: boolean;
  theme: 'dark';
}