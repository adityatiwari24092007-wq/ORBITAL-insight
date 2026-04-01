import React from 'react';
import { useSimStore } from '../../store/useSimStore';
import { useSelectionStore } from '../../store/useSelectionStore';
import { Play, Pause, FastForward } from 'lucide-react';

export function TopBar() {
  const timestamp = useSimStore((state) => state.timestamp);
  const isConnected = useSimStore((state) => state.isConnected);
  const activeCDMs = useSimStore((state) => state.activeCDMs);
  const isSimulating = useSimStore((state) => state.isSimulating);
  const timeScale = useSimStore((state) => state.timeScale);
  const viewMode = useSelectionStore((state) => state.viewMode);
  const setViewMode = useSelectionStore((state) => state.setViewMode);

  const time = new Date(timestamp);
  const timeString = time.toISOString().replace('T', ' ').substring(0, 19) + 'Z';

  const handleControl = async (action: 'play' | 'pause' | 'fast_forward') => {
    try {
      await fetch('/api/simulate/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
    } catch (e) {
      console.error('Failed to control simulation', e);
    }
  };

  return (
    <>
      {/* Win2K menu bar */}
      <div
        className="win-menubar shrink-0"
        style={{ height: '20px', background: '#d4d0c8', borderBottom: '1px solid #808080' }}
      >
        <span className="win-menu-item">File</span>
        <span className="win-menu-item">View</span>
        <span className="win-menu-item">Simulation</span>
        <span className="win-menu-item">Satellite</span>
        <span className="win-menu-item">Help</span>
      </div>

      {/* Win2K toolbar */}
      <div
        className="shrink-0 flex items-center gap-1 px-2"
        style={{
          height: '32px',
          background: '#d4d0c8',
          borderBottom: '1px solid #808080',
          boxShadow: 'inset 0 -1px 0 #ffffff',
        }}
      >
        {/* Logo text */}
        <span
          style={{
            fontFamily: '"Tahoma", Arial, sans-serif',
            fontSize: '12px',
            fontWeight: 'bold',
            color: '#000080',
            marginRight: '4px',
          }}
        >
          ORBITAL<span style={{ color: '#000000' }}>INSIGHT</span>
        </span>

        <div className="win-separator" />

        {/* Simulation controls */}
        <button
          className={`win-btn${!isSimulating ? ' win-btn-active' : ''}`}
          onClick={() => handleControl('pause')}
          title="Pause"
        >
          <Pause size={12} />
        </button>
        <button
          className={`win-btn${isSimulating && timeScale === 10 ? ' win-btn-active' : ''}`}
          onClick={() => handleControl('play')}
          title="Play (1x)"
        >
          <Play size={12} />
        </button>
        <button
          className={`win-btn${isSimulating && timeScale === 100 ? ' win-btn-active' : ''}`}
          onClick={() => handleControl('fast_forward')}
          title="Fast Forward (10x)"
        >
          <FastForward size={12} />
        </button>

        <div className="win-separator" />

        {/* View toggle */}
        <button
          className={`win-btn${viewMode === '3D' ? ' win-btn-active' : ''}`}
          onClick={() => setViewMode('3D')}
        >
          3D Globe
        </button>
        <button
          className={`win-btn${viewMode === '2D' ? ' win-btn-active' : ''}`}
          onClick={() => setViewMode('2D')}
        >
          2D Map
        </button>

        <div className="win-separator" />

        {/* Timestamp */}
        <div
          className="win-inset flex items-center px-2"
          style={{ height: '22px', fontSize: '11px', fontFamily: '"Courier New", monospace', background: '#ffffff', minWidth: '180px' }}
        >
          {timeString}
        </div>

        {/* Status chips */}
        <div className="flex items-center gap-2 ml-2">
          {activeCDMs.length > 0 ? (
            <div
              className="win-inset flex items-center gap-1.5 px-2"
              style={{ height: '22px', fontSize: '11px', color: '#cc6600', background: '#fffbe0', border: '1px solid #808080' }}
            >
              <span
                className="win-led"
                style={{ background: '#ffaa00', animation: 'pulse 1s infinite' }}
              />
              ⚠ {activeCDMs.length} CDM Warning{activeCDMs.length !== 1 ? 's' : ''}
            </div>
          ) : (
            <div
              className="win-inset flex items-center gap-1.5 px-2"
              style={{ height: '22px', fontSize: '11px', color: '#007700', background: '#f0fff0', border: '1px solid #808080' }}
            >
              <span className="win-led" style={{ background: '#00bb00' }} />
              System Nominal
            </div>
          )}

          <div
            className="win-inset flex items-center gap-1.5 px-2"
            style={{
              height: '22px',
              fontSize: '11px',
              color: isConnected ? '#000080' : '#cc0000',
              background: isConnected ? '#f0f0ff' : '#fff0f0',
              border: '1px solid #808080',
            }}
          >
            <span
              className="win-led"
              style={{ background: isConnected ? '#0000cc' : '#cc0000' }}
            />
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
        </div>
      </div>
    </>
  );
}
