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
  const [flatToggles, setFlatToggles] = useState(() => {
    try {
      const stored = localStorage.getItem('aquawatch_flat_toggles');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Billing rules — persisted in localStorage
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [ratePerLitre, setRatePerLitre] = useState(() => {
    try {
      const s = localStorage.getItem('aquawatch_billing_rules');
      return s ? JSON.parse(s).ratePerLitre ?? 3 : 3;
    } catch { return 3; }
  });
  const [quotaPerFlat, setQuotaPerFlat] = useState(() => {
    try {
      const s = localStorage.getItem('aquawatch_billing_rules');
      return s ? JSON.parse(s).quotaPerFlat ?? 500 : 500;
    } catch { return 500; }
  });
  // Draft values while modal is open
  const [draftRate, setDraftRate] = useState(3);
  const [draftQuota, setDraftQuota] = useState(500);
  // Toast — { msg: string, color: string } | null
  const [toast, setToast] = useState(null);
  const showToast = (msg, color = '#1A1A18') => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2000);
  };

  // Reset schedule
  const [resetSchedule, setResetSchedule] = useState(() => {
    try { return localStorage.getItem('aquawatch_reset_schedule') || 'monthly'; } catch { return 'monthly'; }
  });
  const [draftSchedule, setDraftSchedule] = useState('monthly');

  const openRulesModal = () => {
    setDraftRate(ratePerLitre);
    setDraftQuota(quotaPerFlat);
    setDraftSchedule(resetSchedule);
    setShowRulesModal(true);
  };

  const closeRulesModal = () => setShowRulesModal(false);

  const saveRules = () => {
    const newRate = Number(draftRate) || 3;
    const newQuota = Number(draftQuota) || 500;
    setRatePerLitre(newRate);
    setQuotaPerFlat(newQuota);
    setResetSchedule(draftSchedule);
    try {
      localStorage.setItem('aquawatch_billing_rules', JSON.stringify({ ratePerLitre: newRate, quotaPerFlat: newQuota }));
      localStorage.setItem('aquawatch_reset_schedule', draftSchedule);
    } catch { }
    setShowRulesModal(false);
    showToast('Rules updated');
  };

  // performReset — calls API, zeroes local state, shows red toast
  const performReset = async (resetBy = 'manual') => {
    try {
      await fetch('http://localhost:3000/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetBy }),
      });
    } catch (e) {
      console.error('Reset API error:', e);
    }
    setFlatsData(prev =>
      prev.map(f => ({ ...f, used: 0, dailyAvg: 0, last5Days: [5, 5, 5, 5, 5], billStatus: 'Paid' }))
    );
    try { localStorage.setItem('aquawatch_last_reset', new Date().toDateString()); } catch { }
    showToast('Data reset successfully', '#C0392B');
  };

  const handleResetNow = () => {
    if (window.confirm('Reset all flat usage data to 0? This cannot be undone.')) {
      performReset('manual');
    }
  };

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
        // Default any new flat ID to active (true) if not already in storage
        setFlatToggles(prev => {
          const updated = { ...prev };
          let changed = false;
          apiFlats.forEach(f => {
            if (!(f.id in updated)) {
              updated[f.id] = true;
              changed = true;
            }
          });
          if (changed) {
            try { localStorage.setItem('aquawatch_flat_toggles', JSON.stringify(updated)); } catch { }
          }
          return changed ? updated : prev;
        });
      } catch (err) {
        console.error('Failed to fetch flat data:', err);
      }
    };

    fetchFlats(); // initial load
    const interval = setInterval(fetchFlats, 5000);
    return () => clearInterval(interval);
  }, []);

  // Auto-reset based on schedule
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toDateString();
    let lastReset = '';
    try { lastReset = localStorage.getItem('aquawatch_last_reset') || ''; } catch { }
    if (lastReset === todayStr) return; // already reset today
    const schedule = localStorage.getItem('aquawatch_reset_schedule') || 'monthly';
    const isFirstOfMonth = today.getDate() === 1;
    const isMonday = today.getDay() === 1;
    if ((schedule === 'monthly' && isFirstOfMonth) || (schedule === 'weekly' && isMonday)) {
      performReset('auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const activeFlats = flatsData.filter(f => flatToggles[f.id] !== false);
  const buildingTotal = activeFlats.reduce((sum, f) => sum + f.used, 0);
  const buildingBill = Math.round(buildingTotal * ratePerLitre);

  const totalConsumed = Math.round(buildingTotal);
  const highestFlat = activeFlats.length > 0
    ? activeFlats.reduce((max, f) => f.used > max.used ? f : max)
    : (flatsData[0] ?? { label: '—', used: 0 });
  const withinQuota = activeFlats.filter(f => f.used <= f.quota).length;

  const handleToggle = (id) => {
    setFlatToggles(prev => {
      const updated = { ...prev, [id]: !prev[id] };
      try { localStorage.setItem('aquawatch_flat_toggles', JSON.stringify(updated)); } catch { }
      return updated;
    });
  };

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
            Building A · 6 flats · PKR {ratePerLitre} / litre · Billing cycle: 1–31 March 2026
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
          <button
            onClick={openRulesModal}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
              border: 'none', borderRadius: 8, background: '#1B5FA8',
              color: 'white', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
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
            Rate: PKR {ratePerLitre} / litre · Monthly Quota: {quotaPerFlat}L per flat
          </div>

          {flatsData.map((flat, i) => {
            const isActive = flatToggles[flat.id] !== false;
            const effectiveQuota = flat.quota ?? quotaPerFlat;
            const pct = (flat.used / effectiveQuota) * 100;
            const color = getFlatColor(flat.used, effectiveQuota);
            const bill = Math.round(flat.used * ratePerLitre);

            return (
              <div key={flat.id} style={{
                paddingBottom: 12,
                marginBottom: i < flatsData.length - 1 ? 12 : 0,
                borderBottom: i < flatsData.length - 1 ? '0.5px solid #F0EEE9' : 'none',
                opacity: isActive ? 1 : 0.45,
                transition: 'opacity 0.25s ease',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
                        {flat.label} — Unit {flat.unit}
                      </span>
                      {!isActive && (
                        <span style={{
                          background: '#9E9D96',
                          color: 'white',
                          borderRadius: 9999,
                          padding: '1px 8px',
                          fontSize: 10,
                          fontWeight: 500,
                          letterSpacing: '0.03em',
                        }}>Vacant</span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: '#9E9D96' }}>
                      {flat.residents} residents · {flat.owner}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    {isActive ? (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#6B6B64', marginBottom: 2 }}>
                          {Math.round(flat.used)} L / {flat.quota ?? quotaPerFlat} L
                        </div>
                        <div style={{ fontSize: 12, color, fontWeight: 500 }}>
                          PKR {bill.toLocaleString()}
                        </div>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#9E9D96', fontStyle: 'italic' }}>
                          Unit vacant — not billing
                        </div>
                      </div>
                    )}
                    {/* Toggle switch */}
                    <button
                      onClick={() => handleToggle(flat.id)}
                      title={isActive ? 'Mark as inactive' : 'Mark as active'}
                      style={{
                        position: 'relative',
                        width: 30,
                        height: 16,
                        borderRadius: 9999,
                        border: 'none',
                        background: isActive ? '#1B5FA8' : '#E2E0DA',
                        cursor: 'pointer',
                        padding: 0,
                        flexShrink: 0,
                        transition: 'background 0.2s ease',
                        marginTop: 2,
                      }}
                    >
                      <span style={{
                        position: 'absolute',
                        top: 2,
                        left: isActive ? 14 : 2,
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: 'white',
                        transition: 'left 0.2s ease',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                      }} />
                    </button>
                  </div>
                </div>

                {isActive && (
                  <>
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
                  </>
                )}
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
                    const bill = Math.round(flat.used * ratePerLitre);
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
                          PKR {ratePerLitre}/L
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

      {/* Toast notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          background: toast.color,
          color: 'white',
          borderRadius: 10,
          padding: '10px 18px',
          fontSize: 13,
          fontFamily: "'Inter', sans-serif",
          zIndex: 2000,
          boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span style={{ fontSize: 15 }}>✓</span> {toast.msg}
        </div>
      )}

      {/* Billing Rules Modal */}
      {showRulesModal && (
        <div
          onClick={closeRulesModal}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.40)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: 16,
              padding: 28,
              width: 420,
              boxShadow: '0 8px 40px rgba(0,0,0,0.14)',
              fontFamily: "'Inter', sans-serif",
              position: 'relative',
            }}
          >
            {/* Close button */}
            <button
              onClick={closeRulesModal}
              style={{
                position: 'absolute', top: 16, right: 16,
                background: 'none', border: 'none',
                fontSize: 18, cursor: 'pointer',
                color: '#9E9D96', lineHeight: 1,
                padding: '2px 6px',
                borderRadius: 6,
              }}
              title="Close"
            >✕</button>

            {/* Title */}
            <div style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 20,
              color: '#1A1A18',
              fontWeight: 400,
              marginBottom: 24,
            }}>Billing Rules</div>

            {/* Rate field */}
            <label style={{ display: 'block', marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#6B6B64', marginBottom: 6 }}>
                Rate per Litre (PKR)
              </div>
              <input
                type="number"
                min="0"
                step="0.5"
                value={draftRate}
                onChange={e => setDraftRate(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  border: '1px solid #E2E0DA',
                  borderRadius: 8,
                  fontSize: 14,
                  color: '#1A1A18',
                  fontFamily: 'inherit',
                  outline: 'none',
                }}
              />
            </label>

            {/* Quota field */}
            <label style={{ display: 'block', marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#6B6B64', marginBottom: 6 }}>
                Monthly Quota per Flat (Litres)
              </div>
              <input
                type="number"
                min="0"
                step="10"
                value={draftQuota}
                onChange={e => setDraftQuota(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  border: '1px solid #E2E0DA',
                  borderRadius: 8,
                  fontSize: 14,
                  color: '#1A1A18',
                  fontFamily: 'inherit',
                  outline: 'none',
                }}
              />
            </label>

            {/* Note */}
            <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 24 }}>
              Changes apply immediately to all active flats
            </div>

            {/* ── Reset Billing Data ── */}
            <div style={{ borderTop: '1px solid #E2E0DA', paddingTop: 20, marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>Reset Billing Data</div>

              {[
                { value: 'monthly', label: 'Reset on 1st of every month' },
                { value: 'weekly', label: 'Reset every Monday' },
                { value: 'manual', label: 'Reset manually only' },
              ].map(opt => (
                <label
                  key={opt.value}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, cursor: 'pointer', fontSize: 13, color: '#1A1A18' }}
                >
                  <input
                    type="radio"
                    name="resetSchedule"
                    value={opt.value}
                    checked={draftSchedule === opt.value}
                    onChange={() => setDraftSchedule(opt.value)}
                    style={{ accentColor: '#1B5FA8', width: 14, height: 14 }}
                  />
                  {opt.label}
                </label>
              ))}

              <button
                onClick={handleResetNow}
                style={{
                  marginTop: 6,
                  padding: '7px 16px',
                  border: '1px solid #C0392B',
                  borderRadius: 8,
                  background: 'white',
                  color: '#C0392B',
                  fontSize: 13,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Reset Now
              </button>
            </div>


            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                onClick={closeRulesModal}
                style={{
                  padding: '8px 18px',
                  border: '1px solid #E2E0DA',
                  borderRadius: 8,
                  background: 'white',
                  color: '#1A1A18',
                  fontSize: 13,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >Cancel</button>
              <button
                onClick={saveRules}
                style={{
                  padding: '8px 18px',
                  border: 'none',
                  borderRadius: 8,
                  background: '#1B5FA8',
                  color: 'white',
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >Save Rules</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
