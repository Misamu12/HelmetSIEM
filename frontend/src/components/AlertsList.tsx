import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import type { AxiosInstance } from 'axios';
import type { Alert, AlertsListProps } from '../types';

type FilterType = 'all' | 'critical' | 'warning' | 'info';

const AlertsList: React.FC<AlertsListProps> = ({ token }) => {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [filter, setFilter] = useState<FilterType>('all');
    const [loading, setLoading] = useState<boolean>(true);

    const api: AxiosInstance = useMemo(() => axios.create({
        baseURL: 'http://localhost:5000/api',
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
        if (severity === 'critical') return '#e74c3c';
        if (severity === 'warning') return '#f39c12';
        return '#3498db';
    };

    const getSeverityIcon = (severity: string): string => {
        if (severity === 'critical') return '🔴';
        if (severity === 'warning') return '🟠';
        return '🔵';
    };

    const filteredAlerts: Alert[] = filter === 'all' 
        ? alerts 
        : alerts.filter(a => a.severity === filter);

    const criticalCount: number = alerts.filter(a => a.severity === 'critical' && !a.resolved).length;
    const warningCount: number = alerts.filter(a => a.severity === 'warning' && !a.resolved).length;

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '40px' }}>Chargement des alertes...</div>;
    }

    return (
        <div>
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                    onClick={() => setFilter('all')}
                    style={{
                        padding: '8px 16px',
                        background: filter === 'all' ? '#3498db' : '#ecf0f1',
                        color: filter === 'all' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    Toutes ({alerts.length})
                </button>
                <button
                    onClick={() => setFilter('critical')}
                    style={{
                        padding: '8px 16px',
                        background: filter === 'critical' ? '#e74c3c' : '#ecf0f1',
                        color: filter === 'critical' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    🔴 Critiques ({criticalCount})
                </button>
                <button
                    onClick={() => setFilter('warning')}
                    style={{
                        padding: '8px 16px',
                        background: filter === 'warning' ? '#f39c12' : '#ecf0f1',
                        color: filter === 'warning' ? 'white' : '#333',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    🟠 Warning ({warningCount})
                </button>
            </div>

            {filteredAlerts.length === 0 ? (
                <div style={{ 
                    textAlign: 'center', 
                    padding: '60px', 
                    background: 'white',
                    borderRadius: '10px',
                    color: '#999'
                }}>
                    ✅ Aucune alerte à afficher
                </div>
            ) : (
                <div>
                    {filteredAlerts.map(alert => (
                        <div
                            key={alert.id}
                            style={{
                                background: alert.resolved ? '#f8f9fa' : 'white',
                                borderLeft: `4px solid ${getSeverityColor(alert.severity)}`,
                                padding: '15px',
                                marginBottom: '10px',
                                borderRadius: '5px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                opacity: alert.resolved ? 0.7 : 1
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '20px' }}>{getSeverityIcon(alert.severity)}</span>
                                        <strong style={{ color: getSeverityColor(alert.severity), textTransform: 'uppercase' }}>
                                            {alert.severity}
                                        </strong>
                                        <span style={{ color: '#666', fontSize: '12px' }}>•</span>
                                        <span style={{ color: '#666', fontSize: '12px' }}>{alert.type}</span>
                                        {alert.resolved && (
                                            <>
                                                <span style={{ color: '#666', fontSize: '12px' }}>•</span>
                                                <span style={{ color: '#27ae60', fontSize: '12px' }}>✅ Résolue</span>
                                            </>
                                        )}
                                    </div>
                                    <div style={{ marginBottom: '5px' }}>
                                        <strong>{alert.hostname}</strong> ({alert.ip})
                                    </div>
                                    <div style={{ color: '#555', marginBottom: '5px' }}>
                                        {alert.message}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#999' }}>
                                        {new Date(alert.created_at).toLocaleString()}
                                    </div>
                                </div>
                                {!alert.resolved && (
                                    <button
                                        onClick={() => resolveAlert(alert.id)}
                                        style={{
                                            background: '#27ae60',
                                            color: 'white',
                                            border: 'none',
                                            padding: '5px 12px',
                                            borderRadius: '5px',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            marginLeft: '10px'
                                        }}
                                    >
                                        ✓ Résoudre
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AlertsList;
