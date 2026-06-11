import { useState, useEffect, useMemo } from 'react';
import { Search, Bell, Plus, Download } from 'lucide-react';
import { NALAS, STATUS_BG, STATUS_COLORS, type Nala, type NalaStatus } from '../data';

interface NalaWithExtras extends Nala {
  controllerId: string;
  peak24h: number;
  flowRate: 'high' | 'normal' | 'low';
  trendData: number[];
}

const ZONES = ['Gulshan', 'Korangi', 'Lyari', 'Clifton', 'Malir', 'N. Nazimabad', 'Orangi', 'Kemari'];

function generateControllerId(nalaId: number): string {
  return `CTRL-${String(nalaId).padStart(3, '0')}`;
}

function generatePeak24h(currentLevel: number): number {
  return Math.min(100, Math.round(currentLevel + 8 + Math.random() * 12));
}

function generateFlowRate(status: NalaStatus): 'high' | 'normal' | 'low' {
  if (status === 'Blocked') return 'low';
  if (status === 'Abnormal') return Math.random() > 0.5 ? 'high' : 'normal';
  return 'normal';
}

function generateTrendData(currentLevel: number): number[] {
  const data: number[] = [];
  let val = currentLevel - 5 + Math.random() * 10;
  for (let i = 0; i < 10; i++) {
    data.push(Math.max(0, Math.min(100, val)));
    val += (Math.random() - 0.5) * 5;
  }
  data[9] = currentLevel;
  return data;
}

function StatusBadge({ status }: { status: NalaStatus }) {
  const c = STATUS_BG[status];
  return (
    <span style={{
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      borderRadius: 9999,
      padding: '2px 8px',
      fontSize: 11,
      fontWeight: 500,
      whiteSpace: 'nowrap' as const,
    }}>
      {status}
    </span>
  );
}

function ProgressBar({ level, animate }: { level: number; animate: boolean }) {
  const color = level >= 75 ? '#C0392B' : level >= 50 ? '#B45309' : '#2D7A3A';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{
        width: 200,
        height: 6,
        background: '#E2E0DA',
        borderRadius: 3,
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        <div style={{
          width: `${Math.min(100, level)}%`,
          height: '100%',
          background: color,
          borderRadius: 3,
          transition: animate ? 'width 0.6s ease' : 'none',
        }} />
      </div>
      <span style={{ fontSize: 12, color: '#6B6B64', minWidth: 36 }}>{level}%</span>
    </div>
  );
}

function TrendSparkline({ data }: { data: number[] }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 60;
  const h = 24;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(' ');

  return (
    <svg width={w} height={h} style={{ overflow: 'visible', display: 'block' }}>
      <polyline
        points={pts}
        fill="none"
        stroke="#1B5FA8"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FlowRateIndicator({ rate }: { rate: 'high' | 'normal' | 'low' }) {
  const config = {
    high: { icon: '↑', label: 'High', color: '#C0392B' },
    normal: { icon: '→', label: 'Normal', color: '#2D7A3A' },
    low: { icon: '↓', label: 'Low', color: '#B45309' },
  };
  const c = config[rate];
  return (
    <span style={{ fontSize: 12, color: c.color, whiteSpace: 'nowrap' as const }}>
      {c.icon} {c.label}
    </span>
  );
}

export function NalaMonitorScreen({ onViewNala }: { onViewNala: (id: number) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | NalaStatus>('All');
  const [nalasData, setNalasData] = useState<NalaWithExtras[]>(() =>
    NALAS.map(n => ({
      ...n,
      controllerId: generateControllerId(n.id),
      peak24h: generatePeak24h(n.level),
      flowRate: generateFlowRate(n.status),
      trendData: generateTrendData(n.level),
    }))
  );
  const [lastUpdate, setLastUpdate] = useState(0);
  const [bellStates, setBellStates] = useState<Record<number, boolean>>({});

  // Live data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setNalasData(prev => prev.map(nala => {
        // Update 2-3 random nalas
        if (Math.random() > 0.75) {
          const delta = (Math.random() - 0.5) * 4;
          let newLevel = nala.level;

          if (nala.status === 'Blocked') {
            newLevel = Math.max(78, Math.min(92, nala.level + delta));
          } else if (nala.status === 'Normal') {
            newLevel = Math.max(20, Math.min(55, nala.level + delta));
          } else {
            newLevel = Math.max(50, Math.min(74, nala.level + delta));
          }

          newLevel = Math.round(newLevel);

          // Update trend data
          const newTrendData = [...nala.trendData.slice(1), newLevel];

          return {
            ...nala,
            level: newLevel,
            peak24h: Math.max(nala.peak24h, newLevel),
            trendData: newTrendData,
            flowRate: generateFlowRate(nala.status),
          };
        }
        return nala;
      }));
      setLastUpdate(Date.now());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredNalas = useMemo(() => {
    let result = nalasData;

    if (filterStatus !== 'All') {
      result = result.filter(n => n.status === filterStatus);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(n =>
        n.name.toLowerCase().includes(q) || n.zone.toLowerCase().includes(q)
      );
    }

    return result;
  }, [nalasData, filterStatus, searchQuery]);

  const statusCounts = useMemo(() => {
    const counts = { All: nalasData.length, Normal: 0, Abnormal: 0, Blocked: 0 };
    nalasData.forEach(n => {
      counts[n.status]++;
    });
    return counts;
  }, [nalasData]);

  const zoneData = useMemo(() => {
    return ZONES.map(zone => {
      const nalas = nalasData.filter(n => n.zone === zone);
      const normal = nalas.filter(n => n.status === 'Normal').length;
      const abnormal = nalas.filter(n => n.status === 'Abnormal').length;
      const blocked = nalas.filter(n => n.status === 'Blocked').length;
      const total = nalas.length;
      const worstStatus: NalaStatus = blocked > 0 ? 'Blocked' : abnormal > 0 ? 'Abnormal' : 'Normal';

      return { zone, normal, abnormal, blocked, total, worstStatus };
    }).filter(z => z.total > 0);
  }, [nalasData]);

  const toggleBell = (id: number) => {
    setBellStates(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ padding: '32px 28px', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 26,
            color: '#1A1A18',
            fontWeight: 400,
            margin: 0,
            lineHeight: 1.2,
          }}>
            Nala Monitor
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            12 active monitoring points · Karachi Municipal Water Authority ·
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#2D7A3A',
                animation: 'pulse 2s ease-in-out infinite',
              }} />
              Live
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginTop: 2 }}>
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            border: '1px solid #E2E0DA',
            borderRadius: 8,
            background: 'white',
            color: '#1A1A18',
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            <Download size={13} /> Export CSV
          </button>
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            border: 'none',
            borderRadius: 8,
            background: '#1B5FA8',
            color: 'white',
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            <Plus size={13} /> Add Monitoring Point
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        padding: '12px 16px',
        background: 'white',
        borderRadius: 12,
        border: '1px solid #E2E0DA',
      }}>
        <div style={{ position: 'relative', width: 180 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9E9D96' }} />
          <input
            type="text"
            placeholder="Search nala or zone…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 10px 6px 32px',
              border: '1px solid #E2E0DA',
              borderRadius: 6,
              fontSize: 12,
              fontFamily: 'inherit',
              outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['All', 'Normal', 'Abnormal', 'Blocked'] as const).map(status => {
            const isActive = filterStatus === status;
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                style={{
                  padding: '4px 12px',
                  borderRadius: 9999,
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  border: 'none',
                  background: isActive ? '#E8F0FA' : 'transparent',
                  color: isActive ? '#1B5FA8' : '#6B6B64',
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {status} ({statusCounts[status]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Nala Table */}
      <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden', marginBottom: 20 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #E2E0DA', background: '#FAFAF9' }}>
                {['Nala Name', 'Zone', 'Controller ID', 'Current Level', '24h Peak', 'Status', 'Flow Rate', 'Trend', 'Last Updated', 'Actions'].map((h) => (
                  <th key={h} style={{
                    padding: '10px 16px',
                    textAlign: 'left' as const,
                    fontSize: 11,
                    color: '#9E9D96',
                    fontWeight: 500,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase' as const,
                    whiteSpace: 'nowrap' as const,
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredNalas.map((nala) => {
                const rowBg = nala.status === 'Blocked' ? '#FEF2F2' : 'transparent';
                return (
                  <tr key={nala.id} style={{ borderBottom: '0.5px solid #E2E0DA', background: rowBg }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 500, color: '#1A1A18', whiteSpace: 'nowrap' as const }}>
                      {nala.name}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B64', whiteSpace: 'nowrap' as const }}>
                      {nala.zone}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B64', fontFamily: "'Courier New', monospace" }}>
                      {nala.controllerId}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <ProgressBar level={nala.level} animate={true} />
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: nala.peak24h > 75 ? '#C0392B' : '#6B6B64' }}>
                      {nala.peak24h}%
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <StatusBadge status={nala.status} />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <FlowRateIndicator rate={nala.flowRate} />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <TrendSparkline data={nala.trendData} />
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#9E9D96', whiteSpace: 'nowrap' as const }}>
                      {nala.lastUpdated}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button
                          onClick={() => onViewNala(nala.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#1B5FA8',
                            fontSize: 12,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            padding: 0,
                          }}
                        >
                          View →
                        </button>
                        <button
                          onClick={() => toggleBell(nala.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 4,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Bell
                            size={14}
                            style={{
                              color: bellStates[nala.id] ? '#1B5FA8' : '#9E9D96',
                              fill: bellStates[nala.id] ? '#1B5FA8' : 'none',
                            }}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Zone Summary Heatmap */}
      <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Zone-Level Status Summary</span>
          <span style={{ fontSize: 11, color: '#9E9D96' }}>Updated 4s ago</span>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
        }}>
          {zoneData.map(({ zone, normal, abnormal, blocked, total, worstStatus }) => {
            const normalPct = (normal / total) * 100;
            const abnormalPct = (abnormal / total) * 100;
            const blockedPct = (blocked / total) * 100;

            return (
              <div
                key={zone}
                style={{
                  padding: '14px 16px',
                  border: '1px solid #E2E0DA',
                  borderRadius: 12,
                  background: '#FAFAF9',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 4 }}>
                  {zone}
                </div>
                <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 10 }}>
                  {total} nala{total > 1 ? 's' : ''}
                </div>

                {/* Stack bar */}
                <div style={{
                  width: '100%',
                  height: 6,
                  background: '#E2E0DA',
                  borderRadius: 3,
                  overflow: 'hidden',
                  display: 'flex',
                  marginBottom: 8,
                }}>
                  {normal > 0 && (
                    <div style={{ width: `${normalPct}%`, background: STATUS_COLORS.Normal, height: '100%' }} />
                  )}
                  {abnormal > 0 && (
                    <div style={{ width: `${abnormalPct}%`, background: STATUS_COLORS.Abnormal, height: '100%' }} />
                  )}
                  {blocked > 0 && (
                    <div style={{ width: `${blockedPct}%`, background: STATUS_COLORS.Blocked, height: '100%' }} />
                  )}
                </div>

                <StatusBadge status={worstStatus} />
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
