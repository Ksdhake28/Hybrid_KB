'use client';

import React, { useState } from 'react';
import { api } from '../lib/api';

interface BenchmarkTabProps {
    onLog: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

const BenchmarkTab: React.FC<BenchmarkTabProps> = ({ onLog }) => {
    const [metrics, setMetrics] = useState<Record<string, any>>({
        native: null,
        custom: null,
        hybrid: null
    });

    const [loading, setLoading] = useState<string | null>(null);
    const [queryQuestion, setQueryQuestion] = useState('');
    const [queryMode, setQueryMode] = useState('hybrid');
    const [queryResult, setQueryResult] = useState<any>(null);
    const [queryLoading, setQueryLoading] = useState(false);

    const runBenchmark = async (strategy: 'native' | 'custom' | 'hybrid') => {
        setLoading(strategy);
        onLog(`Running benchmark for ${strategy}...`, 'info');

        try {
            const result = await api.runBenchmark(strategy);
            setMetrics(prev => ({
                ...prev,
                [strategy]: result
            }));
            onLog(`✓ ${strategy} — Latency: ${result.latency}ms`, 'success');
        } catch (error) {
            onLog(`✗ ${strategy} error: ${error}`, 'error');
        } finally {
            setLoading(null);
        }
    };

    const runQuery = async () => {
        if (!queryQuestion.trim()) {
            alert('Please enter a question');
            return;
        }
        setQueryLoading(true);
        onLog(`Querying (${queryMode}): "${queryQuestion}"`, 'info');

        try {
            const start = Date.now();
            const result = await api.queryKnowledge(queryQuestion, queryMode);
            const elapsed = Date.now() - start;
            setQueryResult(result);
            onLog(`✓ Query returned ${result.contexts?.length || 0} context(s) in ${elapsed}ms`, 'success');
        } catch (error) {
            onLog(`✗ Query error: ${error}`, 'error');
        } finally {
            setQueryLoading(false);
        }
    };

    const strategyDescriptions: Record<string, string> = {
        native: 'ElevenLabs KB health-check round-trip.',
        custom: 'In-memory bag-of-words vector query.',
        hybrid: 'Prompt cache + vector retrieval combined.'
    };

    return (
        <div id="benchmark-tab" className="tab-content active">
            {/* --- Strategy Benchmarks --- */}
            <div className="card">
                <h2 className="card-title">Strategy Benchmarks</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Test latency and connectivity for each storage strategy.
                </p>

                <div className="strategy-grid">
                    {(['native', 'custom', 'hybrid'] as const).map(strategy => (
                        <div key={strategy} className="strategy-card">
                            <h3>{strategy === 'native' ? 'Native RAG' : strategy === 'custom' ? 'Custom RAG' : 'Hybrid'}</h3>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.85rem' }}>
                                {strategyDescriptions[strategy]}
                            </p>
                            <div className="strategy-metrics">
                                <div className="metric">
                                    <span className="metric-label">Latency</span>
                                    <span className="metric-value">
                                        {metrics[strategy] ? `${metrics[strategy].latency}ms` : '--'}
                                    </span>
                                </div>
                                {strategy === 'native' && metrics[strategy] && (
                                    <div className="metric">
                                        <span className="metric-label">Connected</span>
                                        <span className="metric-value" style={{ color: metrics[strategy].connected ? 'var(--success)' : 'var(--error)' }}>
                                            {metrics[strategy].connected ? '✅ Yes' : '❌ No'}
                                        </span>
                                    </div>
                                )}
                                {strategy === 'custom' && metrics[strategy] && (
                                    <>
                                        <div className="metric">
                                            <span className="metric-label">Results</span>
                                            <span className="metric-value">{metrics[strategy].resultsCount}</span>
                                        </div>
                                        <div className="metric">
                                            <span className="metric-label">Top Score</span>
                                            <span className="metric-value">{metrics[strategy].topScore}</span>
                                        </div>
                                    </>
                                )}
                                {strategy === 'hybrid' && metrics[strategy] && (
                                    <>
                                        <div className="metric">
                                            <span className="metric-label">Prompt Cache</span>
                                            <span className="metric-value">{metrics[strategy].promptCacheChars} chars</span>
                                        </div>
                                        <div className="metric">
                                            <span className="metric-label">Vector Results</span>
                                            <span className="metric-value">{metrics[strategy].customResultsCount}</span>
                                        </div>
                                    </>
                                )}
                            </div>
                            {metrics[strategy]?.note && (
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.5rem', fontStyle: 'italic' }}>
                                    {metrics[strategy].note}
                                </p>
                            )}
                            <button
                                className="btn btn-secondary"
                                style={{ width: '100%', marginTop: '1rem' }}
                                onClick={() => runBenchmark(strategy)}
                                disabled={loading === strategy}
                            >
                                {loading === strategy ? (
                                    <><span className="loading"></span> <span>Testing...</span></>
                                ) : (
                                    <span>Run Test</span>
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* --- Knowledge Query --- */}
            <div className="card">
                <h2 className="card-title">Query Knowledge Stores</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Ask questions against your uploaded documents. The system retrieves relevant context from the selected store.
                </p>

                <div className="form-group">
                    <label className="form-label">Question</label>
                    <input
                        type="text"
                        className="form-input"
                        value={queryQuestion}
                        onChange={(e) => setQueryQuestion(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && runQuery()}
                        placeholder="e.g., What is the password rotation policy?"
                    />
                </div>

                <div className="form-group" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                        <label className="form-label">Retrieval Mode</label>
                        <select
                            className="form-select"
                            value={queryMode}
                            onChange={(e) => setQueryMode(e.target.value)}
                        >
                            <option value="hybrid">Hybrid (Prompt + Vector)</option>
                            <option value="custom">Custom Vector Store</option>
                            <option value="native">Native KB</option>
                        </select>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={runQuery}
                        disabled={queryLoading}
                        style={{ whiteSpace: 'nowrap' }}
                    >
                        {queryLoading ? (
                            <><span className="loading"></span> <span>Searching...</span></>
                        ) : (
                            <span>🔍 Search</span>
                        )}
                    </button>
                </div>

                {queryResult && (
                    <div style={{ marginTop: '2rem' }}>
                        <label className="card-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                            Results ({queryResult.mode}) — {queryResult.contexts?.length || 0} context(s) retrieved
                            {queryResult.constraintsChars !== undefined && ` | Prompt: ${queryResult.constraintsChars} chars`}
                        </label>

                        {/* Show answer/synthesis */}
                        <div style={{
                            background: 'var(--bg-tertiary, #1a1a2e)',
                            borderRadius: '8px',
                            padding: '1rem',
                            marginBottom: '1rem',
                            whiteSpace: 'pre-wrap',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem',
                            maxHeight: '300px',
                            overflow: 'auto',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border, #333)'
                        }}>
                            {queryResult.answer || 'No answer returned.'}
                        </div>

                        {/* Show individual contexts */}
                        {queryResult.contexts && queryResult.contexts.length > 0 && (
                            <div>
                                <label className="card-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                                    Retrieved Chunks
                                </label>
                                {queryResult.contexts.map((ctx: any, i: number) => (
                                    <div key={i} style={{
                                        background: 'var(--bg-secondary, #16213e)',
                                        borderRadius: '6px',
                                        padding: '0.75rem',
                                        marginBottom: '0.5rem',
                                        border: '1px solid var(--border, #333)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
                                                #{i + 1} {ctx.filename || 'chunk'}
                                            </span>
                                            {ctx.score !== undefined && (
                                                <span style={{
                                                    color: ctx.score > 0.3 ? 'var(--success)' : ctx.score > 0.1 ? 'var(--warning)' : 'var(--text-secondary)',
                                                    fontSize: '0.8rem'
                                                }}>
                                                    Score: {ctx.score.toFixed(4)}
                                                </span>
                                            )}
                                        </div>
                                        <div style={{
                                            fontSize: '0.8rem',
                                            color: 'var(--text-secondary)',
                                            whiteSpace: 'pre-wrap',
                                            maxHeight: '120px',
                                            overflow: 'auto'
                                        }}>
                                            {ctx.content?.substring(0, 500)}{ctx.content?.length > 500 ? '...' : ''}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BenchmarkTab;
