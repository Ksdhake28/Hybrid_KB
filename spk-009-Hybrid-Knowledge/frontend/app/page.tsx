'use client';

import React, { useState } from 'react';
import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import UploadTab from './components/UploadTab';
import ConfigureTab from './components/ConfigureTab';
import BenchmarkTab from './components/BenchmarkTab';


export default function Home() {
  const [activeTab, setActiveTab] = useState('upload');
  const [logs, setLogs] = useState<{ message: string, type: 'success' | 'error' | 'warning' | 'info', timestamp: string }[]>([
    { message: 'System initialized. Awaiting file upload...', type: 'info', timestamp: new Date().toLocaleTimeString() }
  ]);

  const addLog = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setLogs(prev => [...prev, {
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  return (
    <div className="container">
      <Header />

      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'upload' && <UploadTab onLog={addLog} />}
      {activeTab === 'configure' && <ConfigureTab onLog={addLog} />}
      {activeTab === 'benchmark' && <BenchmarkTab onLog={addLog} />}


      <div className="card">
        <h2 className="card-title">Processing Console</h2>
        <div className="console" id="console">
          {logs.map((log, index) => (
            <div key={index} className="console-line">
              <span className="console-timestamp">[{log.timestamp}]</span>
              <span className={`console-message ${log.type}`}>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}