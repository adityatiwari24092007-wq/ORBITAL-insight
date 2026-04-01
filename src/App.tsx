import React from 'react';
import { Dashboard } from './components/layout/Dashboard';
import { useWebSocket } from './hooks/useWebSocket';
import { Toaster } from 'sonner';

export default function App() {
  useWebSocket();

  return (
    <div className="w-screen h-screen overflow-hidden">
      <Dashboard />
      <Toaster theme="light" position="bottom-right" />
    </div>
  );
}
