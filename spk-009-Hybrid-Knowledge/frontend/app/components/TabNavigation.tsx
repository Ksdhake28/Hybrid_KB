'use client';

import React from 'react';

interface TabNavigationProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'upload', label: '01_UPLOAD' },
        { id: 'configure', label: '02_CONFIGURE' },
        { id: 'benchmark', label: '03_BENCHMARK' },
    ];

    return (
        <nav className="tab-nav">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => onTabChange(tab.id)}
                >
                    {tab.label}
                </button>
            ))}
        </nav>
    );
};

export default TabNavigation;
