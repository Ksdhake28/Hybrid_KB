'use client';

import React, { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { api } from '../lib/api';

// Using a simplified version for the demo since we might not have all backend types
interface UploadTabProps {
    onLog: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const UploadTab: React.FC<UploadTabProps> = ({ onLog }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [strategy, setStrategy] = useState<string>('auto');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(Array.from(e.target.files));
        }
    };

    const handleFiles = (newFiles: File[]) => {
        setFiles(prev => [...prev, ...newFiles]);
        onLog(`Added ${newFiles.length} file(s) to upload queue`, 'success');
    };

    const removeFile = (index: number) => {
        const fileName = files[index].name;
        setFiles(prev => prev.filter((_, i) => i !== index));
        onLog(`Removed ${fileName}`, 'warning');
    };

    const clearFiles = () => {
        setFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onLog('Cleared all files', 'warning');
    };

    const processFiles = async () => {
        setIsProcessing(true);
        onLog(`Starting file processing pipeline (Strategy: ${strategy})...`, 'info');

        try {
            const config = strategy !== 'auto' ? { storageStrategy: strategy } : undefined;
            const response = await api.uploadFiles(files, config);
            onLog(`✓ Backend processing complete.`, 'success');

            // Log details from backend response
            if (response.files && Array.isArray(response.files)) {
                response.files.forEach((f: any) => {
                    const params = [];
                    if (f.outcomes.promptInjected) params.push('System Prompt');
                    if (f.outcomes.native) params.push('Native KB');
                    if (f.outcomes.custom) params.push('Vector DB');

                    onLog(`📄 ${f.filename}: Routed to [${params.join(', ')}]`, 'info');

                    // Log chunking metrics
                    if (f.chunkingMetrics) {
                        const cm = f.chunkingMetrics;
                        onLog(`   📊 Chunks: ${cm.totalChunks} | Avg: ${cm.avgChunkSize} chars | Min: ${cm.minChunkSize} | Max: ${cm.maxChunkSize} | ~${cm.estimatedTokens} tokens`, 'info');
                    }

                    // Log route reason
                    if (f.route?.reason && typeof f.route.reason === 'object') {
                        onLog(`   🧠 Heuristic: dense=${f.route.reason.dense}, tabley=${f.route.reason.tabley}, withinLimit=${f.route.reason.withinLimit}`, 'info');
                    } else if (f.route?.reason) {
                        onLog(`   🧠 Route: ${f.route.reason}`, 'info');
                    }
                });
            }
        } catch (error) {
            onLog(`✗ Error: ${error}`, 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    const onDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(true);
    };

    const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(false);
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files) {
            handleFiles(Array.from(e.dataTransfer.files));
        }
    };

    return (
        <div id="upload-tab" className="tab-content active">
            <div className="card">
                <h2 className="card-title">File Ingestion Pipeline</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Upload documents to test different knowledge injection strategies. The system will analyze and route data based on your configuration.
                </p>

                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="card-label">Ingestion Strategy</label>
                    <select
                        className="form-control"
                        value={strategy}
                        onChange={(e) => setStrategy(e.target.value)}
                        style={{ maxWidth: '300px' }}
                    >
                        <option value="auto">Auto (Hybrid Heuristic)</option>
                        <option value="native">Native KB Only</option>
                        <option value="prompt">System Prompt Only</option>
                        <option value="custom">Vector DB Only</option>
                    </select>
                </div>

                <div
                    className={`upload-zone ${dragOver ? 'dragover' : ''}`}
                    id="uploadZone"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                >
                    <div className="upload-icon">📄</div>
                    <div className="upload-text">Drop files here or click to browse</div>
                    <div className="upload-subtext">Supports: PDF, TXT, MD, DOCX, JSON, CSV</div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden-input"
                        multiple
                        accept=".pdf,.txt,.md,.docx,.json,.csv"
                        onChange={handleFileChange}
                    />
                </div>

                {files.length > 0 && (
                    <div id="fileListContainer" style={{ marginTop: '2rem' }}>
                        <label className="card-label">Uploaded Files</label>
                        <ul className="file-list">
                            {files.map((file, index) => (
                                <li key={`${file.name}-${index}`} className="file-item">
                                    <div className="file-info">
                                        <span className="file-icon">📄</span>
                                        <div className="file-details">
                                            <span className="file-name">{file.name}</span>
                                            <span className="file-meta">{formatFileSize(file.size)} • {file.type || 'Unknown type'}</span>
                                        </div>
                                    </div>
                                    <div className="file-actions">
                                        <button className="icon-btn" onClick={(e) => { e.stopPropagation(); removeFile(index); }}>✕</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn btn-primary"
                        id="processBtn"
                        disabled={files.length === 0 || isProcessing}
                        onClick={processFiles}
                    >
                        {isProcessing ? (
                            <>
                                <span className="loading"></span> <span>Processing...</span>
                            </>
                        ) : (
                            <span>Process Files</span>
                        )}
                    </button>
                    <button
                        className="btn btn-secondary"
                        id="clearBtn"
                        disabled={files.length === 0 || isProcessing}
                        onClick={clearFiles}
                    >
                        <span>Clear All</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadTab;
