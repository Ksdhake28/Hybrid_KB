const API_BASE_URL = 'http://localhost:4000'; // Make sure this matches your backend port

export const api = {
    checkHealth: async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/health`);
            return res.ok;
        } catch (e) {
            return false;
        }
    },

    saveConfig: async (config: any) => {
        const res = await fetch(`${API_BASE_URL}/config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });
        if (!res.ok) throw new Error('Failed to save config');
        return res.json();
    },

    uploadFiles: async (files: File[], config?: any) => {
        const formData = new FormData();

        // IMPORTANT: Append config BEFORE files so backend reads it first
        if (config) {
            formData.append('config', JSON.stringify(config));
        }

        files.forEach(file => {
            formData.append('file', file);
        });

        const res = await fetch(`${API_BASE_URL}/ingest`, {
            method: 'POST',
            body: formData
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: 'Upload failed' }));
            throw new Error(err.error || 'Upload failed');
        }
        return res.json();
    },

    runBenchmark: async (strategy: string, question?: string) => {
        const res = await fetch(`${API_BASE_URL}/benchmark/${strategy}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: question || '' })
        });
        if (!res.ok) throw new Error('Benchmark failed');
        return res.json();
    },

    queryKnowledge: async (question: string, mode: string = 'hybrid') => {
        const params = new URLSearchParams({ question, mode });
        const res = await fetch(`${API_BASE_URL}/query?${params.toString()}`);
        if (!res.ok) throw new Error('Query failed');
        return res.json();
    },

    generateReport: async (reportData: any) => {
        const res = await fetch(`${API_BASE_URL}/report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reportData)
        });
        if (!res.ok) throw new Error('Report generation failed');
        return res.blob();
    }
};
