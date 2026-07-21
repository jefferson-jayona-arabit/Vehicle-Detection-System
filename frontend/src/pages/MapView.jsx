import React from 'react';
import CameraMapPanel from '../components/map/CameraMapPanel';

function MapView({ cameras, focusedCameraId }) {
  return (
    <div
      style={{
        position: 'relative',
        zIndex: 0,               // explicitly below TopBar's 1100
        height: 'calc(100vh - 64px)',
        padding: 0,
      }}
    >
      <CameraMapPanel
        cameras={cameras}
        focusedCameraId={focusedCameraId}
        fullHeight
      />
    </div>
  );
}

export default MapView;