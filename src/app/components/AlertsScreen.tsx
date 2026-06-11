import { useState, useEffect } from 'react';
import { Bell, Settings } from 'lucide-react';
import { ALERTS, type Alert } from '../data';

interface AlertWithDetails extends Alert {
  nalaName: string;
  zone: string;
  fullDesc: string;
  sensorReadings?: string;
  mapCoords?: string;
  recommendedAction?: string;
  resolvedBy?: string;
  resolvedTime?: string;
}

interface AlertRule {
  id: number;
  name: string;
  appliesTo: string;
  action: string;
  enabled: boolean;
}

function expandAlert(alert: Alert): AlertWithDetails {
  const nalaNames = ['Gulshan Nala #4', 'Lyari Main', 'North Nazimabad #3', 'All sensors', 'Korangi Nala #2', 'Malir River'];
  const zones = ['Gulshan', 'Lyari', 'N. Nazimabad', 'All Zones', 'Korangi', 'Malir'];

  const idx = alert.id % nalaNames.length;

  return {
    ...alert,
    nalaName: nalaNames[idx],
    zone: zones[idx],
    fullDesc: alert.desc + ' This alert was triggered by automated monitoring system based on configured thresholds.',
    sensorReadings: alert.severity === 'critical' ? 'Level: 82%, Flow: 12 L/min, Temp: 24°C' : undefined,
    mapCoords: '24.8607° N, 67.0011° E',
    recommendedAction: alert.severity === 'critical' ? 'Dispatch field team for immediate inspection' : 'Continue monitoring',
    resolvedBy: !alert.unread ? 'Field Team 2' : undefined,
    resolvedTime: !alert.unread ? '14:32' : undefined,
  };
}

const INITIAL_RULES: AlertRule[] = [
  { id: 1, name: 'Level > 75% for 10min', appliesTo: 'All Nalas', action: 'SMS + Dashboard alert', enabled: true },
  { id: 2, name: 'Level > 50% for 30min', appliesTo: 'Gulshan Zone', action: 'Dashboard alert', enabled: true },
  { id: 3, name: 'Sensor offline > 5min', appliesTo: 'All Nalas', action: 'SMS + Email', enabled: false },
  { id: 4, name: 'Flow rate spike > 20%', appliesTo: 'Malir Zone', action: 'Dashboard alert', enabled: true },
];

export function AlertsScreen() {
  const [activeTab, setActiveTab] = useState<'All' | 'Critical' | 'Warning' | 'Info' | 'Resolved'>('All');
  const [alertsData, setAlertsData] = useState<AlertWithDetails[]>(() => ALERTS.map(expandAlert));
  const [expandedAlert, setExpandedAlert] = useState<number | null>(null);
  const [rules, setRules] = useState<AlertRule[]>(INITIAL_RULES);
  const [newAlertsBanner, setNewAlertsBanner] = useState(false);

  // Simulate new alerts arriving every 15-20 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const severities: ('critical' | 'warning' | 'info')[] = ['critical', 'warning', 'info'];
      const titles = [
        'High Level Alert — Korangi Drain',
        'Sensor Ping Missed — Kemari Drain #2',
        'Flow Rate Spike — Orangi Channel',
      ];
      const descs = [
        'Water level approaching warning threshold.',
        'Sensor failed to respond to ping request.',
        'Sudden increase in flow rate detected.',
      ];

      const newAlert: AlertWithDetails = expandAlert({
        id: Date.now(),
        severity: severities[Math.floor(Math.random() * severities.length)],
        title: titles[Math.floor(Math.random() * titles.length)],
        desc: descs[Math.floor(Math.random() * descs.length)],
        time: 'Just now',
        unread: true,
      });

      setAlertsData(prev => [newAlert, ...prev]);
      setNewAlertsBanner(true);
    }, 18000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = alertsData.filter(a => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Resolved') return !a.unread;
    return a.severity === activeTab.toLowerCase();
  });

  const tabCounts = {
    All: alertsData.length,
    Critical: alertsData.filter(a => a.severity === 'critical').length,
    Warning: alertsData.filter(a => a.severity === 'warning').length,
    Info: alertsData.filter(a => a.severity === 'info').length,
    Resolved: alertsData.filter(a => !a.unread).length,
  };

  const unreadCount = alertsData.filter(a => a.unread).length;

  const toggleRule = (id: number) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const markAllRead = () => {
    setAlertsData(prev => prev.map(a => ({ ...a, unread: false })));
  };

  const markResolved = (id: number) => {
    setAlertsData(prev => prev.map(a =>
      a.id === id ? { ...a, unread: false, resolvedBy: 'Field Team 2', resolvedTime: '14:32' } : a
    ));
    setExpandedAlert(null);
  };

  const reloadFeed = () => {
    setNewAlertsBanner(false);
  };

  const avgResponseTime = 18;
  const resolvedToday = 3;
  const totalToday = 5;
  const pending = totalToday - resolvedToday;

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
            Alerts
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6 }}>
            {unreadCount} unread · {alertsData.length} total this week · Auto-refresh on
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0, marginTop: 2 }}>
          <button onClick={markAllRead} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: '1px solid #E2E0DA', borderRadius: 8, background: 'white',
            color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Mark All Read
          </button>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            border: 'none', borderRadius: 8, background: '#1B5FA8',
            color: 'white', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <Settings size={13} /> Alert Rules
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
        <div style={{ display: 'flex', gap: 18 }}>
          {(['All', 'Critical', 'Warning', 'Info', 'Resolved'] as const).map(tab => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  color: isActive ? '#1B5FA8' : '#6B6B64',
                  borderBottom: isActive ? '2px solid #1B5FA8' : '2px solid transparent',
                  paddingBottom: 4,
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {tab} ({tabCounts[tab]})
              </button>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <select style={{
            padding: '4px 10px',
            borderRadius: 6,
            border: '1px solid #E2E0DA',
            fontSize: 12,
            fontFamily: 'inherit',
            background: 'white',
            color: '#6B6B64',
          }}>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
          </select>
          <select style={{
            padding: '4px 10px',
            borderRadius: 6,
            border: '1px solid #E2E0DA',
            fontSize: 12,
            fontFamily: 'inherit',
            background: 'white',
            color: '#6B6B64',
          }}>
            <option>Filter by Zone</option>
            <option>Gulshan</option>
            <option>Korangi</option>
          </select>
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '65% 1fr', gap: 20 }}>

        {/* LEFT - Alert Timeline */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E0DA', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18' }}>Alert Feed</span>
            <span style={{ fontSize: 11, color: '#9E9D96' }}>20 shown of {alertsData.length}</span>
          </div>

          {newAlertsBanner && (
            <div style={{
              background: '#E8F0FA',
              padding: '10px 20px',
              borderBottom: '1px solid #1B5FA8',
              fontSize: 12,
              color: '#1B5FA8',
              cursor: 'pointer',
            }} onClick={reloadFeed}>
              3 new alerts since you opened this page — Reload feed
            </div>
          )}

          <div style={{ maxHeight: 600, overflowY: 'auto' }}>
            {filteredAlerts.slice(0, 20).map((alert, i) => {
              const dotColor = alert.severity === 'critical' ? '#C0392B' : alert.severity === 'warning' ? '#B45309' : '#1B5FA8';
              const isExpanded = expandedAlert === alert.id;

              return (
                <div key={alert.id} style={{ borderBottom: i < filteredAlerts.length - 1 ? '1px solid #F5F4F0' : 'none' }}>
                  <div style={{
                    padding: '14px 20px',
                    display: 'flex',
                    gap: 12,
                    cursor: 'pointer',
                  }} onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 3 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: dotColor, flexShrink: 0 }} />
                      {i < filteredAlerts.length - 1 && (
                        <div style={{ width: 1, flex: 1, background: '#E2E0DA', marginTop: 4, minHeight: 20 }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A18', lineHeight: 1.3 }}>
                            {alert.title}
                          </div>
                          <button style={{
                            background: 'none',
                            border: 'none',
                            color: '#1B5FA8',
                            fontSize: 12,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            padding: 0,
                            marginTop: 2,
                          }}>
                            {alert.nalaName} · {alert.zone}
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                          <span style={{ fontSize: 11, color: '#9E9D96', whiteSpace: 'nowrap' as const }}>{alert.time}</span>
                          {alert.unread && (
                            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1B5FA8', flexShrink: 0 }} />
                          )}
                        </div>
                      </div>
                      <div style={{ fontSize: 12, color: '#6B6B64', marginTop: 4, lineHeight: 1.5 }}>
                        {isExpanded ? alert.fullDesc : alert.desc}
                      </div>
                      {alert.resolvedBy && (
                        <div style={{ fontSize: 11, color: '#2D7A3A', marginTop: 4 }}>
                          Resolved by: {alert.resolvedBy} · {alert.resolvedTime}
                        </div>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={{ padding: '12px 20px 16px 42px', background: '#FAFAF9', borderTop: '1px solid #F5F4F0' }}>
                      {alert.sensorReadings && (
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 2 }}>Sensor Readings:</div>
                          <div style={{ fontSize: 12, color: '#1A1A18', fontFamily: "'Courier New', monospace" }}>
                            {alert.sensorReadings}
                          </div>
                        </div>
                      )}
                      {alert.mapCoords && (
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 2 }}>Location:</div>
                          <div style={{ fontSize: 12, color: '#1A1A18' }}>{alert.mapCoords}</div>
                        </div>
                      )}
                      {alert.recommendedAction && (
                        <div style={{ marginBottom: 12 }}>
                          <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 2 }}>Recommended Action:</div>
                          <div style={{ fontSize: 12, color: '#1A1A18' }}>{alert.recommendedAction}</div>
                        </div>
                      )}
                      {!alert.resolvedBy && (
                        <button onClick={() => markResolved(alert.id)} style={{
                          padding: '5px 12px',
                          borderRadius: 6,
                          border: 'none',
                          background: '#2D7A3A',
                          color: 'white',
                          fontSize: 12,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}>
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ padding: '12px 20px', borderTop: '1px solid #E2E0DA' }}>
            <button style={{
              background: 'none',
              border: 'none',
              color: '#1B5FA8',
              fontSize: 12,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}>
              Load more →
            </button>
          </div>
        </div>

        {/* RIGHT - Stacked Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Alert Distribution */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Alert Distribution
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Critical', count: tabCounts.Critical, color: '#C0392B' },
                { label: 'Warning', count: tabCounts.Warning, color: '#B45309' },
                { label: 'Info', count: tabCounts.Info, color: '#1B5FA8' },
                { label: 'Resolved', count: tabCounts.Resolved, color: '#2D7A3A' },
              ].map(({ label, count, color }) => {
                const pct = (count / alertsData.length) * 100;
                return (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: '#6B6B64' }}>{label}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#1A1A18' }}>{count}</span>
                        <span style={{ fontSize: 11, color: '#9E9D96' }}>{pct.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div style={{ width: '100%', height: 6, background: '#E2E0DA', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Alert Rules */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Active Alert Rules
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rules.map(rule => (
                <div key={rule.id} style={{
                  padding: '10px 12px',
                  background: '#FAFAF9',
                  borderRadius: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 2 }}>
                      {rule.name}
                    </div>
                    <div style={{ fontSize: 11, color: '#9E9D96', marginBottom: 2 }}>
                      Applies to: {rule.appliesTo}
                    </div>
                    <div style={{ fontSize: 11, color: '#6B6B64' }}>
                      Action: {rule.action}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleRule(rule.id)}
                    style={{
                      width: 40,
                      height: 22,
                      borderRadius: 11,
                      border: 'none',
                      background: rule.enabled ? '#2D7A3A' : '#E2E0DA',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background 0.2s',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: 'white',
                      position: 'absolute',
                      top: 2,
                      left: rule.enabled ? 20 : 2,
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
              Add Rule +
            </button>
          </div>

          {/* Alert Response Stats */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E2E0DA', padding: '16px 20px' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 14 }}>
              Alert Response Stats
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div>
                <div style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 28,
                  color: '#1A1A18',
                  fontWeight: 400,
                  lineHeight: 1,
                  marginBottom: 4,
                }}>
                  {avgResponseTime} min
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>Avg Response</div>
              </div>
              <div>
                <div style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 28,
                  color: '#2D7A3A',
                  fontWeight: 400,
                  lineHeight: 1,
                  marginBottom: 4,
                }}>
                  {resolvedToday} of {totalToday}
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>Resolved Today</div>
              </div>
              <div>
                <div style={{
                  fontFamily: "'DM Serif Display', serif",
                  fontSize: 28,
                  color: '#B45309',
                  fontWeight: 400,
                  lineHeight: 1,
                  marginBottom: 4,
                }}>
                  {pending}
                </div>
                <div style={{ fontSize: 11, color: '#6B6B64' }}>Pending</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
