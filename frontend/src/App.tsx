import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Layout from './components/Layout';
import type { User } from './types';

const App: React.FC = () => {
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [user, setUser] = useState<User | null>(() => {
        const userData = localStorage.getItem('user');
        return userData ? JSON.parse(userData) as User : null;
    });

    const handleLogin = (newToken: string, userData: User): void => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
    };

    const handleLogout = (): void => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    if (!token) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <>
            <Toaster position="top-right" />
            <BrowserRouter>
                <Layout user={user} onLogout={handleLogout}>
                    <Routes>
                        <Route path="/" element={<Dashboard token={token} />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </Layout>
            </BrowserRouter>
        </>
    );
};

export default App;
