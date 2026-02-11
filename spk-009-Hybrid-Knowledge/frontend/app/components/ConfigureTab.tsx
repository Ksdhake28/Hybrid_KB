'use client';

import React, { FormEvent, useState } from 'react';
import { api } from '../lib/api';

interface ConfigureTabProps {
    onLog: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const ConfigureTab: React.FC<ConfigureTabProps> = ({ onLog }) => {
    const [config, setConfig] = useState({
        storageStrategy: 'hybrid',
        promptThreshold: 8000,
        chunkSize: 1200,
        chunkOverlap: 200,
        testScenario: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setConfig(prev => ({
            ...prev,
            [id]: ['promptThreshold', 'chunkSize', 'chunkOverlap'].includes(id) ? parseInt(value) : value
        }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            await api.saveConfig(config);
            onLog('Configuration saved to backend successfully', 'success');
            alert('Configuration saved!');
        } catch (error) {
            onLog(`Error saving config: ${error}`, 'error');
        }
    };

    return (
        <div id="configure-tab" className="tab-content active">
            <div className="card">
                <h2 className="card-title">Knowledge Routing Configuration</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Configure how the Brain routes uploaded files between System Prompt injection, ElevenLabs Native KB, and the Custom Vector Store.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Storage Strategy</label>
                        <select
                            className="form-select"
                            id="storageStrategy"
                            value={config.storageStrategy}
                            onChange={handleChange}
                        >
                            <option value="hybrid">Hybrid (Auto-route via heuristics)</option>
                            <option value="native">Native ElevenLabs KB Only</option>
                            <option value="custom">Custom Vector Store Only (In-Memory)</option>
                            <option value="prompt">System Prompt Injection Only</option>
                        </select>
                        <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.5rem' }}>
                            Hybrid uses file size, density, and table detection to auto-route.
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Prompt Injection Threshold (Tokens)</label>
                        <input
                            type="number"
                            className="form-input"
                            id="promptThreshold"
                            value={config.promptThreshold}
                            onChange={handleChange}
                            min="1000" max="50000" step="1000"
                        />
                        <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.5rem' }}>
                            In hybrid mode, files under this token count are candidates for direct prompt injection.
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Chunk Size (Characters)</label>
                        <input
                            type="number"
                            className="form-input"
                            id="chunkSize"
                            value={config.chunkSize}
                            onChange={handleChange}
                            min="100" max="5000" step="100"
                        />
                        <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.5rem' }}>
                            Maximum characters per chunk when splitting documents for the vector store.
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Chunk Overlap (Characters)</label>
                        <input
                            type="number"
                            className="form-input"
                            id="chunkOverlap"
                            value={config.chunkOverlap}
                            onChange={handleChange}
                            min="0" max="1000" step="50"
                        />
                        <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.5rem' }}>
                            Overlap between consecutive chunks to preserve context at boundaries.
                        </small>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Notes / Test Scenario</label>
                        <textarea
                            className="form-textarea"
                            id="testScenario"
                            value={config.testScenario}
                            onChange={handleChange}
                            placeholder="Describe your test scenario or hypothesis..."
                        ></textarea>
                    </div>

                    <button type="submit" className="btn btn-primary">
                        <span>Save Configuration</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ConfigureTab;
