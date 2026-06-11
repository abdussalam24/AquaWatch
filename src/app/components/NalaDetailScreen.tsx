import { useMemo } from 'react';
import { ArrowLeft, Send, Download, Flag } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ReferenceLine, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { NALAS, gen24h, type NalaStatus, STATUS_BG } from '../data';

function StatusBadge({ status }: { status: NalaStatus }) {
  const c = STATUS_BG[status];
  return (
    <span style={{
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      borderRadius: 9999, padding: '2px 8px', fontSize: 11, fontWeight: 500,
    }}>
      {status}
    </span>
  );
}

export function NalaDetailScreen({ nalaId, onBack }: { nalaId: number; onBack: () => void }) {
  const nala = NALAS.find(n => n.id === nalaId)!;

  const areaData = useMemo(() =>
    Array.from({ length: 24 }, (_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      level: gen24h(nala.id, nala.level)[i],
    })),
    [nala.id, nala.level]
  );

  const avgLevel = Math.round(areaData.reduce((s, d) => s + d.level, 0) / 24);
  const peakData = areaData.reduce((mx, d) => d.level > mx.level ? d : mx, areaData[0]);

  const recentReadings = useMemo(() => {
    const data = gen24h(nala.id, nala.level);
    return Array.from({ length: 20 }, (_, i) => {
      const hourIdx = 23 - Math.floor(i / 2);
      const level = hourIdx >= 0 ? data[hourIdx] : data[0];
      const half = i % 2 === 0 ? '00' : '30';
      const st: NalaStatus = level >= 75 ? 'Blocked' : level >= 50 ? 'Abnormal' : 'Normal';
      const prevLevel = i > 0 && hourIdx + 1 < 24 ? data[hourIdx + 1] : level;
      const prevSt: NalaStatus = prevLevel >= 75 ? 'Blocked' : prevLevel >= 50 ? 'Abnormal' : 'Normal';
      return {
        time: `${hourIdx.toString().padStart(2, '0')}:${half}`,
        level,
        status: st,
        changed: st !== prevSt,
      };
    });
  }, [nala.id, nala.level]);

  const bigColor = (v: number) => v >= 75 ? '#C0392B' : v >= 50 ? '#B45309' : '#2D7A3A';
  const statusBig = nala.status === 'Blocked' ? '#C0392B' : nala.status === 'Abnormal' ? '#B45309' : '#2D7A3A';

  const sensorRows = [
    { label: 'Sensor Model',      value: 'HC-SR04 Ultrasonic'     },
    { label: 'Controller ID',     value: `ESP32-C#0${nala.id}`    },
    { label: 'WiFi Signal',       value: '-68 dBm (Good)'         },
    { label: 'Battery Level',     value: '87% (External)'         },
    { label: 'Last Ping',         value: nala.lastUpdated         },
    { label: 'Installation Date', value: '14 Jan 2025'            },
  ];

  return (
    <div style={{ padding: '24px 28px 90px', fontFamily: "'Inter', sans-serif", minHeight: '100vh' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#6B6B64', marginBottom: 20 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#1B5FA8', cursor: 'pointer', fontSize: 12, fontFamily: 'inherit', padding: 0 }}>
          Overview
        </button>
        <span>/</span>
        <span>Nala Monitor</span>
        <span>/</span>
        <span style={{ color: '#1A1A18' }}>{nala.name}</span>
      </div>

      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 26,
            color: '#1A1A18',
            fontWeight: 400,
            margin: 0,
            lineHeight: 1.2,
          }}>
            {nala.name}
          </h1>
          <div style={{ fontSize: 12, color: '#6B6B64', marginTop: 6 }}>
            {nala.zone} · Karachi · ESP32 Controller #0{nala.id} · HC-SR04 Sensor
          </div>
        </div>
        <span style={{
          background: statusBig,
          color: 'white',
          borderRadius: 9999,
          padding: '6px 18px',
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase' as const,
          flexShrink: 0,
          marginTop: 4,
        }}>
          {nala.status}
        </span>
      </div>

      {/* Metric Row */}
      <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', display: 'flex', marginBottom: 20, overflow: 'hidden' }}>
        {[
          { label: 'Current Level',    value: `${nala.level}%`,  color: bigColor(nala.level), sub: undefined },
          { label: 'Average (24h)',    value: `${avgLevel}%`,    color: '#0D7A6F',            sub: undefined },
          { label: 'Peak in 24h',      value: `${peakData.level}%`, color: '#C0392B',        sub: `at ${peakData.hour}` },
        ].map((m, i) => (
          <div key={i} style={{
            flex: 1,
            padding: '22px 28px',
            borderRight: i < 2 ? '1px solid #E2E0DA' : 'none',
          }}>
            <div style={{ fontSize: 11, color: '#9E9D96', letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 10 }}>
              {m.label}
            </div>
            <div style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 44,
              color: m.color,
              fontWeight: 400,
              lineHeight: 1,
            }}>
              {m.value}
            </div>
            {m.sub && <div style={{ fontSize: 11, color: '#9E9D96', marginTop: 6 }}>{m.sub}</div>}
          </div>
        ))}
      </div>

      {/* Area Chart */}
      <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 16 }}>
          Water Level — Last 24 Hours
        </div>
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData} margin={{ top: 8, right: 50, bottom: 5, left: -10 }}>
              <defs>
                <linearGradient id={`lvlGrad${nala.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#C0392B" stopOpacity={0.55} />
                  <stop offset="22%"  stopColor="#C0392B" stopOpacity={0.3}  />
                  <stop offset="38%"  stopColor="#B45309" stopOpacity={0.25} />
                  <stop offset="52%"  stopColor="#B45309" stopOpacity={0.12} />
                  <stop offset="68%"  stopColor="#2D7A3A" stopOpacity={0.14} />
                  <stop offset="100%" stopColor="#2D7A3A" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F4F0" />
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 11, fill: '#9E9D96' }}
                interval={3}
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
                labelStyle={{ color: '#6B6B64', fontSize: 11 }}
                formatter={(v: number) => [`${v}%`, 'Level']}
              />
              <ReferenceLine
                y={50} stroke="#B45309" strokeDasharray="4 4" strokeWidth={1}
                label={{ value: 'Warning 50%', position: 'insideTopRight', fontSize: 10, fill: '#B45309' }}
              />
              <ReferenceLine
                y={75} stroke="#C0392B" strokeDasharray="4 4" strokeWidth={1}
                label={{ value: 'Critical 75%', position: 'insideTopRight', fontSize: 10, fill: '#C0392B' }}
              />
              <Area
                type="monotone"
                dataKey="level"
                stroke="#1B5FA8"
                strokeWidth={1.5}
                fill={`url(#lvlGrad${nala.id})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sensor Info + Recent Readings */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Sensor Info */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E0DA', fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>
            Sensor Information
          </div>
          {sensorRows.map((row, i) => (
            <div key={i} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 20px',
              borderBottom: i < sensorRows.length - 1 ? '0.5px solid #F0EEE9' : 'none',
            }}>
              <span style={{ fontSize: 12, color: '#6B6B64' }}>{row.label}</span>
              <span style={{ fontSize: 13, color: '#1A1A18', fontWeight: 500 }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Recent Readings */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #E2E0DA', fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>
            Recent Readings
          </div>
          <div style={{ maxHeight: 286, overflowY: 'auto' }}>
            {recentReadings.map((r, i) => {
              return (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '8px 20px',
                  borderBottom: '0.5px solid #F5F4F0',
                  background: r.changed ? '#FEF3C7' : 'transparent',
                }}>
                  <span style={{ fontSize: 12, color: '#6B6B64', minWidth: 40, flexShrink: 0 }}>{r.time}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', flex: 1, textAlign: 'center' as const }}>{r.level}%</span>
                  <StatusBadge status={r.status} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div style={{
        position: 'sticky',
        bottom: 0,
        background: 'white',
        borderTop: '1px solid #E2E0DA',
        padding: '14px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginLeft: -28,
        marginRight: -28,
        zIndex: 10,
      }}>
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', color: '#1B5FA8',
          fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
        }}>
          <ArrowLeft size={14} /> Back to Nala Monitor
        </button>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #C0392B', borderRadius: 8, background: 'white',
            color: '#C0392B', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Send size={13} /> Send Alert
          </button>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
            color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Download size={13} /> Export Nala Data
          </button>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: 'none', borderRadius: 8, background: '#1B5FA8',
            color: 'white', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Flag size={13} /> Flag for Inspection
          </button>
        </div>
      </div>
    </div>
  );
}
