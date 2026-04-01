import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSimStore } from '../store/useSimStore';
import { toast } from 'sonner';

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null);
  const updateState = useSimStore((state) => state.updateState);
  const setConnected = useSimStore((state) => state.setConnected);
  const prevCDMsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // In production, connect to the same host
    // In development, Vite proxies API but socket.io needs the right URL
    // @ts-ignore
    const url = import.meta.env.VITE_APP_URL || window.location.origin;
    
    socketRef.current = io(url, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      console.log('Connected to simulation server');
      setConnected(true);
      toast.success('Telemetry link established');
    });

    socketRef.current.on('disconnect', () => {
      console.log('Disconnected from simulation server');
      setConnected(false);
      toast.error('Telemetry link lost');
    });

    socketRef.current.on('state_update', (data) => {
      updateState({
        timestamp: data.timestamp,
        satellites: data.satellites,
        debris: data.debris,
        activeCDMs: data.activeCDMs,
        metrics: data.metrics,
        isSimulating: data.isSimulating,
        timeScale: data.timeScale,
      });

      // Check for new CDMs
      if (data.activeCDMs) {
        const currentCDMIds = new Set<string>(data.activeCDMs.map((c: any) => c.id));
        data.activeCDMs.forEach((cdm: any) => {
          if (!prevCDMsRef.current.has(cdm.id)) {
            if (cdm.riskLevel === 'CRITICAL' || cdm.riskLevel === 'COLLISION') {
              toast.error(`CRITICAL: Conjunction detected for ${cdm.satelliteId}`);
            } else {
              toast.warning(`WARNING: Conjunction detected for ${cdm.satelliteId}`);
            }
          }
        });
        prevCDMsRef.current = currentCDMIds;
      }
    });

    socketRef.current.on('sim_status', (data) => {
      updateState({
        isSimulating: data.isSimulating,
        timeScale: data.timeScale,
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [updateState, setConnected]);

  return socketRef.current;
}
