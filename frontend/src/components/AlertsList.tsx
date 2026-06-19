import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AlertIcon, CheckIcon, SearchIcon } from './Icons';
import type { AxiosInstance } from 'axios';
import type { Alert, AlertsListProps } from '../types';
import { API_URL } from '../config';

type FilterType = 'all' | 'critical' | 'warning' | 'info';

const AlertsList: React.FC<AlertsListProps> = ({ token }) => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [filter, setFilter] = useState<FilterType>('all');
    const [loading, setLoading] = useState<boolean>(true);

    const api: AxiosInstance = useMemo(() => axios.create({
        baseURL: API_URL,
        headers: { Authorization: `Bearer ${token}` }
    }), [token]);

    const loadAlerts = useCallback(async (): Promise<void> => {
        try {
            const response = await api.get<Alert[]>('/alerts');
            setAlerts(response.data);
        } catch (error) {
            console.error('Erreur chargement alertes:', error);
        } finally {
            setLoading(false);
        }
    }, [api]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            void loadAlerts();
        }, 0);
        const interval = setInterval(() => {
            void loadAlerts();
        }, 10000);
        return () => {
            clearTimeout(timeout);
            clearInterval(interval);
        };
    }, [loadAlerts]);

    const resolveAlert = async (alertId: number): Promise<void> => {
        try {
            await api.put(`/alerts/${alertId}/resolve`);
            toast.success('Alerte résolue');
            void loadAlerts();
        } catch {
            toast.error('Erreur');
        }
    };

    const getSeverityColor = (severity: string): string => {
        if (severity === 'critical') return '#ff6b6b';
        if (severity === 'warning') return '#ffb454';
        return '#2ec5ff';
    };

    const filteredAlerts: Alert[] = filter === 'all'
        ? alerts
        : alerts.filter((alert) => alert.severity === filter);

    const criticalCount = alerts.filter((alert) => alert.severity === 'critical' && !alert.resolved).length;
    const warningCount = alerts.filter((alert) => alert.severity === 'warning' && !alert.resolved).length;

    if (loading) {
        return <div className="panel panel--empty">Chargement des alertes...</div>;
    }

    return (
        <section className="panel">
            <div className="panel-header">
                <div>
                    <p className="app-eyebrow">Incident Queue</p>
                    <h3 className="panel__title">Alertes</h3>
                </div>
                <div className="status-inline">
                    <span className="status-chip">{alerts.length} événements</span>
                    <span className="status-chip status-chip--warning">{criticalCount + warningCount} ouverts</span>
                </div>
            </div>

            <div className="filter-row">
                <button onClick={() => setFilter('all')} className={`filter-chip ${filter === 'all' ? 'filter-chip--active' : ''}`}>
                    <SearchIcon className="app-icon" />
                    Toutes ({alerts.length})
                </button>
                <button onClick={() => setFilter('critical')} className={`filter-chip ${filter === 'critical' ? 'filter-chip--active filter-chip--critical' : ''}`}>
                    <AlertIcon className="app-icon" />
                    Critiques ({criticalCount})
                </button>
                <button onClick={() => setFilter('warning')} className={`filter-chip ${filter === 'warning' ? 'filter-chip--active filter-chip--warning' : ''}`}>
                    <AlertIcon className="app-icon" />
                    Warning ({warningCount})
                </button>
            </div>

            {filteredAlerts.length === 0 ? (
                <div className="panel panel--empty">
                    <CheckIcon className="empty-state__icon" />
                    <p>Aucune alerte à afficher.</p>
                </div>
            ) : (
                <div className="alerts-list">
                    {filteredAlerts.map((alert) => (
                        <div key={alert.id} className={`alert-card ${alert.resolved ? 'alert-card--resolved' : ''}`} style={{ borderColor: getSeverityColor(alert.severity) }}>
                            <div className="alert-card__header">
                                <div className="alert-card__identity">
                                    <div className="alert-card__icon" style={{ color: getSeverityColor(alert.severity) }}>
                                        <AlertIcon className="app-icon" />
                                    </div>
                                    <div>
                                        <strong style={{ color: getSeverityColor(alert.severity), textTransform: 'uppercase' }}>{alert.severity}</strong>
                                        <p>{alert.type} · {alert.hostname} ({alert.ip})</p>
                                    </div>
                                </div>
                                {!alert.resolved && (
                                    <button onClick={() => resolveAlert(alert.id)} className="icon-button">
                                        <CheckIcon className="app-icon" />
                                        <span>Résoudre</span>
                                    </button>
                                )}
                            </div>
                            <p className="alert-card__message">{alert.message}</p>
                            <div className="alert-card__footer">
                                <span>{new Date(alert.created_at).toLocaleString()}</span>
                                {alert.resolved && <span className="status-chip status-chip--success">Résolue</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default AlertsList;
