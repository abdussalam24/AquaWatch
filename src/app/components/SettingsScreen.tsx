import { useState } from 'react';
import { Bell, Shield, Database, Wifi, Users, Globe, ChevronRight, Check, AlertTriangle } from 'lucide-react';

type SettingsTab = 'notifications' | 'thresholds' | 'data' | 'connectivity' | 'users' | 'system';

const TABS: { id: SettingsTab; label: string; Icon: React.ElementType }[] = [
  { id: 'notifications', label: 'Notifications', Icon: Bell },
  { id: 'thresholds',    label: 'Alert Thresholds', Icon: AlertTriangle },
  { id: 'data',          label: 'Data & Storage', Icon: Database },
  { id: 'connectivity',  label: 'Connectivity', Icon: Wifi },
  { id: 'users',         label: 'Users & Access', Icon: Users },
  { id: 'system',        label: 'System', Icon: Globe },
];

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 40, height: 22, borderRadius: 11, border: 'none',
        background: value ? '#1B5FA8' : '#D1CFC9',
        cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        position: 'absolute', top: 2,
        left: value ? 20 : 2, transition: 'left 0.2s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      }} />
    </button>
  );
}

function RowToggle({ label, desc, value, onChange }: { label: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 0', borderBottom: '0.5px solid #F0EEE9',
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 12, color: '#9E9D96' }}>{desc}</div>
      </div>
      <Toggle value={value} onChange={onChange} />
    </div>
  );
}

function SliderRow({ label, desc, value, min, max, unit, onChange }: {
  label: string; desc: string; value: number; min: number; max: number; unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div style={{ padding: '14px 0', borderBottom: '0.5px solid #F0EEE9' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>{label}</div>
          <div style={{ fontSize: 12, color: '#9E9D96' }}>{desc}</div>
        </div>
        <span style={{
          background: '#E8F0FA', color: '#1B5FA8', borderRadius: 6,
          padding: '3px 10px', fontSize: 13, fontWeight: 600, minWidth: 52, textAlign: 'center',
        }}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#1B5FA8', height: 4, cursor: 'pointer' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
        <span style={{ fontSize: 10, color: '#C9C7C1' }}>{min}{unit}</span>
        <span style={{ fontSize: 10, color: '#C9C7C1' }}>{max}{unit}</span>
      </div>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E2E0DA', padding: '16px 24px', marginBottom: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1A1A18', marginBottom: 4, letterSpacing: '-0.01em' }}>{title}</div>
      {children}
    </div>
  );
}

const USERS = [
  { id: 1, name: 'Adnan Shaikh',    email: 'adnan@kmwa.gov.pk',   role: 'Admin',    lastActive: '2 min ago',  avatar: 'AS' },
  { id: 2, name: 'Sana Mirza',      email: 'sana@kmwa.gov.pk',    role: 'Operator', lastActive: '15 min ago', avatar: 'SM' },
  { id: 3, name: 'Tariq Hussain',   email: 'tariq@kmwa.gov.pk',   role: 'Viewer',   lastActive: '1h ago',     avatar: 'TH' },
  { id: 4, name: 'Rabia Noor',      email: 'rabia@kmwa.gov.pk',   role: 'Operator', lastActive: '3h ago',     avatar: 'RN' },
  { id: 5, name: 'Bilal Rehman',    email: 'bilal@kmwa.gov.pk',   role: 'Viewer',   lastActive: 'Yesterday',  avatar: 'BR' },
];

const roleColors: Record<string, { bg: string; color: string }> = {
  Admin:    { bg: '#E8F0FA', color: '#1B5FA8' },
  Operator: { bg: '#F0FDF4', color: '#2D7A3A' },
  Viewer:   { bg: '#F5F5F4', color: '#6B6B64' },
};

export function SettingsScreen() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('notifications');
  const [saved, setSaved] = useState(false);

  // Notification settings
  const [emailCritical, setEmailCritical] = useState(true);
  const [emailWarning, setEmailWarning] = useState(true);
  const [emailInfo, setEmailInfo] = useState(false);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [dailyDigest, setDailyDigest] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(true);

  // Thresholds
  const [critLevel, setCritLevel] = useState(85);
  const [warnLevel, setWarnLevel] = useState(65);
  const [flowAlert, setFlowAlert] = useState(40);
  const [tempAlert, setTempAlert] = useState(38);

  // Data
  const [retentionDays, setRetentionDays] = useState(90);
  const [autoBackup, setAutoBackup] = useState(true);
  const [compressionEnabled, setCompressionEnabled] = useState(true);
  const [rawDataExport, setRawDataExport] = useState(false);

  // Connectivity
  const [autoReconnect, setAutoReconnect] = useState(true);
  const [pollInterval, setPollInterval] = useState(10);
  const [offlineMode, setOfflineMode] = useState(false);

  // System
  const [darkMode, setDarkMode] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [timezone] = useState('Asia/Karachi (PKT, UTC+5)');
  const [language] = useState('English');

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={{ padding: '32px 28px', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{
            fontFamily: "'DM Serif Display', serif",
            fontSize: 26, color: '#1A1A18', fontWeight: 400, margin: 0, lineHeight: 1.2,
          }}>
            Settings
          </h1>
          <div style={{ fontSize: 12, color: '#9E9D96', marginTop: 6 }}>
            Karachi Municipal Water Authority · System configuration
          </div>
        </div>
        <button
          onClick={handleSave}
          style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px',
            border: 'none', borderRadius: 8,
            background: saved ? '#2D7A3A' : '#1B5FA8',
            color: 'white', fontSize: 13, cursor: 'pointer',
            fontFamily: 'inherit', fontWeight: 500, transition: 'background 0.3s',
          }}
        >
          {saved ? <><Check size={14} /> Saved</> : 'Save Changes'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>

        {/* Tab sidebar */}
        <div style={{ background: 'white', borderRadius: 16, border: '1px solid #E2E0DA', padding: '10px 0', height: 'fit-content' }}>
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '10px 18px',
                  background: active ? '#E8F0FA' : 'transparent',
                  border: 'none',
                  borderLeft: `3px solid ${active ? '#1B5FA8' : 'transparent'}`,
                  color: active ? '#1B5FA8' : '#6B6B64',
                  fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                  textAlign: 'left', transition: 'background 0.12s',
                  fontWeight: active ? 500 : 400,
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div>

          {activeTab === 'notifications' && (
            <>
              <SectionCard title="Email Notifications">
                <RowToggle label="Critical Alerts" desc="Receive email for blocked nalas, critical sensor failures" value={emailCritical} onChange={setEmailCritical} />
                <RowToggle label="Warning Alerts" desc="Abnormal levels, sensor degradation warnings" value={emailWarning} onChange={setEmailWarning} />
                <RowToggle label="Info Alerts" desc="Routine status updates and maintenance reminders" value={emailInfo} onChange={setEmailInfo} />
                <RowToggle label="Daily Digest" desc="Summarised report sent every morning at 07:00 PKT" value={dailyDigest} onChange={setDailyDigest} />
                <RowToggle label="Weekly Summary Report" desc="Comprehensive weekly analysis every Monday" value={weeklyReport} onChange={setWeeklyReport} />
              </SectionCard>
              <SectionCard title="Other Channels">
                <RowToggle label="SMS Alerts" desc="Critical-only alerts via SMS to registered number" value={smsAlerts} onChange={setSmsAlerts} />
                <RowToggle label="Push Notifications" desc="Browser push notifications for real-time alerts" value={pushNotifs} onChange={setPushNotifs} />
              </SectionCard>
              <SectionCard title="Notification Recipients">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 8 }}>
                  {['ops-team@kmwa.gov.pk', 'director@kmwa.gov.pk'].map((email, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', background: '#FAFAF9', borderRadius: 8,
                      border: '1px solid #E2E0DA',
                    }}>
                      <span style={{ fontSize: 13, color: '#1A1A18' }}>{email}</span>
                      <button style={{ background: 'none', border: 'none', color: '#C0392B', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Remove</button>
                    </div>
                  ))}
                  <button style={{
                    padding: '8px 14px', borderRadius: 8, border: '1px dashed #D1CFC9',
                    background: 'none', color: '#1B5FA8', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                  }}>
                    + Add Recipient
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {activeTab === 'thresholds' && (
            <>
              <SectionCard title="Nala Level Thresholds">
                <SliderRow label="Critical Level" desc="Nala marked Blocked above this fill percentage" value={critLevel} min={50} max={100} unit="%" onChange={setCritLevel} />
                <SliderRow label="Warning Level" desc="Nala marked Abnormal above this fill percentage" value={warnLevel} min={30} max={90} unit="%" onChange={setWarnLevel} />
              </SectionCard>
              <SectionCard title="Sensor Thresholds">
                <SliderRow label="Low Flow Alert" desc="Alert when flow rate drops below threshold (L/min)" value={flowAlert} min={5} max={100} unit=" L/m" onChange={setFlowAlert} />
                <SliderRow label="High Temperature Alert" desc="Alert when water temperature exceeds threshold (°C)" value={tempAlert} min={25} max={60} unit="°C" onChange={setTempAlert} />
              </SectionCard>
              <SectionCard title="Zone Overrides">
                <div style={{ paddingTop: 8 }}>
                  {['Gulshan', 'Korangi', 'Lyari', 'Clifton'].map(zone => (
                    <div key={zone} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 0', borderBottom: '0.5px solid #F0EEE9',
                    }}>
                      <span style={{ fontSize: 13, color: '#1A1A18' }}>{zone} Zone</span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 12, color: '#9E9D96' }}>Using global defaults</span>
                        <button style={{
                          display: 'flex', alignItems: 'center', gap: 4,
                          background: 'none', border: '1px solid #E2E0DA', borderRadius: 6,
                          padding: '4px 10px', color: '#1B5FA8', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                        }}>
                          Override <ChevronRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </>
          )}

          {activeTab === 'data' && (
            <>
              <SectionCard title="Data Retention">
                <SliderRow label="Retention Period" desc="How long sensor readings are kept in the database" value={retentionDays} min={30} max={365} unit="d" onChange={setRetentionDays} />
                <div style={{ marginTop: 8, padding: '10px 14px', background: '#FFFBEB', borderRadius: 8, border: '1px solid #FDE68A' }}>
                  <div style={{ fontSize: 12, color: '#92400E' }}>
                    Current storage used: <strong>14.2 GB</strong> of 50 GB quota.
                    Estimated {Math.round(retentionDays * 0.16)} GB additional needed for {retentionDays}-day window.
                  </div>
                </div>
              </SectionCard>
              <SectionCard title="Backup & Export">
                <RowToggle label="Automatic Daily Backup" desc="Backup all sensor data to secure cloud storage at 02:00 PKT" value={autoBackup} onChange={setAutoBackup} />
                <RowToggle label="Data Compression" desc="Compress historical data older than 30 days (reduces storage ~60%)" value={compressionEnabled} onChange={setCompressionEnabled} />
                <RowToggle label="Allow Raw Data Export" desc="Operators can export unprocessed sensor readings" value={rawDataExport} onChange={setRawDataExport} />
                <div style={{ paddingTop: 14 }}>
                  <button style={{
                    padding: '8px 16px', borderRadius: 8, border: '1px solid #E2E0DA',
                    background: 'white', color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                  }}>
                    Download Full Backup Now
                  </button>
                </div>
              </SectionCard>
              <SectionCard title="Storage Breakdown">
                {[
                  { label: 'Sensor Readings', gb: 8.4, color: '#1B5FA8' },
                  { label: 'Alert Logs',       gb: 2.1, color: '#F59E0B' },
                  { label: 'Generated Reports', gb: 1.8, color: '#0D7A6F' },
                  { label: 'System Logs',       gb: 1.9, color: '#9E9D96' },
                ].map(({ label, gb, color }) => (
                  <div key={label} style={{ padding: '10px 0', borderBottom: '0.5px solid #F0EEE9' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: '#1A1A18' }}>{label}</span>
                      <span style={{ fontSize: 12, color: '#6B6B64' }}>{gb} GB</span>
                    </div>
                    <div style={{ height: 5, background: '#F0EEE9', borderRadius: 9999, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(gb / 14.2) * 100}%`, background: color, borderRadius: 9999 }} />
                    </div>
                  </div>
                ))}
              </SectionCard>
            </>
          )}

          {activeTab === 'connectivity' && (
            <>
              <SectionCard title="Sensor Network">
                <RowToggle label="Auto-Reconnect" desc="Automatically reconnect to offline sensors within 60 seconds" value={autoReconnect} onChange={setAutoReconnect} />
                <SliderRow label="Poll Interval" desc="How frequently the system fetches new sensor readings" value={pollInterval} min={5} max={60} unit="s" onChange={setPollInterval} />
                <RowToggle label="Offline Mode" desc="Continue operating on cached data when network is unavailable" value={offlineMode} onChange={setOfflineMode} />
              </SectionCard>
              <SectionCard title="Sensor Status Summary">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, paddingTop: 8 }}>
                  {[
                    { label: 'Online', count: 34, color: '#2D7A3A', bg: '#F0FDF4' },
                    { label: 'Offline', count: 3,  color: '#C0392B', bg: '#FEF2F2' },
                    { label: 'Degraded', count: 5, color: '#B45309', bg: '#FFFBEB' },
                  ].map(({ label, count, color, bg }) => (
                    <div key={label} style={{
                      background: bg, borderRadius: 12, padding: '14px 16px', textAlign: 'center',
                    }}>
                      <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 28, color, fontWeight: 400 }}>{count}</div>
                      <div style={{ fontSize: 11, color, marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>
                <button style={{
                  marginTop: 14, padding: '8px 16px', borderRadius: 8,
                  border: '1px solid #E2E0DA', background: 'white',
                  color: '#1A1A18', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  Run Connectivity Diagnostics
                </button>
              </SectionCard>
              <SectionCard title="API & Integrations">
                {[
                  { label: 'KMWA Central API',     status: 'Connected',    url: 'api.kmwa.gov.pk' },
                  { label: 'Weather Feed',          status: 'Connected',    url: 'weather.pmd.gov.pk' },
                  { label: 'SMS Gateway (Telenor)', status: 'Connected',    url: 'sms.telenor.com.pk' },
                  { label: 'GIS Map Service',       status: 'Disconnected', url: 'gis.kmwa.gov.pk' },
                ].map(({ label, status, url }) => (
                  <div key={label} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 0', borderBottom: '0.5px solid #F0EEE9',
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>{label}</div>
                      <div style={{ fontSize: 11, color: '#9E9D96' }}>{url}</div>
                    </div>
                    <span style={{
                      borderRadius: 9999, padding: '2px 9px', fontSize: 11, fontWeight: 500,
                      background: status === 'Connected' ? '#F0FDF4' : '#FEF2F2',
                      color: status === 'Connected' ? '#2D7A3A' : '#C0392B',
                    }}>
                      {status}
                    </span>
                  </div>
                ))}
              </SectionCard>
            </>
          )}

          {activeTab === 'users' && (
            <>
              <SectionCard title="User Management">
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8, paddingBottom: 12 }}>
                  <button style={{
                    padding: '7px 14px', borderRadius: 8, border: 'none',
                    background: '#1B5FA8', color: 'white', fontSize: 13,
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}>
                    + Invite User
                  </button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '0.5px solid #E2E0DA', background: '#FAFAF9' }}>
                      {['User', 'Role', 'Last Active', ''].map(h => (
                        <th key={h} style={{
                          padding: '8px 12px', textAlign: 'left',
                          fontSize: 11, color: '#9E9D96', fontWeight: 500,
                          letterSpacing: '0.04em', textTransform: 'uppercase',
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {USERS.map(user => (
                      <tr key={user.id} style={{ borderBottom: '0.5px solid #F0EEE9' }}>
                        <td style={{ padding: '12px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 32, height: 32, borderRadius: '50%',
                              background: '#E8F0FA', color: '#1B5FA8',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 11, fontWeight: 600, flexShrink: 0,
                            }}>
                              {user.avatar}
                            </div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18' }}>{user.name}</div>
                              <div style={{ fontSize: 11, color: '#9E9D96' }}>{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 12px' }}>
                          <span style={{
                            borderRadius: 9999, padding: '2px 9px', fontSize: 11, fontWeight: 500,
                            ...roleColors[user.role],
                          }}>
                            {user.role}
                          </span>
                        </td>
                        <td style={{ padding: '12px 12px', fontSize: 12, color: '#9E9D96' }}>{user.lastActive}</td>
                        <td style={{ padding: '12px 12px' }}>
                          <button style={{
                            background: 'none', border: 'none', color: '#1B5FA8',
                            fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                          }}>
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </SectionCard>
              <SectionCard title="Role Permissions">
                <div style={{ overflowX: 'auto', paddingTop: 8 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '0.5px solid #E2E0DA' }}>
                        <th style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, color: '#9E9D96', fontWeight: 500 }}>Permission</th>
                        {['Admin', 'Operator', 'Viewer'].map(r => (
                          <th key={r} style={{ padding: '8px 12px', textAlign: 'center', fontSize: 12, color: '#9E9D96', fontWeight: 500 }}>{r}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { perm: 'View Dashboard',       admin: true,  operator: true,  viewer: true  },
                        { perm: 'Acknowledge Alerts',   admin: true,  operator: true,  viewer: false },
                        { perm: 'Export Reports',       admin: true,  operator: true,  viewer: false },
                        { perm: 'Manage Schedules',     admin: true,  operator: false, viewer: false },
                        { perm: 'Edit Thresholds',      admin: true,  operator: false, viewer: false },
                        { perm: 'Manage Users',         admin: true,  operator: false, viewer: false },
                        { perm: 'System Settings',      admin: true,  operator: false, viewer: false },
                      ].map(({ perm, admin, operator, viewer }) => (
                        <tr key={perm} style={{ borderBottom: '0.5px solid #F0EEE9' }}>
                          <td style={{ padding: '9px 12px', fontSize: 13, color: '#1A1A18' }}>{perm}</td>
                          {[admin, operator, viewer].map((has, i) => (
                            <td key={i} style={{ padding: '9px 12px', textAlign: 'center' }}>
                              {has
                                ? <Check size={14} style={{ color: '#2D7A3A' }} />
                                : <span style={{ color: '#D1CFC9', fontSize: 16, lineHeight: 1 }}>—</span>
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </>
          )}

          {activeTab === 'system' && (
            <>
              <SectionCard title="Display Preferences">
                <RowToggle label="Dark Mode" desc="Use dark colour scheme across the dashboard" value={darkMode} onChange={setDarkMode} />
                <RowToggle label="Compact View" desc="Reduce spacing and padding for denser information display" value={compactView} onChange={setCompactView} />
                <div style={{ padding: '14px 0', borderBottom: '0.5px solid #F0EEE9' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 6 }}>Timezone</div>
                  <select style={{
                    padding: '8px 12px', border: '1px solid #E2E0DA', borderRadius: 8,
                    fontSize: 13, fontFamily: 'inherit', background: 'white', color: '#1A1A18',
                    outline: 'none', width: '100%',
                  }} defaultValue={timezone}>
                    <option>{timezone}</option>
                    <option>UTC+0</option>
                    <option>Asia/Dubai (GST, UTC+4)</option>
                  </select>
                </div>
                <div style={{ padding: '14px 0' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', marginBottom: 6 }}>Language</div>
                  <select style={{
                    padding: '8px 12px', border: '1px solid #E2E0DA', borderRadius: 8,
                    fontSize: 13, fontFamily: 'inherit', background: 'white', color: '#1A1A18',
                    outline: 'none', width: '100%',
                  }} defaultValue={language}>
                    <option>English</option>
                    <option>اردو (Urdu)</option>
                  </select>
                </div>
              </SectionCard>
              <SectionCard title="System Information">
                {[
                  { label: 'Version',         value: 'AquaWatch v2.4.1' },
                  { label: 'Last Deployment', value: '8 June 2026' },
                  { label: 'Environment',     value: 'Production' },
                  { label: 'Database',        value: 'PostgreSQL 15.3' },
                  { label: 'Server Region',   value: 'Karachi DC-1' },
                  { label: 'Uptime',          value: '99.97% (30d)' },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 0', borderBottom: '0.5px solid #F0EEE9',
                  }}>
                    <span style={{ fontSize: 12, color: '#9E9D96' }}>{label}</span>
                    <span style={{ fontSize: 13, color: '#1A1A18', fontWeight: 500 }}>{value}</span>
                  </div>
                ))}
              </SectionCard>
              <SectionCard title="Danger Zone">
                <div style={{ paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{
                    padding: '12px 16px', background: '#FEF2F2', borderRadius: 10,
                    border: '1px solid #FECACA', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#C0392B' }}>Clear All Alert History</div>
                      <div style={{ fontSize: 11, color: '#9E9D96', marginTop: 2 }}>Permanently deletes all past alerts. Cannot be undone.</div>
                    </div>
                    <button style={{
                      padding: '6px 14px', borderRadius: 7, border: '1px solid #C0392B',
                      background: 'white', color: '#C0392B', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      Clear
                    </button>
                  </div>
                  <div style={{
                    padding: '12px 16px', background: '#FEF2F2', borderRadius: 10,
                    border: '1px solid #FECACA', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#C0392B' }}>Reset to Factory Defaults</div>
                      <div style={{ fontSize: 11, color: '#9E9D96', marginTop: 2 }}>Resets all thresholds and preferences. Users are not affected.</div>
                    </div>
                    <button style={{
                      padding: '6px 14px', borderRadius: 7, border: '1px solid #C0392B',
                      background: 'white', color: '#C0392B', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                      Reset
                    </button>
                  </div>
                </div>
              </SectionCard>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
