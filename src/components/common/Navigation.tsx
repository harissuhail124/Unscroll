import React from 'react';
import { PauseCircle, Repeat, BookOpen, Users, LucideIcon } from 'lucide-react';

export type TabKey = 'pause' | 'swap' | 'reflect' | 'reach';

interface NavigationProps {
  currentTab: TabKey;
  isSettingsOpen?: boolean;
  onSelectTab: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; Icon: LucideIcon }[] = [
  { key: 'pause', label: 'Pause', Icon: PauseCircle },
  { key: 'swap', label: 'Swap', Icon: Repeat },
  { key: 'reflect', label: 'Reflect', Icon: BookOpen },
  { key: 'reach', label: 'Reach', Icon: Users }
];

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  isSettingsOpen = false,
  onSelectTab
}) => {
  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main application tabs">
      <div className="bottom-nav-inner">
        {TABS.map(({ key, label, Icon }) => {
          const isActive = !isSettingsOpen && currentTab === key;
          return (
            <button
              key={key}
              onClick={() => onSelectTab(key)}
              className={`nav-tab ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`${label} tab`}
              style={{ gap: '3px' }}
            >
              <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} aria-hidden={true} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
