import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { LayoutProps } from '../types/index';

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = (): void => {
        onLogout();
        navigate('/login');
    };

    return (
        <div>
            <nav style={{
                background: '#2c3e50',
                color: 'white',
                padding: '15px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <h2 style={{ margin: 0 }}>📊 Supervision SIEM</h2>
                    <span style={{ fontSize: '14px', background: '#34495e', padding: '5px 10px', borderRadius: '5px' }}>
                        {user?.role === 'admin' ? '👑 Admin' : '👤 User'}
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span>{user?.username}</span>
                    <button
                        onClick={handleLogout}
                        style={{
                            background: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            padding: '5px 15px',
                            borderRadius: '5px',
                            cursor: 'pointer'
                        }}
                    >
                        Déconnexion
                    </button>
                </div>
            </nav>
            <main style={{ padding: '20px' }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;
