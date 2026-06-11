import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { OverviewScreen } from './components/OverviewScreen';
import { NalaDetailScreen } from './components/NalaDetailScreen';
import { MapViewScreen } from './components/MapViewScreen';
import { NalaMonitorScreen } from './components/NalaMonitorScreen';
import { WaterMetersScreen } from './components/WaterMetersScreen';
import { AlertsScreen } from './components/AlertsScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import type { NavScreen } from './data';

function PlaceholderScreen({ name }: { name: string }) {
  const titles: Record<string, string> = {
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
  const [navScreen, setNavScreen] = useState<NavScreen>('overview');
  const [selectedNalaId, setSelectedNalaId] = useState<number | null>(null);

  const isOnDetail = selectedNalaId !== null;
  const activeNav: NavScreen = isOnDetail ? 'nala-monitor' : navScreen;

  const handleViewNala = (id: number) => setSelectedNalaId(id);
  const handleBack = () => setSelectedNalaId(null);
  const handleNav = (screen: NavScreen) => {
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
          <NalaDetailScreen nalaId={selectedNalaId!} onBack={handleBack} />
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
