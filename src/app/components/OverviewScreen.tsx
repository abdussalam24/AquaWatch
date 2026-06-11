import { useState, useMemo } from 'react';
import { Download, Bell } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  NALAS, ALERTS, FLATS, gen24h,
  type NalaStatus, STATUS_BG,
} from '../data';

function StatusBadge({ status }: { status: NalaStatus }) {
  const c = STATUS_BG[status];
  return (
    <span style={{
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      borderRadius: 9999, padding: '2px 8px', fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' as const,
    }}>
      {status}
    </span>
  );
}

function LevelBar({ level }: { level: number }) {
  const color = level >= 75 ? '#C0392B' : level >= 50 ? '#B45309' : '#2D7A3A';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 120, height: 6, background: '#E2E0DA', borderRadius: 3, flexShrink: 0, overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(100, level)}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 12, color: '#6B6B64', minWidth: 30 }}>{level}%</span>
    </div>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 40, h = 20;
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(' ');
  return (
    <svg width={w} height={h} style={{ overflow: 'visible', display: 'block' }}>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const LINE_COLORS: Record<NalaStatus, string> = {
  Blocked: '#C0392B',
  Abnormal: '#B45309',
  Normal: '#0D7A6F',
};

const CHART_NALAS = [NALAS[0], NALAS[2], NALAS[5], NALAS[1], NALAS[6]];

function buildChartData(hours: number) {
  const offset = 24 - hours;
  return Array.from({ length: hours }, (_, i) => {
    const idx = offset + i;
    const entry: Record<string, unknown> = {
      hour: `${idx.toString().padStart(2, '0')}:00`,
    };
    CHART_NALAS.forEach(n => {
      entry[`n${n.id}`] = gen24h(n.id, n.level)[idx];
    });
    return entry;
  });
}

const KPI_DATA = [
  {
    value: '12',
    color: '#1A1A18',
    label: 'Active monitoring points',
    trend: '↑ 2 since last week',
    trendColor: '#2D7A3A',
  },
  {
    value: '1',
    color: '#C0392B',
    label: 'Confirmed blockages',
    trend: 'Gulshan Nala #4 · 2h ago',
    trendColor: '#C0392B',
  },
  {
    value: '4,820 L',
    color: '#0D7A6F',
    label: 'Building A — this month',
    trend: '↑ 12% vs last month',
    trendColor: '#B45309',
  },
  {
    value: '99.4%',
    color: '#2D7A3A',
    label: 'Sensor network uptime',
    trend: '14 of 14 sensors online',
    trendColor: '#2D7A3A',
  },
];

export function OverviewScreen({ onViewNala }: { onViewNala: (id: number) => void }) {
  const [tableFilter, setTableFilter] = useState<'All' | NalaStatus>('All');
  const [chartRange, setChartRange] = useState<'6H' | '24H' | '7D' | '30D'>('24H');

  const visibleNalas = useMemo(() => {
    const base = NALAS.slice(0, 8);
    return tableFilter === 'All' ? base : base.filter(n => n.status === tableFilter);
  }, [tableFilter]);

  const chartHours = chartRange === '6H' ? 6 : 24;
  const chartData = useMemo(() => buildChartData(chartHours), [chartHours]);

  const buildingTotal = FLATS.reduce((s, f) => s + f.used, 0);
  const buildingBill = buildingTotal * 3;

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
            Operations Overview
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6 }}>
            Karachi Municipal Water Authority · Live monitoring · 19 March 2026
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginTop: 2 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
            color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Download size={13} /> Export Report
          </button>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: 'none', borderRadius: 8, background: '#1B5FA8',
            color: 'white', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Bell size={13} /> Configure Alerts
          </button>
        </div>
      </div>

      {/* Hero KPI Strip */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        border: '1px solid #E2E0DA',
        borderRadius: 20,
        background: 'white',
        marginBottom: 24,
        overflow: 'hidden',
      }}>
        {KPI_DATA.map((kpi, i) => (
          <div key={i} style={{
            padding: '24px 28px',
            borderRight: i < 3 ? '1px solid #E2E0DA' : 'none',
          }}>
            <div style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 52,
              color: kpi.color,
              fontWeight: 400,
              lineHeight: 1,
              marginBottom: 8,
            }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: 12, color: '#6B6B64', marginBottom: 5 }}>{kpi.label}</div>
            <div style={{ fontSize: 11, color: kpi.trendColor }}>{kpi.trend}</div>
          </div>
        ))}
      </div>

      {/* Two-column grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: 20 }}>

        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Nala Table Card */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #E2E0DA' }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Nala Monitor</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['All', 'Normal', 'Abnormal', 'Blocked'] as const).map(f => (
                  <button key={f} onClick={() => setTableFilter(f)} style={{
                    padding: '3px 10px', borderRadius: 9999, fontSize: 11, cursor: 'pointer',
                    fontFamily: 'inherit', border: '1px solid',
                    borderColor: tableFilter === f ? '#1B5FA8' : '#E2E0DA',
                    background: tableFilter === f ? '#EBF3FB' : 'white',
                    color: tableFilter === f ? '#1B5FA8' : '#6B6B64',
                  }}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid #E2E0DA' }}>
                    {['Nala Name', 'Zone', 'Water Level', 'Status', 'Trend', 'Updated', ''].map((h, i) => (
                      <th key={i} style={{
                        padding: '8px 16px', textAlign: 'left' as const, fontSize: 11, color: '#9E9D96',
                        fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' as const,
                        whiteSpace: 'nowrap' as const,
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleNalas.map(nala => {
                    const trendColor = LINE_COLORS[nala.status];
                    return (
                      <tr key={nala.id} style={{ borderBottom: '0.5px solid #E2E0DA' }}>
                        <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 500, color: '#1A1A18', whiteSpace: 'nowrap' as const }}>
                          {nala.name}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 12, color: '#6B6B64' }}>{nala.zone}</td>
                        <td style={{ padding: '12px 16px' }}><LevelBar level={nala.level} /></td>
                        <td style={{ padding: '12px 16px' }}><StatusBadge status={nala.status} /></td>
                        <td style={{ padding: '12px 16px' }}><Sparkline data={nala.trend} color={trendColor} /></td>
                        <td style={{ padding: '12px 16px', fontSize: 12, color: '#9E9D96', whiteSpace: 'nowrap' as const }}>{nala.lastUpdated}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button onClick={() => onViewNala(nala.id)} style={{
                            background: 'none', border: 'none', color: '#1B5FA8',
                            fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', padding: 0,
                          }}>
                            View →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {visibleNalas.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ padding: '20px 16px', textAlign: 'center' as const, color: '#9E9D96', fontSize: 13 }}>
                        No nalas match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 20px', textAlign: 'right' as const, borderTop: '0.5px solid #F0EEE9' }}>
              <button style={{ background: 'none', border: 'none', color: '#1B5FA8', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                View all 12 monitoring points →
              </button>
            </div>
          </div>

          {/* 24H Chart Card */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Network Water Level — Last 24 Hours</span>
              <div style={{ display: 'flex', gap: 14 }}>
                {(['6H', '24H', '7D', '30D'] as const).map(r => (
                  <button key={r} onClick={() => setChartRange(r)} style={{
                    background: 'none', border: 'none', fontSize: 12, cursor: 'pointer',
                    fontFamily: 'inherit',
                    color: chartRange === r ? '#1B5FA8' : '#9E9D96',
                    borderBottom: chartRange === r ? '2px solid #1B5FA8' : '2px solid transparent',
                    paddingBottom: 2, outline: 'none',
                  }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 110, bottom: 5, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F4F0" />
                  <XAxis
                    dataKey="hour"
                    tick={{ fontSize: 11, fill: '#9E9D96' }}
                    interval={chartRange === '6H' ? 0 : 3}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#9E9D96' }}
                    width={32}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E0DA', boxShadow: 'none' }}
                    labelStyle={{ color: '#6B6B64', marginBottom: 4, fontSize: 11 }}
                  />
                  <ReferenceLine
                    y={50} stroke="#B45309" strokeDasharray="4 4" strokeWidth={1}
                    label={{ value: 'Warning threshold', position: 'insideTopRight', fontSize: 10, fill: '#B45309', offset: 4 }}
                  />
                  <ReferenceLine
                    y={75} stroke="#C0392B" strokeDasharray="4 4" strokeWidth={1}
                    label={{ value: 'Critical threshold', position: 'insideTopRight', fontSize: 10, fill: '#C0392B', offset: 4 }}
                  />
                  {CHART_NALAS.map(n => (
                    <Line
                      key={n.id}
                      type="monotone"
                      dataKey={`n${n.id}`}
                      name={n.name}
                      stroke={LINE_COLORS[n.status]}
                      strokeWidth={1.5}
                      dot={false}
                      activeDot={{ r: 3 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', marginTop: 12 }}>
              {CHART_NALAS.map(n => (
                <div key={n.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: LINE_COLORS[n.status], flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: '#6B6B64' }}>{n.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Live Alerts Card */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #E2E0DA' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Live Alerts</span>
                <span style={{
                  background: '#C0392B', color: 'white',
                  borderRadius: 4, fontSize: 10, fontWeight: 600, padding: '1px 6px',
                }}>3</span>
              </div>
              <button style={{ background: 'none', border: 'none', color: '#1B5FA8', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                Mark all read
              </button>
            </div>
            <div>
              {ALERTS.map((alert, i) => {
                const dotColor = alert.severity === 'critical' ? '#C0392B' : alert.severity === 'warning' ? '#B45309' : '#1B5FA8';
                return (
                  <div key={alert.id} style={{
                    padding: '14px 20px',
                    borderBottom: i < ALERTS.length - 1 ? '1px solid #F5F4F0' : 'none',
                    display: 'flex',
                    gap: 12,
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 3 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
                      {i < ALERTS.length - 1 && (
                        <div style={{ width: 1, flex: 1, background: '#E2E0DA', marginTop: 4 }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', lineHeight: 1.3 }}>
                          {alert.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                          <span style={{ fontSize: 11, color: '#9E9D96', whiteSpace: 'nowrap' as const }}>{alert.time}</span>
                          {alert.unread && (
                            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1B5FA8', flexShrink: 0 }} />
                          )}
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: '#6B6B64', marginTop: 3, lineHeight: 1.5 }}>
                        {alert.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid #F5F4F0' }}>
              <button style={{ background: 'none', border: 'none', color: '#1B5FA8', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                Load 14 more alerts →
              </button>
            </div>
          </div>

          {/* Flat Water Meters Card */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Building A — Per Flat Usage</span>
              <div style={{ display: 'flex', background: '#F0EEE9', borderRadius: 6, padding: 2 }}>
                <button style={{
                  background: 'white', border: 'none', borderRadius: 4, padding: '3px 10px',
                  fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, color: '#1A1A18',
                }}>
                  Equal Split
                </button>
                <button style={{
                  background: 'transparent', border: 'none', borderRadius: 4, padding: '3px 10px',
                  fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', color: '#6B6B64',
                }}>
                  Per Usage
                </button>
              </div>
            </div>
            <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 14 }}>
              Rate: PKR 3 / litre · Quota: 500L / flat
            </div>

            {FLATS.map((flat, i) => {
              const pct = (flat.used / flat.quota) * 100;
              const color = pct >= 85 ? '#C0392B' : pct >= 50 ? '#B45309' : '#2D7A3A';
              return (
                <div key={flat.id} style={{ paddingBottom: 10, marginBottom: i < FLATS.length - 1 ? 10 : 0, borderBottom: i < FLATS.length - 1 ? '0.5px solid #F0EEE9' : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 6 }}>
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>{flat.label}</span>
                      <span style={{ fontSize: 11, color: '#9E9D96', marginLeft: 7 }}>{flat.residents} residents</span>
                    </div>
                    <div style={{ textAlign: 'right' as const }}>
                      <div style={{ fontSize: 12, color: '#6B6B64' }}>{flat.used} L / {flat.quota} L</div>
                      <div style={{ fontSize: 12, color, fontWeight: 500 }}>PKR {(flat.used * 3).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: 5, background: '#E2E0DA', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.3s' }} />
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #E2E0DA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>Building Total</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
                {buildingTotal.toLocaleString()} L · PKR {buildingBill.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
