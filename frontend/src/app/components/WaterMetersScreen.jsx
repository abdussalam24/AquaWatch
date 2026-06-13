import { useState, useEffect } from 'react';
import { Download, Settings } from 'lucide-react';
import { Bar } from 'recharts';
import { BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const OWNER_NAMES = ['M. Tariq', 'S. Ahmed', 'F. Khan', 'A. Ali', 'R. Hussain', 'N. Shah'];
const UNIT_NUMBERS = ['101', '102', '201', '202', '301', '302'];

function generateDailyAvg(used) {
  return Math.round((used / 30) * 10) / 10;
}

function generateLast5Days(used) {
  const avg = used / 30;
  return Array.from({ length: 5 }, () => Math.max(5, Math.round(avg + (Math.random() - 0.5) * avg * 0.4)));
}

function generateBillStatus(used, quota) {
  const pct = (used / quota) * 100;
  if (pct > 85) return Math.random() > 0.5 ? 'Overdue' : 'Pending';
  if (pct > 50) return Math.random() > 0.7 ? 'Paid' : 'Pending';
  return 'Paid';
}

function DailySparklet({ data }) {
  const max = Math.max(...data);
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
      {data.map((v, i) => (
        <div
          key={i}
          style={{
            width: 4,
            height: (v / max) * 16,
            background: '#1B5FA8',
            borderRadius: 1,
          }}
        />
      ))}
    </div>
  );
}

export function WaterMetersScreen() {
  const [splitMode, setSplitMode] = useState('equal');
  const [flatsData, setFlatsData] = useState([]);

  // Fetch real flat data from backend, poll every 5 seconds
  useEffect(() => {
    const fetchFlats = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/flats');
        const apiFlats = await res.json();
        setFlatsData(
          apiFlats.map((f, i) => ({
            ...f,
            unit: UNIT_NUMBERS[i] ?? '???',
            owner: OWNER_NAMES[i] ?? 'Unknown',
            dailyAvg: generateDailyAvg(f.used),
            last5Days: generateLast5Days(f.used),
            billStatus: generateBillStatus(f.used, f.quota),
          }))
        );
      } catch (err) {
        console.error('Failed to fetch flat data:', err);
      }
    };

    fetchFlats(); // initial load
    const interval = setInterval(fetchFlats, 5000);
    return () => clearInterval(interval);
  }, []);

  // Show loading state until first successful fetch
  if (flatsData.length === 0) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
        fontSize: 14,
        color: '#9E9D96',
      }}>
        Loading flat data...
      </div>
    );
  }

  const buildingTotal = flatsData.reduce((sum, f) => sum + f.used, 0);
  const buildingBill = Math.round(buildingTotal * 3);

  const totalConsumed = Math.round(buildingTotal);
  const highestFlat = flatsData.reduce((max, f) => f.used > max.used ? f : max);
  const withinQuota = flatsData.filter(f => f.used <= f.quota).length;

  // Chart data - last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const dayData = {
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    };
    flatsData.forEach(f => {
      const avg = f.used / 30;
      dayData[`flat${f.id}`] = Math.max(5, Math.round(avg + (Math.random() - 0.5) * avg * 0.5));
    });
    return dayData;
  });

  const getFlatColor = (used, quota) => {
    const pct = (used / quota) * 100;
    return pct >= 85 ? '#C0392B' : pct >= 50 ? '#B45309' : '#2D7A3A';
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
            Water Meters
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6 }}>
            Building A · 6 flats · PKR 3 / litre · Billing cycle: 1–31 March 2026
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginTop: 2 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
            color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Download size={13} /> Download Bill
          </button>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: 'none', borderRadius: 8, background: '#1B5FA8',
            color: 'white', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Settings size={13} /> Adjust Rates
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
        <div style={{ padding: '24px 28px', borderRight: '1px solid #E2E0DA' }}>
          <div style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 52,
            color: '#0D7A6F',
            fontWeight: 400,
            lineHeight: 1,
            marginBottom: 8,
          }}>
            {totalConsumed.toLocaleString()} L
          </div>
          <div style={{ fontSize: 12, color: '#6B6B64' }}>Total Consumed this month</div>
        </div>

        <div style={{ padding: '24px 28px', borderRight: '1px solid #E2E0DA' }}>
          <div style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 52,
            color: '#1A1A18',
            fontWeight: 400,
            lineHeight: 1,
            marginBottom: 8,
          }}>
            PKR {buildingBill.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: '#6B6B64' }}>Total Billed</div>
        </div>

        <div style={{ padding: '24px 28px', borderRight: '1px solid #E2E0DA' }}>
          <div style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 52,
            color: '#B45309',
            fontWeight: 400,
            lineHeight: 1,
            marginBottom: 8,
          }}>
            {highestFlat.label}
          </div>
          <div style={{ fontSize: 12, color: '#6B6B64' }}>Highest Usage · {Math.round(highestFlat.used)} L</div>
        </div>

        <div style={{ padding: '24px 28px' }}>
          <div style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 52,
            color: '#2D7A3A',
            fontWeight: 400,
            lineHeight: 1,
            marginBottom: 8,
          }}>
            {withinQuota} of 6
          </div>
          <div style={{ fontSize: 12, color: '#6B6B64' }}>Flats within quota</div>
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: 20 }}>

        {/* LEFT - Per Flat Breakdown */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Per Flat Breakdown</span>
            <div style={{ display: 'flex', background: '#F0EEE9', borderRadius: 6, padding: 2 }}>
              <button
                onClick={() => setSplitMode('equal')}
                style={{
                  background: splitMode === 'equal' ? 'white' : 'transparent',
                  border: 'none',
                  borderRadius: 4,
                  padding: '3px 10px',
                  fontSize: 11,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontWeight: 500,
                  color: splitMode === 'equal' ? '#1A1A18' : '#6B6B64',
                }}
              >
                Equal Split
              </button>
              <button
                onClick={() => setSplitMode('usage')}
                style={{
                  background: splitMode === 'usage' ? 'white' : 'transparent',
                  border: 'none',
                  borderRadius: 4,
                  padding: '3px 10px',
                  fontSize: 11,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontWeight: 500,
                  color: splitMode === 'usage' ? '#1A1A18' : '#6B6B64',
                }}
              >
                Per Usage
              </button>
            </div>
          </div>
          <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 16 }}>
            Rate: PKR 3 / litre · Monthly Quota: 500L per flat
          </div>

          {flatsData.map((flat, i) => {
            const pct = (flat.used / flat.quota) * 100;
            const color = getFlatColor(flat.used, flat.quota);
            const bill = Math.round(flat.used * 3);

            return (
              <div key={flat.id} style={{
                paddingBottom: 12,
                marginBottom: i < flatsData.length - 1 ? 12 : 0,
                borderBottom: i < flatsData.length - 1 ? '0.5px solid #F0EEE9' : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
                        {flat.label} — Unit {flat.unit}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#9E9D96' }}>
                      {flat.residents} residents · {flat.owner}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: '#6B6B64', marginBottom: 2 }}>
                      {Math.round(flat.used)} L / {flat.quota} L
                    </div>
                    <div style={{ fontSize: 12, color, fontWeight: 500 }}>
                      PKR {bill.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div style={{ width: '100%', height: 5, background: '#E2E0DA', borderRadius: 3, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{
                    width: `${Math.min(100, pct)}%`,
                    height: '100%',
                    background: color,
                    borderRadius: 3,
                    transition: 'width 0.6s ease',
                  }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 11, color: '#9E9D96' }}>
                      Avg: {flat.dailyAvg} L/day
                    </span>
                    {(flat.flow_rate ?? 0) > 0 ? (
                      <span style={{ fontSize: 11, color: '#1B5FA8', fontWeight: 500 }}>
                        Live: {flat.flow_rate} L/min
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: '#9E9D96' }}>
                        Tap closed
                      </span>
                    )}
                  </div>
                  <DailySparklet data={flat.last5Days} />
                </div>
              </div>
            );
          })}

          <div style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #E2E0DA',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>Building Total</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
              {Math.round(buildingTotal).toLocaleString()} L · PKR {buildingBill.toLocaleString()}
            </span>
          </div>
        </div>

        {/* RIGHT - Stacked Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Daily Usage Chart */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Daily Usage Chart — Last 7 Days
            </div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F5F4F0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9E9D96' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9E9D96' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E0DA', boxShadow: 'none' }}
                    labelStyle={{ color: '#6B6B64', marginBottom: 4, fontSize: 11 }}
                  />
                  {flatsData.map(f => (
                    <Bar
                      key={f.id}
                      dataKey={`flat${f.id}`}
                      fill={getFlatColor(f.used, f.quota)}
                      radius={[4, 4, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Billing Summary */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E0DA' }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Billing Summary</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid #E2E0DA', background: '#FAFAF9' }}>
                    {['Flat', 'Usage', 'Rate', 'Amount', 'Status'].map(h => (
                      <th key={h} style={{
                        padding: '8px 16px',
                        textAlign: 'left',
                        fontSize: 11,
                        color: '#9E9D96',
                        fontWeight: 500,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {flatsData.map(flat => {
                    const bill = Math.round(flat.used * 3);
                    const statusColor = flat.billStatus === 'Paid' ? '#2D7A3A' : flat.billStatus === 'Overdue' ? '#C0392B' : '#B45309';
                    const statusBg = flat.billStatus === 'Paid' ? '#F0FDF4' : flat.billStatus === 'Overdue' ? '#FEF2F2' : '#FFFBEB';
                    const rowBg = flat.billStatus === 'Overdue' ? '#FEF2F2' : 'transparent';

                    return (
                      <tr key={flat.id} style={{ borderBottom: '0.5px solid #E2E0DA', background: rowBg }}>
                        <td style={{ padding: '10px 16px', fontSize: 12, fontWeight: 500, color: '#1A1A18' }}>
                          {flat.label}
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, color: '#6B6B64' }}>
                          {Math.round(flat.used)} L
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, color: '#6B6B64' }}>
                          PKR 3/L
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, fontWeight: 500, color: '#1A1A18' }}>
                          PKR {bill.toLocaleString()}
                        </td>
                        <td style={{ padding: '10px 16px' }}>
                          <span style={{
                            background: statusBg,
                            color: statusColor,
                            borderRadius: 9999,
                            padding: '2px 8px',
                            fontSize: 11,
                            fontWeight: 500,
                          }}>
                            {flat.billStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid #E2E0DA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
                Total: PKR {buildingBill.toLocaleString()}
              </span>
              <button style={{
                background: 'none',
                border: 'none',
                color: '#1B5FA8',
                fontSize: 12,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}>
                Generate Invoice →
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
