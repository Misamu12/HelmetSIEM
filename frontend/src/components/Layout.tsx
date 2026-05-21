import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { LayoutProps } from '../types/index';
import { AlertIcon, CrownIcon, GridIcon, LogoutIcon, ServerIcon, ShieldIcon, UserIcon } from './Icons';

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = (): void => {
        onLogout();
        navigate('/login');
    };

    return (
        <div className="app-shell">
            <aside className="app-sidebar">
                <div className="app-brand">
                    <div className="app-brand__mark">
                        <ShieldIcon className="app-icon" />
                    </div>
                    <div>
                        <p className="app-eyebrow">Security Operations</p>
                        <h1 className="app-brand__title">HelmetSIEM</h1>
                    </div>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-section__label">Navigation</p>
                    <div className="sidebar-nav">
                        <div className="sidebar-nav__item sidebar-nav__item--active">
                            <GridIcon className="app-icon" />
                            <span>Overview</span>
                        </div>
                        <div className="sidebar-nav__item">
                            <ServerIcon className="app-icon" />
                            <span>Assets</span>
                        </div>
                        <div className="sidebar-nav__item">
                            <AlertIcon className="app-icon" />
                            <span>Incidents</span>
                        </div>
                    </div>
                </div>

                <div className="sidebar-section sidebar-section--compact">
                    <p className="sidebar-section__label">Operator</p>
                    <div className="sidebar-user">
                        <div className="sidebar-user__avatar">
                            {user?.role === 'admin' ? <CrownIcon className="app-icon" /> : <UserIcon className="app-icon" />}
                        </div>
                        <div>
                            <strong>{user?.username || 'operator'}</strong>
                            <p>{user?.role === 'admin' ? 'Administrator' : 'Analyst'}</p>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="app-main">
                <header className="topbar">
                    <div>
                        <p className="app-eyebrow">Live Monitoring Console</p>
                        <h2 className="topbar__title">Centre de supervision</h2>
                    </div>
                    <button onClick={handleLogout} className="ghost-button ghost-button--danger">
                        <LogoutIcon className="app-icon" />
                        <span>Déconnexion</span>
                    </button>
                </header>
                {children}
            </main>
        </div>
    );
};

export default Layout;
