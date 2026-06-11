import { LayoutDashboard, Activity, Gauge, Bell, Map, BarChart2, Settings } from 'lucide-react';
import type { NavScreen } from '../data';

const NAV_ITEMS: { id: NavScreen; label: string; Icon: React.ElementType; badge?: number }[] = [
  { id: 'overview',      label: 'Overview',     Icon: LayoutDashboard },
  { id: 'nala-monitor',  label: 'Nala Monitor', Icon: Activity        },
  { id: 'water-meters',  label: 'Water Meters', Icon: Gauge           },
  { id: 'alerts',        label: 'Alerts',       Icon: Bell, badge: 3  },
  { id: 'map-view',      label: 'Map View',     Icon: Map             },
  { id: 'reports',       label: 'Reports',      Icon: BarChart2       },
  { id: 'settings',      label: 'Settings',     Icon: Settings        },
];

interface Props {
  activeNav: NavScreen;
  onNavigate: (s: NavScreen) => void;
}

export function Sidebar({ activeNav, onNavigate }: Props) {
  return (
    <div style={{
      width: 220,
      flexShrink: 0,
      height: '100vh',
      background: '#F0EEE9',
      borderRight: '1px solid #E2E0DA',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{ padding: '20px 16px 0' }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1B5FA8', letterSpacing: '-0.01em' }}>
          AquaWatch
        </div>
        <div style={{ height: 1, background: '#E2E0DA', margin: '12px 0' }} />
        <div style={{ fontSize: 11, color: '#9E9D96', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
          Karachi Water Infrastructure
        </div>
      </div>

      <nav style={{ flex: 1, marginTop: 8 }}>
        {NAV_ITEMS.map(({ id, label, Icon, badge }) => {
          const active = activeNav === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                height: 44,
                paddingLeft: active ? 13 : 16,
                paddingRight: 14,
                background: active ? '#E8F0FA' : 'transparent',
                border: 'none',
                borderLeft: `3px solid ${active ? '#1B5FA8' : 'transparent'}`,
                cursor: 'pointer',
                color: active ? '#1B5FA8' : '#6B6B64',
                fontSize: 13,
                fontFamily: 'inherit',
                outline: 'none',
                textAlign: 'left' as const,
                transition: 'background 0.12s',
              }}
            >
              <Icon size={18} />
              <span style={{ flex: 1, fontWeight: active ? 500 : 400 }}>{label}</span>
              {badge !== undefined && (
                <span style={{
                  background: '#C0392B',
                  color: 'white',
                  borderRadius: 9999,
                  fontSize: 10,
                  fontWeight: 600,
                  padding: '1px 6px',
                  minWidth: 18,
                  textAlign: 'center' as const,
                }}>
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: '0 16px 20px' }}>
        <div style={{ height: 1, background: '#E2E0DA', marginBottom: 12 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2D7A3A', flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: '#6B6B64' }}>All systems operational</span>
        </div>
        <div style={{ fontSize: 11, color: '#9E9D96' }}>Last sync: 8s ago</div>
      </div>
    </div>
  );
}
