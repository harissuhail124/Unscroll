import React from 'react';
import { LifeBuoy, Settings } from 'lucide-react';
import { GeometricAccent } from './GeometricAccent';

interface HeaderProps {
  currentTab: string;
  isSettingsOpen?: boolean;
  onOpenHelpHub: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSettingsOpen = false,
  onOpenHelpHub,
  onOpenSettings
}) => {
  return (
    <header className="header" role="banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <GeometricAccent variant="medallion" size={26} opacity={0.85} />
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            Unscroll
          </h1>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {/* 1-tap Persistent Help Hub link required across all views (Signifier + Discoverability) */}
        <button
          onClick={onOpenHelpHub}
          className="btn-subtle"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '5px 10px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--accent-teal)',
            backgroundColor: 'var(--accent-teal-subtle)',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--accent-teal)',
            cursor: 'pointer',
            minHeight: '34px'
          }}
          aria-label="Open Help Hub and Campus Counselor contact"
        >
          <LifeBuoy size={14} aria-hidden="true" />
          <span>Help Hub</span>
        </button>

        {/* Settings Button */}
        <button
          onClick={onOpenSettings}
          className="btn-subtle"
          aria-pressed={isSettingsOpen}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '5px 10px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: isSettingsOpen ? '#ffffff' : 'var(--text-secondary)',
            backgroundColor: isSettingsOpen ? 'var(--accent-emerald)' : 'var(--bg-card-subtle)',
            borderRadius: 'var(--radius-full)',
            border: isSettingsOpen ? '1px solid var(--accent-emerald)' : '1px solid var(--border-subtle)',
            cursor: 'pointer',
            minHeight: '34px'
          }}
          aria-label="Settings"
        >
          <Settings size={14} aria-hidden="true" />
          <span>Settings</span>
        </button>
      </div>
    </header>
  );
};
