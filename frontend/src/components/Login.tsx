import React, { useState } from 'react';
import axios, { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { ActivityIcon, ShieldIcon } from './Icons';
import type { LoginProps, LoginResponse } from '../types';
import { API_URL } from '../config';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setLoading(true);

        try {
            const response = await axios.post<LoginResponse>(`${API_URL}/auth/login`, {
                username,
                password
            });

            onLogin(response.data.token, response.data.user);
            toast.success('Connexion réussie');
        } catch (error: unknown) {
            const message = isAxiosError<{ error?: string }>(error)
                ? (error.response?.data?.error || 'Erreur de connexion')
                : 'Erreur de connexion';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-shell">
            <div className="login-shell__panel">
                <div className="login-shell__hero">
                    <div className="app-brand__mark">
                        <ShieldIcon className="app-icon" />
                    </div>
                    <p className="app-eyebrow">Security Operations Platform</p>
                    <h1 className="login-title">HelmetSIEM</h1>
                    <p className="login-subtitle">
                        Supervision temps réel, visibilité des actifs et gestion des alertes dans une console inspirée des dashboards SOC.
                    </p>

                    <div className="login-feature">
                        <ActivityIcon className="app-icon" />
                        <span>Monitoring CPU, RAM, disque et incidents</span>
                    </div>
                    <div className="login-credentials">Compte de démo: admin / admin123</div>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <h2>Connexion opérateur</h2>
                    <label className="form-field">
                        <span>Nom d'utilisateur</span>
                        <input type="text" value={username} onChange={(event) => setUsername(event.target.value)} required />
                    </label>
                    <label className="form-field">
                        <span>Mot de passe</span>
                        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                    </label>
                    <button type="submit" disabled={loading} className="primary-button">
                        <ShieldIcon className="app-icon" />
                        <span>{loading ? 'Connexion...' : 'Accéder au dashboard'}</span>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
