export type NalaStatus = 'Normal' | 'Abnormal' | 'Blocked';
export type NavScreen = 'overview' | 'nala-monitor' | 'water-meters' | 'alerts' | 'map-view' | 'reports' | 'settings';

export interface Nala {
  id: number;
  name: string;
  zone: string;
  level: number;
  status: NalaStatus;
  trend: number[];
  lastUpdated: string;
  mapX: number;
  mapY: number;
}

export interface Alert {
  id: number;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

export interface Flat {
  id: number;
  label: string;
  residents: number;
  used: number;
  quota: number;
}

function sr(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

export function gen24h(nalaId: number, currentLevel: number): number[] {
  const result: number[] = [];
  let level = Math.max(10, Math.min(90, currentLevel + (sr(nalaId * 7) - 0.5) * 18));
  for (let i = 0; i < 24; i++) {
    if (i === 23) {
      result.push(currentLevel);
    } else {
      const noise = (sr(nalaId * 100 + i + 1) - 0.5) * 9;
      level = Math.max(5, Math.min(95, level + noise));
      result.push(Math.round(level));
    }
  }
  return result;
}

export const NALAS: Nala[] = [
  { id: 1,  name: 'Gulshan Nala #4',    zone: 'Gulshan',      level: 82, status: 'Blocked',  trend: [62, 68, 72, 75, 78, 82], lastUpdated: '2s ago',  mapX: 370, mapY: 320 },
  { id: 2,  name: 'Korangi Nala #2',    zone: 'Korangi',      level: 45, status: 'Normal',   trend: [50, 48, 46, 44, 45, 45], lastUpdated: '8s ago',  mapX: 610, mapY: 370 },
  { id: 3,  name: 'Lyari Main',         zone: 'Lyari',        level: 58, status: 'Abnormal', trend: [40, 48, 52, 55, 57, 58], lastUpdated: '12s ago', mapX: 88,  mapY: 350 },
  { id: 4,  name: 'Clifton #1',         zone: 'Clifton',      level: 22, status: 'Normal',   trend: [25, 24, 23, 22, 22, 22], lastUpdated: '5s ago',  mapX: 248, mapY: 472 },
  { id: 5,  name: 'Malir River',        zone: 'Malir',        level: 35, status: 'Normal',   trend: [38, 37, 36, 35, 35, 35], lastUpdated: '15s ago', mapX: 650, mapY: 120 },
  { id: 6,  name: 'North Nazimabad #3', zone: 'N. Nazimabad', level: 61, status: 'Abnormal', trend: [45, 50, 55, 58, 60, 61], lastUpdated: '20s ago', mapX: 320, mapY: 108 },
  { id: 7,  name: 'Orangi Channel',     zone: 'Orangi',       level: 18, status: 'Normal',   trend: [20, 19, 19, 18, 18, 18], lastUpdated: '3s ago',  mapX: 140, mapY: 175 },
  { id: 8,  name: 'Kemari Drain #2',    zone: 'Kemari',       level: 40, status: 'Normal',   trend: [42, 41, 41, 40, 40, 40], lastUpdated: '9s ago',  mapX: 58,  mapY: 502 },
  { id: 9,  name: 'Gulshan Nala #1',    zone: 'Gulshan',      level: 30, status: 'Normal',   trend: [32, 31, 31, 30, 30, 30], lastUpdated: '11s ago', mapX: 445, mapY: 255 },
  { id: 10, name: 'Malir River #2',     zone: 'Malir',        level: 28, status: 'Normal',   trend: [30, 29, 28, 28, 28, 28], lastUpdated: '18s ago', mapX: 706, mapY: 158 },
  { id: 11, name: 'Korangi Drain',      zone: 'Korangi',      level: 52, status: 'Abnormal', trend: [45, 47, 49, 50, 51, 52], lastUpdated: '25s ago', mapX: 644, mapY: 432 },
  { id: 12, name: 'Orangi Nala #2',     zone: 'Orangi',       level: 15, status: 'Normal',   trend: [17, 16, 15, 15, 15, 15], lastUpdated: '30s ago', mapX: 60,  mapY: 218 },
];

export const ALERTS: Alert[] = [
  { id: 1, severity: 'critical', title: 'Blockage Detected — Gulshan Nala #4',  desc: 'Water level exceeded 75% critical threshold. Immediate inspection required.', time: '2h ago',  unread: true  },
  { id: 2, severity: 'warning',  title: 'Abnormal Rise — Lyari Main',           desc: 'Level increased 18% in the last 2 hours. Monitoring closely.',                time: '4h ago',  unread: true  },
  { id: 3, severity: 'warning',  title: 'Sensor Lag — North Nazimabad #3',      desc: 'Last reading was 6 minutes ago. May be a connectivity issue.',                time: '6h ago',  unread: true  },
  { id: 4, severity: 'info',     title: 'Routine Check Completed',              desc: 'All 14 sensors passed scheduled diagnostic. Next check: 18:00.',             time: '8h ago',  unread: false },
  { id: 5, severity: 'warning',  title: 'Rising Level — Korangi Nala #2',       desc: 'Approaching 50% warning threshold. Level at 45%.',                           time: '10h ago', unread: false },
  { id: 6, severity: 'info',     title: 'Maintenance Scheduled — Malir River',  desc: 'Field team dispatched for hardware check on 22 March 2026.',                 time: '1d ago',  unread: false },
];

export const FLATS: Flat[] = [
  { id: 1, label: 'Flat 1', residents: 4, used: 187, quota: 500 },
  { id: 2, label: 'Flat 2', residents: 2, used: 142, quota: 500 },
  { id: 3, label: 'Flat 3', residents: 5, used: 312, quota: 500 },
  { id: 4, label: 'Flat 4', residents: 3, used: 98,  quota: 500 },
  { id: 5, label: 'Flat 5', residents: 4, used: 380, quota: 500 },
  { id: 6, label: 'Flat 6', residents: 2, used: 121, quota: 500 },
];

export const STATUS_COLORS: Record<NalaStatus, string> = {
  Blocked:  '#C0392B',
  Abnormal: '#B45309',
  Normal:   '#2D7A3A',
};

export const STATUS_BG: Record<NalaStatus, { bg: string; color: string; border: string }> = {
  Normal:   { bg: '#F0FDF4', color: '#2D7A3A', border: '#BBF7D0' },
  Abnormal: { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' },
  Blocked:  { bg: '#FEF2F2', color: '#C0392B', border: '#FECACA' },
};
