import React, { useEffect, useState } from 'react';
import TopBar from '../components/layout/TopBar';
import StatCard from '../components/cards/StatCard';
import DetectionPanel from '../components/detection/DetectionPanel';
import MapView from './MapView';
import useDetection from '../hooks/useDetection';
import { getDashboardStats } from '../api/detectionApi';
import { getCameras } from '../api/cameraApi';
import { formatCount } from '../utils/formatters';

function Dashboard() {
  const detection = useDetection();
  const [stats, setStats] = useState({
    total: 0,
    cars: 0,
    motorcycles: 0,
    trucksBuses: 0,
    today: 0,
  });
  const [cameras, setCameras] = useState([]);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'map'
  const [focusedCameraId] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      }
    };

    fetchStats();
    const interval = detection.isDetecting ? setInterval(fetchStats, 3000) : null;
    return () => interval && clearInterval(interval);
  }, [detection.isDetecting]);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const res = await getCameras();
        setCameras(res.data);
      } catch (err) {
        console.error('Failed to load cameras:', err);
      }
    };
    fetchCameras();
  }, []);

  return (
    <div className="console-shell">
      <TopBar
        isDetecting={detection.isDetecting}
        currentView={currentView}
        onNavigate={setCurrentView}
      />

      {currentView === 'map' ? (
        <MapView cameras={cameras} focusedCameraId={focusedCameraId} />
      ) : (
        <main className="console-main">
          {detection.error && (
            <div
              className="panel"
              style={{ padding: '10px 16px', borderLeft: '2px solid var(--accent-red)', fontSize: 12 }}
            >
              {detection.error}
            </div>
          )}

          <div className="stat-row">
            <StatCard label="Total Vehicles" value={formatCount(stats.total)} accent="var(--accent-amber)" />
            <StatCard label="Cars" value={formatCount(stats.cars)} accent="var(--vt-car)" />
            <StatCard label="Motorcycles" value={formatCount(stats.motorcycles)} accent="var(--vt-motorcycle)" />
            <StatCard label="Trucks / Buses" value={formatCount(stats.trucksBuses)} accent="var(--vt-truck)" />
            <StatCard label="Today's Detections" value={formatCount(stats.today)} accent="var(--accent-green)" />
          </div>

          <div className="console-grid">
            <DetectionPanel
              streamUrl={detection.streamUrl}
              isDetecting={detection.isDetecting}
              fps={detection.fps}
              onStart={detection.start}
              onStop={detection.stop}
              onSourceChange={detection.handleSourceChange}
            />
          </div>
        </main>
      )}
    </div>
  );
}

export default Dashboard;