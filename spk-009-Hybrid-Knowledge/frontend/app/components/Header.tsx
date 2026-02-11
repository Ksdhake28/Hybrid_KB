'use client';

import React, { useState, useEffect } from 'react';

const Header = () => {
    const [backendStatus, setBackendStatus] = useState<'CHECKING' | 'CONNECTED' | 'OFFLINE'>('CHECKING');

    useEffect(() => {
        const checkStatus = async () => {
            try {
                // In a real app, this would be an env var
                const API_BASE_URL = 'http://localhost:4000';
                const response = await fetch(`${API_BASE_URL}/health`);
                if (response.ok) {
                    setBackendStatus('CONNECTED');
                } else {
                    setBackendStatus('OFFLINE');
                }
            } catch (error) {
                setBackendStatus('OFFLINE');
            }
        };

        checkStatus();
        // constant poll or just once? Original script did it on load.
    }, []);

    return (
        <header className="header">
            <p className="header-subtitle">ElevenLabs Hybrid Knowledge Pipeline</p>
            <div className="status-bar">
                <div className="status-item">
                    <span className="status-dot"></span>
                    <span>SYSTEM ONLINE</span>
                </div>
                <div className="status-item">
                    <span>STATUS: <strong style={{ color: 'var(--warning)' }}>PROPOSED</strong></span>
                </div>
                <div className="status-item">
                    <span>BACKEND: <strong style={{
                        color: backendStatus === 'CONNECTED' ? 'var(--success)' :
                            backendStatus === 'OFFLINE' ? 'var(--error)' : 'inherit'
                    }}>
                        {backendStatus === 'CHECKING' ? 'CHECKING...' : backendStatus}
                    </strong></span>
                </div>
            </div>
            <h1 className="header-title">HYBRID KNOWLEDGE INJECTION</h1>
        </header>
    );
};

export default Header;
