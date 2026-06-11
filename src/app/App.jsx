import { useState } from 'react';
import { Sidebar } from './components/Sidebar.jsx';
import { OverviewScreen } from './components/OverviewScreen.jsx';
import { NalaDetailScreen } from './components/NalaDetailScreen.jsx';
import { MapViewScreen } from './components/MapViewScreen.jsx';
import { NalaMonitorScreen } from './components/NalaMonitorScreen.jsx';
import { WaterMetersScreen } from './components/WaterMetersScreen.jsx';
import { AlertsScreen } from './components/AlertsScreen.jsx';
import { ReportsScreen } from './components/ReportsScreen.jsx';
import { SettingsScreen } from './components/SettingsScreen.jsx';

function PlaceholderScreen({ name }) {
  const titles = {
    'nala-monitor':  'Nala Monitor',
    'water-meters':  'Water Meters',
    'alerts':        'Alerts',
    'reports':       'Reports',
    'settings':      'Settings',
  };
  return (
    <div style={{ padding: '32px 28px', fontFamily: "'Inter', sans-serif" }}>
      <h1 style={{
        fontFamily: "'DM Serif Display', serif",
        fontSize: 26,
        color: '#1A1A18',
        fontWeight: 400,
        margin: 0,
        lineHeight: 1.2,
      }}>
        {titles[name] ?? name}
      </h1>
      <p style={{ fontSize: 13, color: '#6B6B64', marginTop: 8 }}>
        This section is coming soon.
      </p>
    </div>
  );
}

export default function App() {
  const [navScreen, setNavScreen] = useState('overview');
  const [selectedNalaId, setSelectedNalaId] = useState(null);

  const isOnDetail = selectedNalaId !== null;
  const activeNav = isOnDetail ? 'nala-monitor' : navScreen;

  const handleViewNala = (id) => setSelectedNalaId(id);
  const handleBack = () => setSelectedNalaId(null);
  const handleNav = (screen) => {
    setNavScreen(screen);
    setSelectedNalaId(null);
  };

  const isMapView = !isOnDetail && navScreen === 'map-view';

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: '#F7F6F3',
      fontFamily: "'Inter', sans-serif",
      overflow: 'hidden',
    }}>
      <Sidebar activeNav={activeNav} onNavigate={handleNav} />

      <main style={{
        flex: 1,
        overflow: isMapView ? 'hidden' : 'auto',
        background: '#F7F6F3',
        minWidth: 0,
      }}>
        {isOnDetail ? (
          <NalaDetailScreen nalaId={selectedNalaId} onBack={handleBack} />
        ) : navScreen === 'overview' ? (
          <OverviewScreen onViewNala={handleViewNala} />
        ) : navScreen === 'nala-monitor' ? (
          <NalaMonitorScreen onViewNala={handleViewNala} />
        ) : navScreen === 'water-meters' ? (
          <WaterMetersScreen />
        ) : navScreen === 'alerts' ? (
          <AlertsScreen />
        ) : navScreen === 'map-view' ? (
          <MapViewScreen onViewNala={handleViewNala} />
        ) : navScreen === 'reports' ? (
          <ReportsScreen />
        ) : navScreen === 'settings' ? (
          <SettingsScreen />
        ) : (
          <PlaceholderScreen name={navScreen} />
        )}
      </main>
    </div>
  );
}
