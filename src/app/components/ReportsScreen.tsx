import { useState, useEffect } from 'react';
import { Download, Eye, Calendar, FileText, Droplet, Activity, Receipt, Bell } from 'lucide-react';

interface Report {
  id: number;
  name: string;
  type: 'Monthly' | 'Weekly' | 'Custom' | 'Alert Summary';
  period: string;
  generated: string;
  size: string;
}

interface Schedule {
  id: number;
  frequency: 'Daily' | 'Weekly' | 'Monthly';
  name: string;
  nextRun: string;
  paused: boolean;
}

const INITIAL_REPORTS: Report[] = [
  { id: 1, name: 'March 2026 — Full Network Summary', type: 'Monthly', period: '1 Mar – 31 Mar 2026', generated: '2h ago', size: '2.4 MB' },
  { id: 2, name: 'Week 11 — Alert History', type: 'Weekly', period: '10 Mar – 16 Mar 2026', generated: '1d ago', size: '1.1 MB' },
  { id: 3, name: 'Gulshan Zone — Water Quality Report', type: 'Custom', period: '1 Mar – 15 Mar 2026', generated: '2d ago', size: '890 KB' },
  { id: 4, name: 'February 2026 — Billing Summary', type: 'Monthly', period: '1 Feb – 28 Feb 2026', generated: '3d ago', size: '1.8 MB' },
  { id: 5, name: 'Week 10 — Sensor Diagnostics', type: 'Weekly', period: '3 Mar – 9 Mar 2026', generated: '1w ago', size: '650 KB' },
  { id: 6, name: 'Critical Alerts — February', type: 'Alert Summary', period: '1 Feb – 28 Feb 2026', generated: '2w ago', size: '420 KB' },
  { id: 7, name: 'January 2026 — Full Network Summary', type: 'Monthly', period: '1 Jan – 31 Jan 2026', generated: '1mo ago', size: '2.2 MB' },
  { id: 8, name: 'Korangi Zone — Custom Analysis', type: 'Custom', period: '15 Jan – 15 Feb 2026', generated: '1mo ago', size: '1.5 MB' },
  { id: 9, name: 'Week 4 — Water Usage Report', type: 'Weekly', period: '20 Jan – 26 Jan 2026', generated: '2mo ago', size: '780 KB' },
  { id: 10, name: 'December 2025 — Year-End Summary', type: 'Monthly', period: '1 Dec – 31 Dec 2025', generated: '3mo ago', size: '3.1 MB' },
];

const INITIAL_SCHEDULES: Schedule[] = [
  { id: 1, frequency: 'Monthly', name: 'Full Network Summary', nextRun: 'Tomorrow 06:00', paused: false },
  { id: 2, frequency: 'Weekly', name: 'Alert History Report', nextRun: 'Monday 06:00', paused: false },
  { id: 3, frequency: 'Daily', name: 'Sensor Health Check', nextRun: 'Tomorrow 00:00', paused: true },
];

export function ReportsScreen() {
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [schedules, setSchedules] = useState<Schedule[]>(INITIAL_SCHEDULES);
  const [reportName, setReportName] = useState('');
  const [dateFrom, setDateFrom] = useState('2026-03-01');
  const [dateTo, setDateTo] = useState('2026-03-31');
  const [selectedSections, setSelectedSections] = useState<string[]>(['Nala Levels', 'Alert History']);
  const [selectedFormat, setSelectedFormat] = useState<'PDF' | 'CSV' | 'XLSX'>('PDF');
  const [selectedZones, setSelectedZones] = useState('All');
  const [generating, setGenerating] = useState(false);

  // Simulate new report generation every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const newReport: Report = {
        id: Date.now(),
        name: `Auto-Generated Report ${Math.floor(Math.random() * 1000)}`,
        type: 'Custom',
        period: '1 Mar – 19 Mar 2026',
        generated: 'Just now',
        size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
      };
      setReports(prev => [newReport, ...prev]);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const toggleSection = (section: string) => {
    setSelectedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const toggleSchedule = (id: number) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, paused: !s.paused } : s));
  };

  const generateReport = () => {
    setGenerating(true);
    setTimeout(() => {
      const newReport: Report = {
        id: Date.now(),
        name: reportName || 'Custom Report',
        type: 'Custom',
        period: `${dateFrom} – ${dateTo}`,
        generated: 'Just now',
        size: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
      };
      setReports(prev => [newReport, ...prev]);
      setGenerating(false);
      setReportName('');
    }, 2500);
  };

  const totalReportsThisMonth = 34;
  const avgGenTime = 1.2;
  const mostDownloaded = 'March Summary';
  const mostDownloadedCount = 47;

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
            Reports
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6 }}>
            Karachi Municipal Water Authority · Data export & scheduled reporting
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginTop: 2 }}>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
            color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Calendar size={13} /> Schedule Report
          </button>
          <button onClick={generateReport} disabled={generating} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: 'none', borderRadius: 8, background: generating ? '#9E9D96' : '#1B5FA8',
            color: 'white', fontSize: 13, cursor: generating ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', position: 'relative',
          }}>
            {generating ? (
              <>
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '100%',
                  width: '60%',
                  background: '#1B5FA8',
                  borderRadius: 8,
                  animation: 'progress 2.5s linear',
                }} />
                <span style={{ position: 'relative', zIndex: 1 }}>Generating...</span>
              </>
            ) : (
              <>
                <FileText size={13} /> Generate Now
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: 20 }}>

        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Generated Reports Table */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E0DA' }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Generated Reports</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '0.5px solid #E2E0DA', background: '#FAFAF9' }}>
                    {['Report Name', 'Type', 'Period', 'Generated', 'Size', 'Download'].map(h => (
                      <th key={h} style={{
                        padding: '8px 16px',
                        textAlign: 'left' as const,
                        fontSize: 11,
                        color: '#9E9D96',
                        fontWeight: 500,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase' as const,
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reports.slice(0, 10).map((report, i) => {
                    const typeColors: Record<string, { bg: string; color: string }> = {
                      Monthly: { bg: '#E8F0FA', color: '#1B5FA8' },
                      Weekly: { bg: '#F0FDF4', color: '#2D7A3A' },
                      Custom: { bg: '#FFFBEB', color: '#B45309' },
                      'Alert Summary': { bg: '#FEF2F2', color: '#C0392B' },
                    };
                    const typeStyle = typeColors[report.type];

                    return (
                      <tr key={report.id} style={{
                        borderBottom: '0.5px solid #E2E0DA',
                        animation: i === 0 && report.generated === 'Just now' ? 'slideIn 0.4s ease-out' : 'none',
                      }}>
                        <td style={{ padding: '10px 16px', fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>
                          {report.name}
                        </td>
                        <td style={{ padding: '10px 16px' }}>
                          <span style={{
                            background: typeStyle.bg,
                            color: typeStyle.color,
                            borderRadius: 9999,
                            padding: '2px 8px',
                            fontSize: 11,
                            fontWeight: 500,
                          }}>
                            {report.type}
                          </span>
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, color: '#6B6B64' }}>
                          {report.period}
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, color: '#9E9D96' }}>
                          {report.generated}
                        </td>
                        <td style={{ padding: '10px 16px', fontSize: 12, color: '#9E9D96' }}>
                          {report.size}
                        </td>
                        <td style={{ padding: '10px 16px' }}>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 4,
                              display: 'flex',
                            }}>
                              <Download size={14} style={{ color: '#1B5FA8' }} />
                            </button>
                            <button style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 4,
                              display: 'flex',
                            }}>
                              <Eye size={14} style={{ color: '#6B6B64' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 20px', borderTop: '0.5px solid #E2E0DA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#6B6B64' }}>1–10 of {totalReportsThisMonth} reports</span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{
                  background: 'none',
                  border: 'none',
                  color: '#9E9D96',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}>
                  ← Prev
                </button>
                <button style={{
                  background: 'none',
                  border: 'none',
                  color: '#1B5FA8',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}>
                  Next →
                </button>
              </div>
            </div>
          </div>

          {/* Custom Report Builder */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '20px 24px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 16 }}>
              Build a Custom Report
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 6 }}>
                  Report Name
                </label>
                <input
                  type="text"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  placeholder="Enter report name"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #E2E0DA',
                    borderRadius: 8,
                    fontSize: 13,
                    fontFamily: 'inherit',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 6 }}>
                    From
                  </label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #E2E0DA',
                      borderRadius: 8,
                      fontSize: 13,
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 6 }}>
                    To
                  </label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #E2E0DA',
                      borderRadius: 8,
                      fontSize: 13,
                      fontFamily: 'inherit',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 8 }}>
                  Include Sections
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {['Nala Levels', 'Alert History', 'Water Usage', 'Billing Summary', 'Sensor Diagnostics'].map(section => (
                    <button
                      key={section}
                      onClick={() => toggleSection(section)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        border: 'none',
                        background: selectedSections.includes(section) ? '#E8F0FA' : '#F0EEE9',
                        color: selectedSections.includes(section) ? '#1B5FA8' : '#6B6B64',
                        fontSize: 12,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {section}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 8 }}>
                  Format
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(['PDF', 'CSV', 'XLSX'] as const).map(format => (
                    <button
                      key={format}
                      onClick={() => setSelectedFormat(format)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        border: 'none',
                        background: selectedFormat === format ? '#E8F0FA' : '#F0EEE9',
                        color: selectedFormat === format ? '#1B5FA8' : '#6B6B64',
                        fontSize: 12,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {format}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: '#6B6B64', display: 'block', marginBottom: 6 }}>
                  Zones
                </label>
                <select
                  value={selectedZones}
                  onChange={(e) => setSelectedZones(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #E2E0DA',
                    borderRadius: 8,
                    fontSize: 13,
                    fontFamily: 'inherit',
                    outline: 'none',
                    background: 'white',
                  }}
                >
                  <option>All</option>
                  <option>Gulshan</option>
                  <option>Korangi</option>
                  <option>Lyari</option>
                  <option>Clifton</option>
                </select>
              </div>

              <button onClick={generateReport} disabled={generating} style={{
                padding: '9px 16px',
                borderRadius: 8,
                border: 'none',
                background: generating ? '#9E9D96' : '#1B5FA8',
                color: 'white',
                fontSize: 13,
                cursor: generating ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                fontWeight: 500,
                marginTop: 8,
              }}>
                {generating ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </div>

        </div>

        {/* RIGHT - Stacked Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Scheduled Reports */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Scheduled Reports
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {schedules.map(schedule => (
                <div key={schedule.id} style={{
                  padding: '10px 12px',
                  background: '#FAFAF9',
                  borderRadius: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <span style={{
                        background: schedule.frequency === 'Daily' ? '#E8F0FA' :
                                   schedule.frequency === 'Weekly' ? '#F0FDF4' : '#FFFBEB',
                        color: schedule.frequency === 'Daily' ? '#1B5FA8' :
                               schedule.frequency === 'Weekly' ? '#2D7A3A' : '#B45309',
                        borderRadius: 4,
                        padding: '1px 6px',
                        fontSize: 10,
                        fontWeight: 600,
                      }}>
                        {schedule.frequency}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 500, color: '#1A1A18' }}>
                        {schedule.name}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#9E9D96' }}>
                      Next run: {schedule.nextRun}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleSchedule(schedule.id)}
                    style={{
                      width: 36,
                      height: 20,
                      borderRadius: 10,
                      border: 'none',
                      background: schedule.paused ? '#E2E0DA' : '#2D7A3A',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: 'white',
                      position: 'absolute',
                      top: 2,
                      left: schedule.paused ? 2 : 18,
                      transition: 'left 0.2s',
                    }} />
                  </button>
                </div>
              ))}
            </div>
            <button style={{
              background: 'none',
              border: 'none',
              color: '#1B5FA8',
              fontSize: 12,
              cursor: 'pointer',
              fontFamily: 'inherit',
              marginTop: 10,
              padding: 0,
            }}>
              Add Schedule +
            </button>
          </div>

          {/* Report Metrics */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Report Metrics
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 28,
                  color: '#1A1A18',
                  fontWeight: 400,
                  lineHeight: 1,
                  marginBottom: 4,
                }}>
                  {totalReportsThisMonth}
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>Reports this month</div>
              </div>
              <div>
                <div style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 28,
                  color: '#0D7A6F',
                  fontWeight: 400,
                  lineHeight: 1,
                  marginBottom: 4,
                }}>
                  {avgGenTime}s
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>Avg generation time</div>
              </div>
              <div>
                <div style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#1A1A18',
                  marginBottom: 2,
                }}>
                  {mostDownloaded}
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>
                  Most downloaded ({mostDownloadedCount} downloads)
                </div>
              </div>
            </div>
          </div>

          {/* Quick Exports */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Quick Exports
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: "Today's Alert Log", icon: Bell },
                { label: "This Month's Usage", icon: Droplet },
                { label: 'All Nala Readings (7D)', icon: Activity },
                { label: 'Billing Summary', icon: Receipt },
              ].map(({ label, icon: Icon }) => (
                <button key={label} style={{
                  padding: '14px 12px',
                  borderRadius: 10,
                  border: '1px solid #E2E0DA',
                  background: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'inherit',
                  transition: 'background 0.2s',
                }}>
                  <Icon size={18} style={{ color: '#1B5FA8' }} />
                  <span style={{ fontSize: 11, color: '#1A1A18', textAlign: 'center' as const, lineHeight: 1.3 }}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
