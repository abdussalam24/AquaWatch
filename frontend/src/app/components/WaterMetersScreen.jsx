import { useState, useEffect, useMemo } from 'react';
import { Download, Settings } from 'lucide-react';
import { Bar } from 'recharts';
import { BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { jsPDF } from 'jspdf';
import { db } from '../../config/firebase';
import { ref, onValue, set } from 'firebase/database';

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
  const [dailyData, setDailyData] = useState({});

  // flatToggles — hydrated from Firebase settings/flats/
  const [flatToggles, setFlatToggles] = useState({});

  // Billing rules — hydrated from Firebase settings/billing/
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [ratePerLitre, setRatePerLitre] = useState(3);
  const [quotaPerFlat, setQuotaPerFlat] = useState(500);

  // Draft values while modal is open
  const [draftRate, setDraftRate] = useState(3);
  const [draftQuota, setDraftQuota] = useState(500);

  // Toast — { msg: string, color: string } | null
  const [toast, setToast] = useState(null);
  const showToast = (msg, color = '#1A1A18') => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 2000);
  };

  // Reset schedule — hydrated from Firebase settings/reset/schedule
  const [resetSchedule, setResetSchedule] = useState('monthly');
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
    // Write billing rules to Firebase — onValue listener will sync state
    set(ref(db, 'settings/billing'), { rate_per_litre: newRate, quota_per_flat: newQuota })
      .catch(e => console.error('Firebase billing write error:', e));
    // Write reset schedule to Firebase
    set(ref(db, 'settings/reset/schedule'), draftSchedule)
      .catch(e => console.error('Firebase schedule write error:', e));
    setShowRulesModal(false);
    showToast('Rules updated');
  };

  // performReset — calls API, zeroes local state, shows red toast
  const performReset = async (resetBy = 'manual') => {
    // Clear UI immediately
    setFlatsData(prev => prev.map(f => ({ ...f, used: 0, dailyAvg: 0, last5Days: [5, 5, 5, 5, 5], billStatus: 'Paid' })));
    setDailyData({});

    // Call backend reset
    try {
      await fetch('http://localhost:3000/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetBy }),
      });
    } catch (e) {
      console.error('Reset API error:', e);
    }

    // Wait 2 seconds for Firebase to fully clear, THEN force a fresh fetch
    await new Promise(resolve => setTimeout(resolve, 2000));
    try {
      const dailyRes = await fetch('http://localhost:3000/api/daily');
      if (dailyRes.ok) setDailyData(await dailyRes.json());
    } catch (_) { }

    set(ref(db, 'settings/reset/last_reset'), new Date().toDateString())
      .catch(e => console.error('Firebase last_reset write error:', e));
    showToast('Data reset successfully', '#C0392B');
  };

  const handleResetNow = () => {
    if (window.confirm('Reset all flat usage data to 0? This cannot be undone.')) {
      performReset('manual');
    }
  };

  // ── Firebase listener: flat toggles (settings/flats/) ─────────────────────
  useEffect(() => {
    const flatTogglesRef = ref(db, 'settings/flats');
    const unsub = onValue(flatTogglesRef, (snapshot) => {
      const val = snapshot.val();
      if (val && typeof val === 'object') {
        setFlatToggles(val);
      }
    }, (err) => console.error('Firebase flatToggles listen error:', err));
    return () => unsub();
  }, []);

  // ── Firebase listener: billing rules (settings/billing/) ───────────────────
  useEffect(() => {
    const billingRef = ref(db, 'settings/billing');
    const unsub = onValue(billingRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        if (val.rate_per_litre != null) setRatePerLitre(val.rate_per_litre);
        if (val.quota_per_flat != null) setQuotaPerFlat(val.quota_per_flat);
      }
    }, (err) => console.error('Firebase billing listen error:', err));
    return () => unsub();
  }, []);

  // ── Firebase listener: reset settings (settings/reset/) ────────────────────
  useEffect(() => {
    const resetRef = ref(db, 'settings/reset');
    const unsub = onValue(resetRef, (snapshot) => {
      const val = snapshot.val();
      if (!val) return;
      const schedule = val.schedule || 'monthly';
      const lastReset = val.last_reset || '';
      setResetSchedule(schedule);

      // Auto-reset check
      const today = new Date();
      const todayStr = today.toDateString();
      if (lastReset === todayStr) return; // already reset today
      const isFirstOfMonth = today.getDate() === 1;
      const isMonday = today.getDay() === 1;
      if ((schedule === 'monthly' && isFirstOfMonth) || (schedule === 'weekly' && isMonday)) {
        performReset('auto');
      }
    }, (err) => console.error('Firebase reset listen error:', err));
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Fetch real flat data from backend, poll every 5 seconds ────────────────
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
        // Default any new flat ID to active (true) in Firebase if not already set
        setFlatToggles(prev => {
          const updated = { ...prev };
          let changed = false;
          apiFlats.forEach(f => {
            if (!(f.id in updated)) {
              updated[f.id] = true;
              changed = true;
              set(ref(db, 'settings/flats/' + f.id), true)
                .catch(e => console.error('Firebase flat toggle init error:', e));
            }
          });
          return changed ? updated : prev;
        });

        // Fetch daily usage data (non-blocking — silently skip if endpoint unavailable)
        try {
          const dailyRes = await fetch('http://localhost:3000/api/daily');
          if (dailyRes.ok) setDailyData(await dailyRes.json());
        } catch (_) { /* daily chart degrades gracefully */ }
      } catch (err) {
        console.error('Failed to fetch flat data:', err);
      }
    };

    fetchFlats(); // initial load
    const interval = setInterval(fetchFlats, 5000);
    return () => clearInterval(interval);
  }, []);

  // Chart data — real daily litres from /api/daily, memoised
  const chartData = useMemo(() => {
    if (flatsData.length === 0) return [];
    // Build last-7-days date strings, oldest first
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return last7.map(dateObj => {
      const dateStr = dateObj.toISOString().split('T')[0];
      const entry = { day: DAY_NAMES[dateObj.getDay()] };
      flatsData.forEach(f => {
        const sensorKey = `flat_${f.id}`;
        const raw = dailyData[sensorKey]?.[dateStr] ?? 0;
        entry[`flat${f.id}`] = Math.round(raw * 100) / 100; // 2 dp
      });
      return entry;
    });
  }, [flatsData, dailyData]);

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

  const totalConsumed = buildingTotal === 0 ? 0 : buildingTotal.toFixed(2);
  const highestFlat = activeFlats.length > 0
    ? activeFlats.reduce((max, f) => f.used > max.used ? f : max)
    : (flatsData[0] ?? { label: '—', used: 0 });
  const withinQuota = activeFlats.filter(f => f.used <= f.quota).length;

  // ── PDF Bill Generator ─────────────────────────────────────────────────────
  const generateBillPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const marginL = 18;
    const marginR = 18;
    const contentW = pageW - marginL - marginR;
    const generatedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit', month: 'long', year: 'numeric',
    });

    // ── Header band ──────────────────────────────────────────────────────────
    doc.setFillColor(26, 26, 24); // #1A1A18
    doc.rect(0, 0, pageW, 36, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('AquaWatch \u2014 Monthly Water Bill', marginL, 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(180, 180, 180);
    doc.text('Building A  \u00B7  Billing cycle: 1\u201331 March 2026', marginL, 22);
    doc.text(`Generated: ${generatedDate}`, marginL, 28);
    doc.text(`Rate: PKR ${ratePerLitre} per litre`, pageW - marginR, 28, { align: 'right' });

    // ── Table setup ───────────────────────────────────────────────────────────
    const cols = [
      { header: 'Flat', width: 28 },
      { header: 'Unit', width: 18 },
      { header: 'Residents', width: 24 },
      { header: 'Usage (L)', width: 26 },
      { header: 'Rate', width: 26 },
      { header: 'Amount (PKR)', width: 32 },
      { header: 'Status', width: 20 },
    ];

    const rowH = 8;
    const headerH = 9;
    let curY = 44;

    // Table header row
    doc.setFillColor(26, 26, 24); // #1A1A18
    doc.rect(marginL, curY, contentW, headerH, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    let cellX = marginL;
    cols.forEach(col => {
      doc.text(col.header, cellX + 2, curY + 6);
      cellX += col.width;
    });
    curY += headerH;

    // Data rows — active flats only
    const billingFlats = activeFlats;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    billingFlats.forEach((flat, idx) => {
      const bill = Math.round(flat.used * ratePerLitre);
      const isOverdue = flat.billStatus === 'Overdue';
      const rowBg = isOverdue
        ? [254, 242, 242]          // #FEF2F2
        : idx % 2 === 0
          ? [255, 255, 255]        // white
          : [250, 250, 249];       // #FAFAF9

      doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
      doc.rect(marginL, curY, contentW, rowH, 'F');

      // Subtle bottom border
      doc.setDrawColor(226, 224, 218);
      doc.setLineWidth(0.2);
      doc.line(marginL, curY + rowH, marginL + contentW, curY + rowH);

      doc.setTextColor(26, 26, 24);
      const rowData = [
        flat.label,
        flat.unit ?? '—',
        String(flat.residents),
        Math.round(flat.used).toLocaleString(),
        `PKR ${ratePerLitre}/L`,
        `PKR ${bill.toLocaleString()}`,
        flat.billStatus,
      ];

      cellX = marginL;
      rowData.forEach((val, ci) => {
        // Status cell — colour-coded text
        if (ci === 6) {
          const statusColor =
            val === 'Paid' ? [45, 122, 58] :
              val === 'Overdue' ? [192, 57, 43] :
                [180, 83, 9];
          doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
          doc.setFont('helvetica', 'bold');
        } else {
          doc.setTextColor(26, 26, 24);
          doc.setFont('helvetica', 'normal');
        }
        doc.text(val, cellX + 2, curY + 5.5);
        cellX += cols[ci].width;
      });

      curY += rowH;
    });

    // ── Summary section ───────────────────────────────────────────────────────
    curY += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(26, 26, 24);
    doc.text('Summary', marginL, curY);
    curY += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const summaryRows = [
      ['Total Litres Consumed', `${Math.round(buildingTotal).toLocaleString()} L`],
      ['Total Amount Due (PKR)', `PKR ${buildingBill.toLocaleString()}`],
      ['Flats within quota', `${withinQuota} of ${billingFlats.length}`],
    ];
    summaryRows.forEach(([label, value]) => {
      doc.setTextColor(107, 107, 100);
      doc.text(label, marginL, curY);
      doc.setTextColor(26, 26, 24);
      doc.setFont('helvetica', 'bold');
      doc.text(value, pageW - marginR, curY, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      curY += 6;
    });

    // ── Footer ────────────────────────────────────────────────────────────────
    const footerY = doc.internal.pageSize.getHeight() - 10;
    doc.setFontSize(8);
    doc.setTextColor(158, 157, 150);
    doc.text('Generated by AquaWatch IoT System', pageW / 2, footerY, { align: 'center' });

    doc.save('AquaWatch_Bill_March2026.pdf');
    showToast('Bill downloaded');
  };
  // ──────────────────────────────────────────────────────────────────────────

  const handleToggle = (id) => {
    const newVal = flatToggles[id] === false ? true : false;
    // Write to Firebase — the onValue listener will keep local state in sync
    set(ref(db, 'settings/flats/' + id), newVal)
      .catch(e => console.error('Firebase toggle write error:', e));
  };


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
          <button
            onClick={generateBillPDF}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
              border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
              color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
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
            {totalConsumed} L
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
            PKR {buildingTotal === 0 ? 0 : (buildingTotal * ratePerLitre).toFixed(2)}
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
          <div style={{ fontSize: 12, color: '#6B6B64' }}>Highest Usage · {highestFlat.used === 0 ? 0 : highestFlat.used.toFixed(2)} L</div>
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
            {withinQuota} of {activeFlats.length}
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
                          {flat.used === 0 ? 0 : flat.used.toFixed(2)} L / {flat.quota ?? quotaPerFlat} L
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
              {buildingTotal === 0 ? 0 : buildingTotal.toFixed(2)} L · PKR {buildingBill.toLocaleString()}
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
                      name={f.label}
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
                  {activeFlats.map(flat => {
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
                          {flat.used === 0 ? 0 : flat.used.toFixed(2)} L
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
